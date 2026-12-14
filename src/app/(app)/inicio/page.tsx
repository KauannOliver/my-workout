"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { addDays, endOfWeek, format, isWithinInterval, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Clock3,
  Flame,
  Layers3,
  Moon,
  Scale,
  Sparkles,
  Target,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app-shell/page-header";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { WeeklyCoach } from "@/components/weekly-coach";
import { Card } from "@/components/ui/card";
import { getDb } from "@/db/database";
import { resolveCurrentTemplate } from "@/db/repositories/plans";
import { getProgramWeek, getWeekRule } from "@/domain/program/rules";
import { formatDuration, formatWeight } from "@/lib/utils";

const average = (values: Array<number | undefined>) => {
  const valid = values.filter((value): value is number => value !== undefined);
  return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : undefined;
};

export default function HomePage() {
  const data = useLiveQuery(async () => {
    const db = getDb();
    const [profile, program, settings, latestWeight, sessions, active, achievements, definitions] =
      await Promise.all([
        db.profiles.toCollection().first(),
        db.programs.where("status").equals("active").first(),
        db.appSettings.toCollection().first(),
        db.bodyMeasurements.orderBy("measuredAt").last(),
        db.workoutSessions.orderBy("startedAt").reverse().toArray(),
        db.workoutSessions.where("status").anyOf(["active", "paused"]).first(),
        db.userAchievements.toArray(),
        db.achievementDefinitions.toArray(),
      ]);
    const nextTemplate = program ? await resolveCurrentTemplate(program) : undefined;
    return { profile, program, settings, latestWeight, sessions, active, achievements, definitions, nextTemplate };
  }, []);

  if (!data?.profile || !data.program)
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-16 rounded-3xl bg-slate-200" />
        <div className="h-64 rounded-3xl bg-slate-200" />
      </div>
    );
  const week = getProgramWeek(data.program.startDate);
  const isStandard = (data.program.kind ?? "standard-12-week") === "standard-12-week";
  const rule = getWeekRule(week);
  const weeklyGoal = isStandard ? rule.weeklyGoal : (data.program.weeklyGoal ?? 3);
  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const sunday = endOfWeek(new Date(), { weekStartsOn: 1 });
  const validSessions = data.sessions.filter((session) => ["completed", "partial"].includes(session.status));
  const weekSessions = validSessions.filter(
    (session) =>
      session.programId === data.program!.id &&
      isWithinInterval(new Date(session.startedAt), { start: monday, end: sunday }),
  );
  const averageDuration = average(validSessions.map((session) => session.totalDurationSeconds));
  const averageEnjoyment = average(validSessions.map((session) => session.enjoymentAfter));
  const recent = validSessions.slice(0, 4);
  const sleepAverage = average(recent.map((session) => session.sleepHoursBefore));
  const lastSession = validSessions[0];
  const nextTemplate = data.nextTemplate;
  const today = new Date();
  const preferredDays = data.profile.preferredWorkoutDays;
  const achievements = data.definitions
    .map((definition) => ({
      definition,
      user: data.achievements.find((item) => item.achievementId === definition.id),
    }))
    .sort((a, b) => Number(Boolean(b.user?.unlockedAt)) - Number(Boolean(a.user?.unlockedAt)))
    .slice(0, 3);
  const percent = Math.min(100, Math.round((weekSessions.length / weeklyGoal) * 100));
  const daysLeft = 7 - ((today.getDay() + 6) % 7);
  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow={format(today, "EEEE, d 'de' MMMM", { locale: ptBR })}
        title={`Olá, ${data.profile.name.split(" ")[0]}!`}
        action={
          <Link
            className="flex min-h-11 items-center gap-2 rounded-xl shrink-0 max-sm:text-xs max-sm:px-2 border border-slate-200 bg-white px-4 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
            href="/planos"
          >
            <Layers3 size={17} /> Meus planos
          </Link>
        }
      />
      <div className="home-grid">
        <section className="next-workout">
          <p className="poster-label">
            <span />
            {data.active ? "Treino em andamento" : "Próximo treino"}
          </p>
          <h2 className="display">
            Treino <em>{data.active?.workoutCode ?? nextTemplate?.code ?? data.program.currentRotation}</em>
          </h2>
          <p className="mt-2 max-w-72 text-base font-semibold text-white">
            {data.active?.workoutName ?? nextTemplate?.name}
          </p>
          <p className="mt-2 max-w-72 text-sm text-slate-300">
            {data.active
              ? "Progresso salvo neste dispositivo"
              : isStandard
                ? `Semana ${week} de 12 · ${rule.phase}`
                : data.program.name}
          </p>
          <Link
            href={data.active ? "/treinar/sessao" : "/treinar"}
            className="primary-action mt-7 inline-flex min-h-12 items-center gap-4 rounded-xl px-5 text-sm"
          >
            {data.active ? "Retomar treino" : "Preparar treino"}
            <ArrowRight size={18} />
          </Link>
        </section>
        <Card className="flex flex-col justify-between gap-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Esta semana</h2>
            <CalendarDays size={21} className="text-green-700 dark:text-green-400" />
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }, (_, index) => {
              const date = addDays(monday, index);
              const trained = weekSessions.some(
                (session) => new Date(session.startedAt).toDateString() === date.toDateString(),
              );
              const preferred = preferredDays.includes(date.getDay());
              return (
                <div
                  className="calendar-day"
                  key={index}
                  aria-current={today.toDateString() === date.toDateString() ? "date" : undefined}
                >
                  {format(date, "EEE", { locale: ptBR }).slice(0, 3)}
                  <strong>
                    {trained ? (
                      <>
                        <Check size={17} />
                        <span className="sr-only">Treino registrado no dia {date.getDate()}</span>
                      </>
                    ) : (
                      date.getDate()
                    )}
                  </strong>
                  <span>{preferred && <i aria-label="Dia preferido" role="img" />}</span>
                </div>
              );
            })}
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 text-sm font-bold">
              <span>
                {weekSessions.length} de {weeklyGoal} sessões
              </span>
              <span>{percent}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-green-600 dark:bg-green-400"
                style={{ width: percent + "%" }}
              />
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <i className="h-2 w-2 rounded-full bg-green-600 dark:bg-green-400" /> Dias preferidos ·{" "}
              {data.profile.preferredWorkoutTime}
            </p>
          </div>
        </Card>
      </div>
      <WeeklyCoach
        key={weekSessions.length + "-" + weeklyGoal + "-" + daysLeft}
        goal={weeklyGoal}
        completed={Math.min(99, weekSessions.length)}
        daysLeft={daysLeft}
      />
      {(lastSession?.backPainAfter !== undefined || sleepAverage !== undefined) && (
        <Card className="border-blue-100 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
          <div className="flex gap-3">
            <Sparkles className="shrink-0 text-blue-600" />
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-blue-700">Leitura pessoal</p>
              <p className="mt-1 font-semibold">
                {lastSession?.backPainAfter !== undefined && lastSession.backPainAfter >= 4
                  ? "A última sessão terminou com dor elevada. Hoje, preserve técnica e carga."
                  : sleepAverage !== undefined && sleepAverage < 6.5
                    ? `Seu sono médio recente foi ${sleepAverage.toFixed(1)}h. Considere reduzir a exigência se a energia estiver baixa.`
                    : "Seus registros recentes não mostram alerta de recuperação. Continue respeitando RIR e técnica."}
              </p>
            </div>
          </div>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric
          icon={<Scale />}
          label="Peso atual"
          value={data.latestWeight ? formatWeight(data.latestWeight.weight, data.settings?.weightUnit) : "—"}
        />
        <Metric
          icon={<Clock3 />}
          label="Tempo médio"
          value={averageDuration ? formatDuration(averageDuration) : "—"}
        />
        <Metric icon={<Flame />} label="Sessões válidas" value={String(validSessions.length)} />
        <Metric icon={<Moon />} label="Sono recente" value={sleepAverage ? `${sleepAverage.toFixed(1)}h` : "—"} />
      </div>

      <Card>
        <div className="flex items-center gap-2">
          <Target className="text-green-600" />
          <h2 className="font-black">Seu objetivo</h2>
        </div>
        <p className="mt-3 text-lg font-bold">{data.profile.primaryGoal}</p>
        <p className="mt-2 text-sm text-slate-500">
          Prazer médio: {averageEnjoyment !== undefined ? `${averageEnjoyment.toFixed(1)}/10` : "—"} · Consistência
          semanal: {percent}%
        </p>
        {isStandard && <p className="mt-2 text-sm">{rule.note}</p>}
      </Card>
      <Card>
        <div className="flex items-center gap-2">
          <Award className="text-green-600" />
          <h2 className="font-black">Conquistas</h2>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {achievements.map(({ definition, user }) => (
            <div key={definition.id} className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
              <p className="font-bold">
                {user?.unlockedAt ? "✓ " : ""}
                {definition.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {Math.min(definition.target, user?.progress ?? 0)}/{definition.target} · {definition.description}
              </p>
            </div>
          ))}
        </div>
      </Card>
      <InstallPrompt />
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-4">
      <span className="text-green-600">{icon}</span>
      <p className="mt-4 text-xs text-slate-500">{label}</p>
      <p className="text-xl font-black">{value}</p>
    </Card>
  );
}
