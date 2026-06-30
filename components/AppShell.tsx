"use client";

import Link from "next/link";
import { Bot, BriefcaseBusiness, Building2, CalendarDays, Cloud, FileText, GraduationCap, Home, ListChecks, LogOut, MessageSquareText, Power, Search, Settings, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

const nav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/today", label: "Today", icon: CalendarDays },
  { href: "/clients", label: "Clients", icon: Building2 },
  { href: "/leads", label: "Potential Clients", icon: Users },
  { href: "/outreach", label: "Messages", icon: MessageSquareText },
  { href: "/college", label: "College", icon: GraduationCap },
  { href: "/projects", label: "Builds", icon: BriefcaseBusiness },
  { href: "/proof", label: "Evidence", icon: ShieldCheck },
  { href: "/assistant", label: "Ask SrithanOS", icon: Bot },
  { href: "/cloud", label: "Cloud Setup", icon: Cloud },
  { href: "/manual-steps", label: "Manual Steps", icon: ListChecks },
  { href: "/notes", label: "Notes", icon: FileText, powerOnly: true },
  { href: "/system", label: "Settings & Health", icon: Settings, powerOnly: true },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [powerMode, setPowerMode] = useState(false);

  useEffect(() => {
    setPowerMode(window.localStorage.getItem("srithanos_mode") === "power");
  }, []);

  function toggleMode() {
    const next = !powerMode;
    setPowerMode(next);
    window.localStorage.setItem("srithanos_mode", next ? "power" : "simple");
  }

  const visibleNav = useMemo(() => nav.filter((item) => powerMode || !item.powerOnly), [powerMode]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="border-r bg-card px-5 py-6 lg:sticky lg:top-0 lg:h-screen">
        <div className="mb-8 rounded-lg border bg-background p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-700" />
            <p className="text-xl font-semibold">SrithanOS</p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Your personal command center</p>
        </div>
        <nav className="grid gap-2">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
                <Icon className="h-5 w-5" /> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 rounded-lg border bg-background p-3 text-sm">
          <button type="button" onClick={toggleMode} className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left font-medium hover:bg-accent">
            <span className="flex items-center gap-2">{powerMode ? <Zap className="h-4 w-4" /> : <Power className="h-4 w-4" />}{powerMode ? "Power Mode" : "Simple Mode"}</span>
            <span className="text-xs text-muted-foreground">{powerMode ? "More tools" : "Easy"}</span>
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 border-b bg-background/95 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">{powerMode ? "Power Mode" : "Simple Mode"} - Read-only</p>
              <p className="text-xs text-muted-foreground">Nothing sends, books, deletes, or publishes automatically.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/today" className="inline-flex h-10 items-center justify-center rounded-md bg-foreground px-4 text-sm font-medium text-background">Start Here</Link>
              {powerMode ? (
                <form action="/notes" className="flex min-w-[220px] items-center gap-2 rounded-md border bg-card px-3 py-2">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input name="q" placeholder="Search notes" className="w-full bg-transparent text-sm outline-none" />
                </form>
              ) : null}
              <Link href="/logout" className="inline-flex h-10 items-center gap-2 rounded-md border px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
                <LogOut className="h-4 w-4" /> Logout
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
