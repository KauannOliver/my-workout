import "@fontsource-variable/manrope";
import "@fontsource/anton";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "My Workout", template: "%s | My Workout" },
  description: "Seu programa local-first de musculação e cardio em 12 semanas.",
  applicationName: "My Workout",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "My Workout" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#101113", colorScheme: "light dark", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" suppressHydrationWarning><body><Providers>{children}</Providers></body></html>;
}
