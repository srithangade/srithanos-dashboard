import Link from "next/link";
import { Bot, BriefcaseBusiness, Building2, CalendarDays, FileText, GraduationCap, Home, MessageSquareText, Search, Settings, ShieldCheck, Sparkles, Users } from "lucide-react";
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
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/system", label: "Settings & Health", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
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
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground">
                <Icon className="h-5 w-5" /> {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 border-b bg-background/95 px-6 py-4 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Read-only mode</p>
              <p className="text-xs text-muted-foreground">Nothing sends, books, or edits automatically.</p>
            </div>
            <form action="/notes" className="flex min-w-[220px] items-center gap-2 rounded-md border bg-card px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input name="q" placeholder="Search notes" className="w-full bg-transparent text-sm outline-none" />
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
