"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLiveQuery } from "dexie-react-hooks";
import { format, subDays } from "date-fns";
import { Camera, Dumbbell, Plus, Scale, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/app-shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";
import { getDb } from "@/db/database";
import { measurementSchema } from "@/db/schema";
import { createBase, nowIso } from "@/lib/records";
import { displayWeight, formatWeight } from "@/lib/utils";
import { compressImage } from "@/services/photos/compress";
import { z } from "zod";
import type { ProgressPhoto } from "@/types/models";

type FormData = z.input<typeof measurementSchema>;

export default function ProgressPage() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [period, setPeriod] = useState(28);
  const [programFilter, setProgramFilter] = useState("all");
  const [photos, setPhotos] = useState<Partial<Record<"front" | "side" | "back", File>>>({});
  const data = useLiveQuery(async () => {
    const db = getDb();
    const [measurements, sessions, sets, settings, photos, programs] = await Promise.all([
      db.bodyMeasurements.orderBy("measuredAt").toArray(),
      db.workoutSessions.orderBy("startedAt").toArray(),
      db.setLogs.toArray(),
      db.appSettings.toCollection().first(),
      db.progressPhotos.toArray(),
      db.programs.toArray(),
    ]);
    return { measurements, sessions, sets, settings, photos, programs };
  }, []);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(measurementSchema), defaultValues: { notes: "" } });
  if (!data) return <p>Calculando sua evolução…</p>;
  const completed = data.sessions.filter(
    (item) =>
      ["completed", "partial"].includes(item.status) &&
      (programFilter === "all" || item.programId === programFilter),
  );
  const latest = data.measurements.at(-1);
  const previous = data.measurements.at(-2);
  const delta = latest && previous ? latest.weight - previous.weight : 0;
  const validSessionIds = new Set(completed.map((session) => session.id));
  const records = data.sets.filter((set) => set.personalRecord && validSessionIds.has(set.sessionId)).length;
  const submit = handleSubmit(async (raw) => {
    setSaving(true);
    try {
      const values = measurementSchema.parse(raw);
      const profile = await getDb().profiles.toCollection().first();
      if (!profile) return;
      const measurement = {
        ...createBase(),
        profileId: profile.id,
        measuredAt: nowIso(),
        weight: values.weight,
        bodyFat: values.bodyFat === "" ? undefined : values.bodyFat,
        waist: values.waist === "" ? undefined : values.waist,
        abdomen: values.abdomen === "" ? undefined : values.abdomen,
        arm: values.arm === "" ? undefined : values.arm,
        chest: values.chest === "" ? undefined : values.chest,
        hip: values.hip === "" ? undefined : values.hip,
        thigh: values.thigh === "" ? undefined : values.thigh,
        calf: values.calf === "" ? undefined : values.calf,
        notes: values.notes,
      };
      await getDb().bodyMeasurements.add(measurement);
      for (const type of ["front", "side", "back"] as const) {
        const file = photos[type];
        if (file) {
          const blob = await compressImage(file);
          await getDb().progressPhotos.add({
            ...createBase(),
            measurementId: measurement.id,
            type,
            blob,
            mimeType: blob.type,
          });
        }
      }
      reset();
      setPhotos({});
      setOpen(false);
    } finally {
      setSaving(false);
    }
  });
  const recentSessions =
    period === 0 ? completed : completed.filter((item) => new Date(item.startedAt) >= subDays(new Date(), period));
  const sessionVolumes = recentSessions.slice(-12).map((session) => ({
    date: format(new Date(session.startedAt), "dd/MM"),
    treino: session.workoutCode,
    volume: Math.round(
      data.sets
        .filter((set) => set.sessionId === session.id && set.status === "completed")
        .reduce((sum, set) => sum + set.weight * set.reps, 0),
    ),
  }));
  const average = (values: Array<number | undefined>) => {
    const valid = values.filter((value): value is number => value !== undefined);
    return valid.length ? (valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(1) : "—";
  };
  return (
    <div className="space-y-5">
      <PageHeader
        title="Evolução"
        description="Frequência, desempenho e bem-estar contam juntos."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Plano da evolução"
              className="min-h-11 w-40 text-sm"
              value={programFilter}
              onChange={(event) => setProgramFilter(event.target.value)}
            >
              <option value="all">Todos os planos</option>
              {data.programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Período da evolução"
              className="min-h-11 w-32 text-sm"
              value={period}
              onChange={(event) => setPeriod(Number(event.target.value))}
            >
              <option value={28}>28 dias</option>
              <option value={84}>12 semanas</option>
              <option value={0}>Todo período</option>
            </Select>
            <Button size="sm" onClick={() => setOpen(!open)}>
              <Plus size={17} />
              Registrar
            </Button>
          </div>
        }
      />
      {open && (
        <Card>
          <h2 className="text-xl font-black">Nova medição</h2>
          <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
            <div>
              <Label htmlFor="weight">Peso (kg)</Label>
              <Input id="weight" type="number" step="0.1" inputMode="decimal" {...register("weight")} />
              <FieldError>{errors.weight?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="bodyFat">Gordura %</Label>
              <Input id="bodyFat" type="number" step="0.1" {...register("bodyFat")} />
            </div>
            {["waist", "abdomen", "arm", "chest", "hip", "thigh", "calf"].map((field) => (
              <div key={field}>
                <Label htmlFor={field}>
                  {
                    {
                      waist: "Cintura",
                      abdomen: "Abdômen",
                      arm: "Braço",
                      chest: "Peitoral",
                      hip: "Quadril",
                      thigh: "Coxa",
                      calf: "Panturrilha",
                    }[field]
                  }
                </Label>
                <Input id={field} type="number" step="0.1" {...register(field as keyof FormData)} />
              </div>
            ))}
            <div className="sm:col-span-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea id="notes" {...register("notes")} />
            </div>
            <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">
              {(["front", "side", "back"] as const).map((type) => (
                <label
                  key={type}
                  className="flex min-h-20 cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-slate-300 p-3"
                >
                  <Camera className="shrink-0 text-green-600" />
                  <span className="flex-1 text-sm">
                    <strong className="block">
                      {{ front: "Frontal", side: "Lateral", back: "Posterior" }[type]}
                    </strong>
                    <span className="text-xs text-slate-500">
                      {photos[type] ? "Selecionada" : "Opcional e local"}
                    </span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setPhotos((current) => ({ ...current, [type]: e.target.files?.[0] }))}
                  />
                </label>
              ))}
            </div>
            <Button type="submit" className="sm:col-span-2" disabled={saving}>
              {saving ? "Salvando…" : "Salvar medição"}
            </Button>
          </form>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <Scale className="text-green-600" />
          <p className="mt-3 text-xs text-slate-500">Peso atual</p>
          <p className="text-xl font-black">
            {latest ? formatWeight(latest.weight, data.settings?.weightUnit) : "—"}
          </p>
        </Card>
        <Card className="p-4">
          {delta <= 0 ? <TrendingDown className="text-green-600" /> : <TrendingUp className="text-amber-600" />}
          <p className="mt-3 text-xs text-slate-500">Última variação</p>
          <p className="text-xl font-black">
            {delta ? `${delta > 0 ? "+" : ""}${formatWeight(delta, data.settings?.weightUnit)}` : "—"}
          </p>
        </Card>
        <Card className="p-4">
          <Dumbbell className="text-green-600" />
          <p className="mt-3 text-xs text-slate-500">Sessões no período</p>
          <p className="text-3xl font-black text-green-700">{recentSessions.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Recordes pessoais</p>
          <p className="mt-3 text-3xl font-black text-amber-600">{records}</p>
        </Card>
      </div>
      <Card>
        <h2 className="font-black">Peso corporal ({data.settings?.weightUnit ?? "kg"})</h2>
        <p className="text-sm text-slate-500">Registre quando fizer sentido; não precisa ser diário.</p>
        <div className="mt-5 h-64">
          {data.measurements.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data.measurements.map((item) => ({
                  date: format(new Date(item.measuredAt), "dd/MM"),
                  peso: Number(displayWeight(item.weight, data.settings?.weightUnit).toFixed(2)),
                }))}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={["dataMin - 2", "dataMax + 2"]} fontSize={12} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="peso"
                  stroke="var(--chart)"
                  strokeWidth={3}
                  dot={{ fill: "var(--chart)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center text-sm text-slate-500">
              Registre uma medição para iniciar o gráfico.
            </div>
          )}
        </div>
      </Card>
      <Card>
        <h2 className="font-black">Volume por sessão</h2>
        <p className="text-sm text-slate-500">Carga × repetições nas últimas 12 sessões do período.</p>
        <div className="mt-5 h-64">
          {sessionVolumes.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sessionVolumes}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(value) => [`${Number(value).toLocaleString("pt-BR")} kg`, "Volume"]} />
                <Bar dataKey="volume" fill="var(--chart)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center text-sm text-slate-500">
              Conclua séries para visualizar seu volume.
            </div>
          )}
        </div>
      </Card>
      {data.photos.length > 0 && <PhotoComparator photos={data.photos} />}
      <Card>
        <h2 className="font-black">Bem-estar nos treinos</h2>
        <p className="text-sm text-slate-500">Médias apenas dos registros preenchidos no período selecionado.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
            <p className="text-xs text-slate-500">Energia</p>
            <strong>{average(recentSessions.map((session) => session.energyBefore))}</strong>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
            <p className="text-xs text-slate-500">Sono</p>
            <strong>
              {average(recentSessions.map((session) => session.sleepHoursBefore))}
              {recentSessions.some((session) => session.sleepHoursBefore !== undefined) ? " h" : ""}
            </strong>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
            <p className="text-xs text-slate-500">Prazer</p>
            <strong>{average(recentSessions.map((session) => session.enjoymentAfter))}</strong>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
            <p className="text-xs text-slate-500">Dor após</p>
            <strong>{average(recentSessions.map((session) => session.backPainAfter))}</strong>
          </div>
        </div>
      </Card>
    </div>
  );
}

