"use client";

import { useState } from "react";
import { Sparkles, WandSparkles } from "lucide-react";
import { focusOptions, getSuggestion, type CoachRequest } from "@/services/coach";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Select } from "./ui/field";

export function WeeklyCoach(props: Omit<CoachRequest, "focus">) {
  const [focus, setFocus] = useState<CoachRequest["focus"]>("week");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof getSuggestion>>>();
  async function suggest() {
    setBusy(true);
    try {
      setResult(await getSuggestion({ ...props, focus }));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 grow basis-64">
          <h2 className="flex items-center gap-2 text-lg font-black">
            <Sparkles className="text-green-600 dark:text-green-400" size={20} />
            Assistente da semana
          </h2>
          <p className="mt-1 max-w-lg text-xs leading-relaxed text-slate-500">
            Ao pedir uma dica, você envia ao Groq apenas a meta, o total de sessões da semana, os dias restantes e
            o foco escolhido.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
          <Select
            aria-label="Foco da sugestão"
            className="w-auto grow text-sm"
            value={focus}
            disabled={busy}
            onChange={(e) => {
              setResult(undefined);
              setFocus(e.target.value as CoachRequest["focus"]);
            }}
          >
            {Object.entries(focusOptions).map(([key, value]) => (
              <option value={key} key={key}>
                {value}
              </option>
            ))}
          </Select>
          <Button className="min-h-12 grow" onClick={suggest} disabled={busy}>
            <WandSparkles size={16} />
            {busy ? "Pensando…" : "Pedir dica à IA"}
          </Button>
        </div>
      </div>
      <div aria-live="polite">
        {result && (
          <div className="mt-4 rounded-2xl bg-green-50 p-4 text-sm leading-relaxed dark:bg-green-950">
            <strong className="mb-1 block text-green-800 dark:text-green-300">
              {result.online ? "Sugestão da IA" : "Dica local · IA indisponível"}
            </strong>
            {result.message}
          </div>
        )}
      </div>
    </Card>
  );
}
