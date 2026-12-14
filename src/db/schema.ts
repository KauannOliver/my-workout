import { z } from "zod";

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome"),
  sex: z.enum(["female", "male", "other", "not-informed"]),
  birthDate: z.iso
    .date("Informe uma data válida")
    .refine((value) => value >= "1900-01-01" && new Date(value) <= new Date(), "Confira sua data de nascimento"),
  height: z.coerce.number().min(100, "Mínimo de 100 cm").max(250, "Máximo de 250 cm"),
  currentWeight: z.coerce.number().min(30, "Mínimo de 30 kg").max(400, "Máximo de 400 kg"),
  targetWeight: z.coerce.number().min(30, "Mínimo de 30 kg").max(400, "Máximo de 400 kg"),
  bodyFat: z.union([z.coerce.number().min(2).max(70), z.literal("")], "Informe de 2 a 70%").optional(),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  preferredWorkoutDays: z.array(z.number().int().min(0).max(6)).min(1, "Escolha ao menos um dia"),
  preferredWorkoutTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário"),
  preferredCardio: z.string().min(1),
  trainingLocation: z.string().trim().min(2, "Digite pelo menos dois caracteres"),
  primaryGoal: z.string().trim().min(2, "Digite pelo menos dois caracteres"),
  hasBackDiscomfort: z.boolean(),
  initialBackPain: z.coerce.number().int().min(0).max(10),
  notificationsEnabled: z.boolean(),
  notificationTime: z.string().regex(/^\d{2}:\d{2}$/, "Informe o horário"),
  weightUnit: z.enum(["kg", "lb"]),
});

export type OnboardingInput = z.input<typeof onboardingSchema>;
export type OnboardingData = z.output<typeof onboardingSchema>;

export const setInputSchema = z.object({
  weight: z.coerce.number().min(0).max(1000),
  reps: z.coerce.number().int().min(0).max(200),
  rir: z.coerce.number().int().min(0).max(10),
  technique: z.enum(["poor", "fair", "good", "excellent"]),
});

export const measurementSchema = z.object({
  weight: z.coerce.number().min(30, "Mínimo de 30 kg").max(400, "Máximo de 400 kg"),
  bodyFat: z.union([z.coerce.number().min(2).max(70), z.literal("")]).optional(),
  waist: z.union([z.coerce.number().min(20).max(300), z.literal("")]).optional(),
  abdomen: z.union([z.coerce.number().min(20).max(300), z.literal("")]).optional(),
  arm: z.union([z.coerce.number().min(10).max(100), z.literal("")]).optional(),
  chest: z.union([z.coerce.number().min(20).max(300), z.literal("")]).optional(),
  hip: z.union([z.coerce.number().min(20).max(300), z.literal("")]).optional(),
  thigh: z.union([z.coerce.number().min(10).max(150), z.literal("")]).optional(),
  calf: z.union([z.coerce.number().min(10).max(100), z.literal("")]).optional(),
  notes: z.string().max(1000).optional(),
});

export const backupEnvelopeSchema = z.object({
  format: z.literal("meu-treino-backup"),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.iso.datetime(),
  checksum: z.string().min(8),
  data: z.record(z.string(), z.array(z.unknown())),
});
