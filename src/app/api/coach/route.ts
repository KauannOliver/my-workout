import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";
import { coachSchema, focusOptions } from "@/services/coach";

const reply = (body: { error: string } | { message: string }, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Se o Redis ficar indisponível, cada instância mantém uma cota menor e memória limitada.
const counters = new Map<string, number>();
let windowId = -1;
let total = 0;
function limitedLocally(bucket: string) {
  const minute = Math.floor(Date.now() / 60000);
  if (minute !== windowId) {
    counters.clear();
    total = 0;
    windowId = minute;
  }
  const count = counters.get(bucket) ?? 0;
  if (count >= 3 || total >= 20) return false;
  counters.set(bucket, count + 1);
  total++;
  return true;
}

async function withinLimit(request: Request) {
  const url = process.env.AI_KV_REST_API_URL;
  const token = process.env.AI_KV_REST_API_TOKEN;
  const secret = process.env.AI_COOKIE_SECRET;
  if (!url || !token || !secret) {
    if (process.env.NODE_ENV === "production") throw new Error("Configuração incompleta");
    return true;
  }
  const address = request.headers.get("x-vercel-forwarded-for") ?? "local";
  const bucket = createHmac("sha256", secret).update(address).digest("hex");
  const key = "my-workout:coach:" + bucket + ":" + Math.floor(Date.now() / 60000);
  try {
    const redis = new Redis({ url, token, retry: false, signal: () => AbortSignal.timeout(2000) });
    const [count] = await redis.multi().incr(key).expire(key, 120).exec<[number, number]>();
    return count <= 5;
  } catch {
    console.warn("coach: limite por instância");
    return limitedLocally(bucket);
  }
}

export async function POST(request: Request) {
  const invalid = () => reply({ error: "Requisição inválida." }, 400);
  if (
    !request.headers.get("content-type")?.match(/^application\/json(?:;|$)/i) ||
    Number(request.headers.get("content-length")) > 512 ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return invalid();

  const input = coachSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return invalid();
  const key = process.env.GROQ_API_KEY;
  const unavailable = () => reply({ error: "Assistente indisponível." }, 503);
  if (!key) return unavailable();
  try {
    if (!(await withinLimit(request))) return reply({ error: "Tente novamente em um minuto." }, 429);
    const { goal, completed, daysLeft, focus } = input.data;
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        reasoning_effort: "low",
        max_completion_tokens: 650,
        messages: [
          {
            role: "system",
            content:
              "Você ajuda a organizar a agenda de treinos. Responda em português brasileiro, com uma dica concreta e gentil em até três frases curtas, sem títulos, markdown ou emojis. Respeite a meta já atingida. Nunca prescreva exercícios, cargas, alimentação ou orientações de saúde. Não incentive compensar sessões atrasadas. O app tem Treino rápido e lembretes no Perfil.",
          },
          {
            role: "user",
            content: `Foco: ${focusOptions[focus]}. Meta semanal: ${goal} sessões. Já registrei ${completed}. Dias até domingo, incluindo hoje: ${daysLeft}.`,
          },
        ],
      }),
    });
    if (!response.ok) {
      console.warn("coach: resposta do provedor", response.status);
      return unavailable();
    }
    const message = (await response.json()).choices?.[0]?.message?.content?.trim();
    if (!message || message.length > 900) return unavailable();
    return reply({ message });
  } catch {
    console.warn("coach: falha de configuração ou conexão");
    return unavailable();
  }
}
