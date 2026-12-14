// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/coach/route";
import { localMessage } from "@/services/coach";

const exec = vi.hoisted(() => vi.fn());
vi.mock("@upstash/redis", () => ({
  Redis: class {
    multi() {
      return this;
    }
    incr() {
      return this;
    }
    expire() {
      return this;
    }
    exec = exec;
  },
}));
const base = { goal: 3, completed: 1, daysLeft: 4, focus: "week" } as const;
const send = (input: unknown) =>
  POST(
    new Request("https://example.org/api/coach", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }),
  );
beforeEach(() => {
  for (const key of ["GROQ_API_KEY", "AI_KV_REST_API_TOKEN", "AI_KV_REST_API_URL", "AI_COOKIE_SECRET"])
    vi.stubEnv(key, "teste");
  vi.stubGlobal("fetch", vi.fn());
  exec.mockResolvedValue([1, 1]);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it("R3/CA3 retorna só o texto e inclui foco e progresso", async () => {
  vi.mocked(fetch).mockResolvedValue(
    Response.json({ choices: [{ message: { content: "Planeje hoje.", reasoning: "interno" } }] }),
  );
  const result = await send(base);
  expect(await result.json()).toEqual({ message: "Planeje hoje." });
  expect(vi.mocked(fetch).mock.calls[0][1]?.body).toContain("Já registrei 1");
  expect(result.headers.get("cache-control")).toBe("no-store");
});
it("AB-01 rejeita texto livre, campos adicionais e valores fora do limite", async () => {
  for (const extra of [{ name: "Ana" }, { focus: "livre" }, { goal: 8 }, { daysLeft: 0 }, { completed: -1 }])
    expect((await send({ ...base, ...extra })).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
it("AB-02 limita o consumo antes da chamada", async () => {
  exec.mockResolvedValue([6, 1]);
  expect((await send(base)).status).toBe(429);
  expect(fetch).not.toHaveBeenCalled();
});
it("AB-03 trata erros e não revela o provedor", async () => {
  vi.mocked(fetch).mockRejectedValueOnce(new Error("interno")).mockResolvedValueOnce(Response.json({}));
  for (let i = 0; i < 2; i++)
    expect(await (await send(base)).json()).toEqual({ error: "Assistente indisponível." });
});
it("R3 adapta a alternativa local à meta", () => {
  expect(localMessage(base)).toContain("Faltam 2");
  expect(localMessage({ ...base, completed: 3 })).toContain("Meta atingida");
});

it("AB-02 mantém cota reduzida quando o Redis está fora do ar", async () => {
  vi.useFakeTimers();
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    exec.mockRejectedValue(new Error("offline"));
    vi.mocked(fetch).mockImplementation(async () =>
      Response.json({ choices: [{ message: { content: "Planeje." } }] }),
    );
    for (let i = 0; i < 3; i++) expect((await send(base)).status).toBe(200);
    expect((await send(base)).status).toBe(429);
    expect(fetch).toHaveBeenCalledTimes(3);
    vi.advanceTimersByTime(60_000);
    expect((await send(base)).status).toBe(200);
  } finally {
    warning.mockRestore();
    vi.useRealTimers();
  }
});
