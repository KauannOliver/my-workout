"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Dumbbell, SlidersHorizontal, LockKeyhole, ArrowLeft, Import } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Brand } from "@/components/app-shell/brand";
import { FieldError, Input, Label, Select } from "@/components/ui/field";
import { onboardingSchema, type OnboardingInput } from "@/db/schema";
import { completeOnboarding } from "@/db/repositories/profile";
import { createCustomPlan } from "@/db/repositories/plans";

const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(false);
  const [saving, setSaving] = useState(false);
  const [programChoice, setProgramChoice] = useState<"standard" | "custom">("standard");
  const {
    register,
    handleSubmit,
    setValue,
    control,
    trigger,
    formState: { errors },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      sex: "not-informed",
      experienceLevel: "beginner",
      preferredWorkoutDays: [1, 3, 5],
      preferredWorkoutTime: "18:00",
      preferredCardio: "Esteira contínua",
      trainingLocation: "Academia",
      primaryGoal: "Ganhar consistência e força",
      hasBackDiscomfort: false,
      initialBackPain: 0,
      notificationsEnabled: false,
      notificationTime: "18:00",
      weightUnit: "kg",
    },
  });
  const selectedDays = useWatch({ control, name: "preferredWorkoutDays" }) ?? [];
  const initialBackPain = Number(useWatch({ control, name: "initialBackPain" }) ?? 0);
  const notificationsEnabled = Boolean(useWatch({ control, name: "notificationsEnabled" }));
  const next = async () => {
    const fields: (keyof OnboardingInput)[][] = [
      ["name", "sex", "birthDate", "height", "currentWeight", "targetWeight", "bodyFat"],
      [
        "experienceLevel",
        "preferredWorkoutDays",
        "preferredWorkoutTime",
        "preferredCardio",
        "trainingLocation",
        "primaryGoal",
      ],
      ["hasBackDiscomfort", "initialBackPain", "notificationsEnabled", "notificationTime", "weightUnit"],
    ];
    if (await trigger(fields[step], { shouldFocus: true })) changeStep(step + 1);
  };
  const submit = handleSubmit(async (data) => {
    setSaving(true);
    try {
      await completeOnboarding(onboardingSchema.parse(data));
      if (programChoice === "custom") {
        const plan = await createCustomPlan({
          name: "Meu plano personalizado",
          weeklyGoal: selectedDays.length || 3,
          workoutCount: Math.min(7, Math.max(1, selectedDays.length || 3)),
        });
        router.replace(`/planos/${plan.id}`);
      } else router.replace("/inicio");
    } catch {
      setError("Não foi possível salvar o perfil. Confira o espaço disponível e tente novamente.");
    } finally {
      setSaving(false);
    }
  });

  function changeStep(index: number) {
    setError("");
    setStep(index);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.getElementById("step-title")?.focus({ preventScroll: true }));
  }
  async function restore(file: File) {
    setRestoring(true);
    setError("");
    try {
      if (file.size > 100 * 1024 * 1024) throw new Error("O backup excede 100 MB.");
      const { inspectBackup, restoreBackup } = await import("@/services/backup/backup");
      const content = await file.text();
      const { counts, exportedAt } = await inspectBackup(content);
      if (!counts.profiles || !counts.programs || !counts.appSettings)
        throw new Error("O arquivo não tem um perfil completo.");
      if (
        !confirm(
          `Restaurar backup de ${new Date(exportedAt).toLocaleDateString("pt-BR")} com ${counts.workoutSessions} sessões? Isso substituirá os dados locais deste endereço.`,
        )
      )
        return;
      await restoreBackup(content);
      window.location.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível restaurar o backup.");
    } finally {
      setRestoring(false);
    }
  }
  return (
    <main className="entry dark">
      <aside className="poster">
        <Brand />
        <div className="slogan">
          <p className="poster-label">
            <span /> Treino personalizado
          </p>
          <p className="display">
            Seu treino.
            <br />
            <em>Seu ritmo.</em>
          </p>
          <p className="poster-copy">Planeje suas sessões, registre cada série e acompanhe sua evolução.</p>
        </div>
      </aside>
      <div className="entry-body">
        <div className="entry-inner">
          <ol className="steps" aria-label="Configuração do perfil">
            {["Perfil", "Rotina", "Preferências"].map((item, i) => (
              <li key={item} aria-current={step === i ? "step" : undefined} className={step >= i ? "reached" : ""}>
                <span>{step > i ? <Check size={15} /> : i + 1}</span>
                {item}
              </li>
            ))}
          </ol>
          <h1 id="step-title" tabIndex={-1}>
            {["Sobre você", "Sua rotina", "Conforto e preferências"][step]}
          </h1>
          <p className="entry-sub">
            {
              [
                "Personalize sua experiência de treino.",
                "Escolha os dias e horários que combinam com você.",
                "Ajuste os últimos detalhes antes de começar.",
              ][step]
            }
          </p>
          <form
            noValidate
            onSubmit={(event) => {
              if (saving || restoring || step < 2) {
                event.preventDefault();
                if (!saving && !restoring) void next();
              } else void submit(event);
            }}
          >
            {step === 0 && (
              <section className="profile-fields">
                <fieldset>
                  <legend>Como quer começar?</legend>
                  <div className="choices">
                    {(
                      [
                        ["standard", Dumbbell, "Programa guiado", "12 semanas de treino"],
                        ["custom", SlidersHorizontal, "Meu próprio plano", "Crie suas fichas do zero"],
                      ] as const
                    ).map(([value, Icon, title, detail]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setProgramChoice(value)}
                        aria-pressed={programChoice === value}
                      >
                        <Icon size={23} />
                        <span className="choice-dot">
                          {programChoice === value && <Check size={13} strokeWidth={3} />}
                        </span>
                        <strong>{title}</strong>
                        <small>{detail}</small>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    placeholder="Como prefere ser chamado?"
                    autoComplete="name"
                    {...register("name")}
                  />
                  <FieldError>{errors.name?.message}</FieldError>
                </div>
                <div className="paired">
                  <div>
                    <Label htmlFor="birthDate">Data de nascimento</Label>
                    <Input id="birthDate" type="date" {...register("birthDate")} />
                    <FieldError>{errors.birthDate?.message}</FieldError>
                  </div>
                  <div>
                    <Label htmlFor="sex">Sexo</Label>
                    <Select id="sex" {...register("sex")}>
                      <option value="not-informed">Prefiro não informar</option>
                      <option value="female">Feminino</option>
                      <option value="male">Masculino</option>
                      <option value="other">Outro</option>
                    </Select>
                  </div>
                </div>
                <div className="paired">
                  {(
                    [
                      ["height", "Altura", "cm", "175"],
                      ["currentWeight", "Peso atual", "kg", "75"],
                      ["targetWeight", "Peso desejado", "kg", "70"],
                      ["bodyFat", "Gordura corporal", "%", "18"],
                    ] as const
                  ).map(([key, label, unit, example]) => (
                    <div key={key}>
                      <Label htmlFor={key}>
                        {label}
                        {key === "bodyFat" && <span className="optional"> (opcional)</span>}
                        <span className="sr-only"> ({unit})</span>
                      </Label>
                      <div className="unit">
                        <Input
                          id={key}
                          type="number"
                          inputMode="decimal"
                          placeholder={example}
                          step="0.1"
                          {...register(key)}
                        />
                        <span>{unit}</span>
                      </div>
                      <FieldError>{errors[key]?.message}</FieldError>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {step === 1 && (
              <section className="space-y-4">
                <div>
                  <Label htmlFor="experienceLevel">Experiência</Label>
                  <Select id="experienceLevel" {...register("experienceLevel")}>
                    <option value="beginner">Iniciante</option>
                    <option value="intermediate">Intermediário</option>
                    <option value="advanced">Avançado</option>
                  </Select>
                </div>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold text-slate-200">Dias preferidos</legend>
                  <div className="grid grid-cols-7 gap-1">
                    {days.map((day, index) => (
                      <button
                        type="button"
                        key={day}
                        aria-pressed={selectedDays.includes(index)}
                        onClick={() =>
                          setValue(
                            "preferredWorkoutDays",
                            selectedDays.includes(index)
                              ? selectedDays.filter((value) => value !== index)
                              : [...selectedDays, index],
                            { shouldValidate: true },
                          )
                        }
                        className={cn(
                          "min-h-11 rounded-xl border text-xs font-bold",
                          selectedDays.includes(index)
                            ? "border-[var(--lime)] bg-[var(--lime)] text-black"
                            : "border-slate-700",
                        )}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                  <FieldError>
                    {typeof errors.preferredWorkoutDays?.message === "string"
                      ? errors.preferredWorkoutDays.message
                      : undefined}
                  </FieldError>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="preferredWorkoutTime">Horário preferido</Label>
                    <Input id="preferredWorkoutTime" type="time" {...register("preferredWorkoutTime")} />
                    <FieldError>{errors.preferredWorkoutTime?.message}</FieldError>
                  </div>
                  <div>
                    <Label htmlFor="preferredCardio">Cardio preferido</Label>
                    <Select id="preferredCardio" {...register("preferredCardio")}>
                      <option>Esteira contínua</option>
                      <option>Bicicleta contínua</option>
                      <option>Elíptico</option>
                      <option>Caminhada leve</option>
                      <option>Esteira intervalada</option>
                      <option>Bicicleta intervalada</option>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="trainingLocation">Academia ou local</Label>
                  <Input id="trainingLocation" {...register("trainingLocation")} />
                  <FieldError>{errors.trainingLocation?.message}</FieldError>
                </div>
                <div>
                  <Label htmlFor="primaryGoal">Objetivo principal</Label>
                  <Input id="primaryGoal" {...register("primaryGoal")} />
                  <FieldError>{errors.primaryGoal?.message}</FieldError>
                </div>
              </section>
            )}
            {step === 2 && (
              <section className="space-y-5">
                <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-700 p-4">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-[var(--lime)]"
                    {...register("hasBackDiscomfort")}
                  />
                  <span className="font-medium">Tenho desconforto lombar atualmente</span>
                </label>
                <div>
                  <Label htmlFor="initialBackPain">Dor lombar agora: {initialBackPain}/10</Label>
                  <input
                    id="initialBackPain"
                    type="range"
                    min="0"
                    max="10"
                    className="w-full accent-[var(--lime)]"
                    {...register("initialBackPain")}
                  />
                </div>
                <div>
                  <Label htmlFor="weightUnit">Unidade de peso corporal</Label>
                  <Select id="weightUnit" {...register("weightUnit")}>
                    <option value="kg">Quilogramas (kg)</option>
                    <option value="lb">Libras (lb)</option>
                  </Select>
                </div>
                <label className="flex min-h-14 items-center gap-3 rounded-2xl border border-slate-700 p-4">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-[var(--lime)]"
                    {...register("notificationsEnabled")}
                  />
                  <span>
                    <strong className="block">Lembretes motivacionais</strong>
                    <span className="text-sm text-slate-400">A permissão do navegador será explicada depois.</span>
                  </span>
                </label>
                {notificationsEnabled && (
                  <div>
                    <Label htmlFor="notificationTime">Horário do lembrete</Label>
                    <Input id="notificationTime" type="time" {...register("notificationTime")} />
                    <FieldError>{errors.notificationTime?.message}</FieldError>
                  </div>
                )}
                <div className="rounded-2xl bg-amber-950/40 p-4 text-sm text-amber-100">
                  <strong>Aviso importante:</strong> o My Workout não substitui acompanhamento médico,
                  fisioterapêutico ou de educação física. Interrompa diante de dor irradiada, dormência ou
                  fraqueza.
                </div>
              </section>
            )}

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-300">
                {error}
              </p>
            )}
            <div className="entry-actions flex gap-3">
              {step > 0 && (
                <Button
                  type="button"
                  variant="secondary"
                  aria-label="Voltar"
                  disabled={saving}
                  onClick={() => changeStep(step - 1)}
                >
                  <ArrowLeft size={20} />
                </Button>
              )}
              <Button type="submit" disabled={saving || restoring} className="flex-1" size="lg">
                {saving
                  ? "Salvando…"
                  : step < 2
                    ? "Continuar"
                    : programChoice === "custom"
                      ? "Montar meu plano"
                      : "Começar programa"}
                <ArrowRight size={19} />
              </Button>
            </div>
          </form>
          <div className="entry-foot">
            <p>
              <LockKeyhole size={14} /> Seus dados ficam neste dispositivo
            </p>
            {step === 0 && (
              <>
                <input
                  type="file"
                  id="backup"
                  hidden
                  accept=".json,application/json"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void restore(file);
                  }}
                />
                <button disabled={restoring} onClick={() => document.getElementById("backup")?.click()}>
                  <Import size={15} />
                  {restoring ? "Lendo arquivo…" : "Restaurar backup"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
