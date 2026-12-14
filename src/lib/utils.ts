import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function formatDuration(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}` : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export const displayWeight = (kg: number, unit = "kg") => unit === "lb" ? kg / 0.45359237 : kg;

export const formatWeight = (weight: number, unit = "kg") => `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(displayWeight(weight,unit))} ${unit}`;
