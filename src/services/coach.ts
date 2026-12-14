import { z } from "zod";

export const focusOptions = {
  week: "Planejar a semana",
  habit: "Manter o hábito",
  time: "Pouco tempo",
};

export const coachSchema = z.strictObject({
  goal: z.number().int().min(1).max(7),
  completed: z.number().int().min(0).max(99),
  daysLeft: z.number().int().min(1).max(7),
  focus: z.enum(["week", "habit", "time"]),
});
export type CoachRequest = z.infer<typeof coachSchema>;

export function localMessage({ goal, completed, daysLeft, focus }: CoachRequest) {
  if (completed >= goal)
    return "Meta atingida! Confira seu histórico e anote o que ajudou você a manter a rotina nesta semana.";
  if (focus === "time")
    return "Na preparação do treino, ative Treino rápido para ver apenas os blocos essenciais da ficha.";
  if (focus === "habit")
    return "Escolha um horário que combine com sua rotina e deixe a roupa de treino pronta na noite anterior.";
  if (goal - completed > daysLeft)
    return "A semana está acabando. Reserve um horário que caiba na agenda, sem tentar compensar todas as sessões pendentes.";
  return (
    "Faltam " +
    (goal - completed) +
    " de " +
    goal +
    " sessões. Escolha agora o próximo horário e programe um lembrete no Perfil."
  );
}

export async function getSuggestion(input: CoachRequest) {
  try {
    if (navigator.onLine) {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coachSchema.parse(input)),
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok) {
        const { message } = await response.json();
        if (typeof message === "string" && message.trim()) return { message, online: true };
      }
    }
  } catch {
    /* A rotina local continua disponível. */
  }
  return { message: localMessage(input), online: false };
}
