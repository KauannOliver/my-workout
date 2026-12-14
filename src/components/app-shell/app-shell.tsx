"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layers3, BarChart3, Dumbbell, History, House, UserRound, WifiOff } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Brand } from "./brand";
import { cn } from "@/lib/utils";
import { useLiveQuery } from "dexie-react-hooks";
import { getDb } from "@/db/database";
import { useRouter } from "next/navigation";
import { checkLocalReminders } from "@/services/notifications/local";
import { nowIso } from "@/lib/records";

const links = [
  { href: "/inicio", label: "Início", icon: House },
  { href: "/planos", label: "Planos", icon: Layers3 },
  { href: "/treinar", label: "Treinar", icon: Dumbbell, featured: true },
  { href: "/evolucao", label: "Evolução", icon: BarChart3 },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/perfil", label: "Perfil", icon: UserRound },
];

const subscribeOnline = (callback: () => void) => {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
};
const getOnline = () => navigator.onLine;
const getServerOnline = () => true;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const settings = useLiveQuery(() => getDb().appSettings.toCollection().first());
  const notification = useLiveQuery(() =>
    getDb()
      .notificationInbox.filter((item) => !item.readAt)
      .last(),
  );
  const browserOnline = useSyncExternalStore(subscribeOnline, getOnline, getServerOnline);
  const [reachable, setReachable] = useState(true);
  useEffect(() => {
    if (!settings) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = settings.theme === "dark" || (settings.theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.classList.toggle("reduce-motion", settings.reducedMotion);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings]);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);
    fetch("/api/health", { cache: "no-store", signal: controller.signal })
      .then(() => {
        if (active) setReachable(true);
      })
      .catch(() => {
        if (active) setReachable(false);
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [browserOnline]);
  const online = browserOnline && reachable;
  useEffect(() => {
    if (settings && !settings.onboardingCompleted) router.replace("/onboarding");
  }, [router, settings]);
  useEffect(() => {
    if (settings?.onboardingCompleted) void checkLocalReminders();
  }, [settings?.onboardingCompleted]);
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-xl bg-white p-3 font-bold text-green-800 focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Pular para o conteúdo
      </a>
      <aside className="sidebar fixed inset-y-0 left-0 z-30 hidden w-64 p-5 lg:flex lg:flex-col">
        <Link href="/inicio" className="mx-2 mt-3">
          <Brand />
        </Link>
        <nav aria-label="Navegação principal" className="mt-12 space-y-2">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              className="flex min-h-12 items-center gap-3 rounded-xl px-4 font-bold"
            >
              <Icon aria-hidden="true" size={20} />
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/perfil" className="mt-auto border-t border-white/15 px-2 pt-5 pb-3 text-xs text-slate-400">
          <div className="mb-1 font-bold text-white">Dados salvos neste dispositivo</div>Gerenciar backups no
          Perfil →
        </Link>
      </aside>
      {!online && (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-50 flex min-h-11 items-center justify-center gap-2 bg-amber-500 px-4 text-sm font-semibold text-amber-950"
        >
          <WifiOff aria-hidden="true" size={16} />
          Offline — seus registros continuam salvos
        </div>
      )}
      <main
        id="main-content"
        tabIndex={-1}
        className={cn(
          "mx-auto min-h-dvh max-w-6xl px-4 pb-28 pt-5 outline-none sm:px-6 lg:pl-72 lg:pb-10 lg:pt-8 lg:max-w-[1472px] lg:pr-8",
          !online && "pt-16",
        )}
      >
        {notification && (
          <div className="mb-4 flex items-start gap-3 rounded-2xl bg-green-50 p-4 text-green-950 dark:bg-green-950 dark:text-green-100">
            <div className="flex-1">
              <strong>{notification.title}</strong>
              <p className="mt-1 text-sm">{notification.body}</p>
            </div>
            <button
              className="min-h-11 px-2 text-sm font-bold"
              onClick={() =>
                getDb().notificationInbox.update(notification.id, {
                  readAt: nowIso(),
                  updatedAt: nowIso(),
                  recordVersion: notification.recordVersion + 1,
                })
              }
            >
              Fechar
            </button>
          </div>
        )}
        {children}
      </main>
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-slate-200 bg-white/95 px-[max(.5rem,env(safe-area-inset-left))] pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {links.map(({ href, label, icon: Icon, featured }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? "page" : undefined}
            className={cn(
              "relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl text-[clamp(9px,2.7vw,12px)] font-semibold text-slate-500",
              pathname.startsWith(href) && "text-green-700 dark:text-green-400",
              featured && "-mt-5",
            )}
          >
            <span
              className={cn(
                "grid h-9 w-9 place-items-center rounded-2xl",
                featured && "h-12 w-12 bg-[var(--lime)] text-black shadow-lg shadow-black/15 dark:shadow-none",
              )}
            >
              <Icon size={featured ? 25 : 21} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