function PhotoComparator({ photos }: { photos: ProgressPhoto[] }) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(photos[0]?.id);
  const [right, setRight] = useState(photos.at(-1)?.id);
  useEffect(() => {
    const next = Object.fromEntries(photos.map((photo) => [photo.id, URL.createObjectURL(photo.blob)]));
    const timer = window.setTimeout(() => setUrls(next), 0);
    return () => {
      window.clearTimeout(timer);
      Object.values(next).forEach(URL.revokeObjectURL);
    };
  }, [photos]);
  return (
    <Card>
      <h2 className="font-black">Comparador de fotos</h2>
      <p className="text-sm text-slate-500">As imagens nunca saem deste dispositivo.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          [left, setLeft],
          [right, setRight],
        ].map(([value, setValue], index) => (
          <div key={index}>
            <select
              aria-label={index === 0 ? "Foto inicial" : "Foto final"}
              value={value as string}
              onChange={(e) => (setValue as (id: string) => void)(e.target.value)}
              className="mb-2 min-h-11 w-full rounded-xl border border-slate-200 bg-white px-2 text-sm dark:bg-slate-900"
            >
              {photos.map((photo) => (
                <option key={photo.id} value={photo.id}>
                  {photo.type} · {new Date(photo.createdAt).toLocaleDateString("pt-BR")}
                </option>
              ))}
            </select>
            {value && urls[value as string] && (
              <Image
                unoptimized
                src={urls[value as string]}
                width={600}
                height={800}
                alt={index === 0 ? "Evolução inicial" : "Evolução final"}
                className="aspect-[3/4] w-full rounded-2xl object-cover"
              />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
