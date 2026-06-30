import Link from "next/link";
import { BriefcaseBusiness, Building2, CalendarDays, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { BigTile } from "@/components/BigTile";
import { FriendlyCard } from "@/components/FriendlyCard";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { SimpleList } from "@/components/SimpleList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { actionQueue, clients, latestDaily, morningActionPlan, noteByPath, projects } from "@/lib/vault/queries";
import { firstAction, noteSummary, pickNote, topThree } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";
import { chooseNextBestAction } from "@/lib/vault/nextBestAction";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;

  const morning = morningActionPlan(data);
  const daily = latestDaily(data);
  const venox = pickNote(projects(data), ["Project - VenoxOS", "VenoxOS"]);
  const confirmedFacts = noteByPath(data, "00 Home/Confirmed Facts.md");
  const urgentClient = clients(data).find((note) => note.priority.toLowerCase() === "urgent" || note.priority.toLowerCase() === "high");
  const fallbackAction = chooseNextBestAction(data) ?? actionQueue(data)[0] ?? morning ?? daily ?? venox ?? confirmedFacts;
  const nextSource = morning?.nextAction ? morning : urgentClient?.nextAction ? urgentClient : daily ? daily : venox ?? confirmedFacts ?? fallbackAction;
  const todayItems = topThree(daily);

  return (
    <>
      <PageHeader title="Good morning, Srithan" description="Here is the next useful thing to do." />

      {nextSource ? (
        <div className="mb-8">
          <PageHeader title="What should I do now?" />
          <FriendlyCard
            label="Next best action"
            title={firstAction(nextSource)}
            summary={`Why it matters: ${noteSummary(nextSource)}`}
            href={`/note/${nextSource.path}`}
            obsidianUri={toObsidianUri(data.config.vaultName, nextSource.path)}
            button="Open task"
          />
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <BigTile icon={<CalendarDays className="h-6 w-6 text-blue-700" />} title="Today" subtitle="See your plan for today" href="/today" button="Open Today" />
        <BigTile icon={<Building2 className="h-6 w-6 text-emerald-700" />} title="Clients" subtitle="Check people who already matter for money" href="/clients" button="Review Clients" />
        <BigTile icon={<Users className="h-6 w-6 text-amber-700" />} title="Potential Clients" subtitle="Add and review real leads only" href="/leads" button="Review Leads" />
        <BigTile icon={<GraduationCap className="h-6 w-6 text-indigo-700" />} title="College" subtitle="Essays, schools, and deadlines" href="/college" button="Review College" />
        <BigTile icon={<BriefcaseBusiness className="h-6 w-6 text-slate-700" />} title="Builds" subtitle="VenoxOS and system projects" href="/projects" button="Review Builds" />
        <BigTile icon={<ShieldCheck className="h-6 w-6 text-red-700" />} title="Evidence" subtitle="Claims that need proof before use" href="/proof" button="Review Evidence" />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader>
            <CardTitle>Today Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {todayItems.length ? <SimpleList items={todayItems} /> : <p className="text-sm text-muted-foreground">No Top 3 found yet. Open Today and set the three things that matter.</p>}
            {morning ? (
              <FriendlyCard
                label="Start here"
                title="Morning Action Plan"
                summary={noteSummary(morning)}
                nextAction={firstAction(morning)}
                href={`/note/${morning.path}`}
                obsidianUri={toObsidianUri(data.config.vaultName, morning.path)}
              />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>End of day reminder</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-6">
            <p>Before stopping, write what got done, what slipped, and tomorrow&apos;s first move.</p>
            {daily ? <Link className="font-medium underline" href={`/note/${daily.path}`}>Open today&apos;s note</Link> : <Link className="font-medium underline" href="/today">Open Today</Link>}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 rounded-lg border bg-emerald-50 p-4 text-sm text-emerald-950">
        Only confirmed information is shown here. Unsafe generated notes are hidden.
      </div>

      <div className="mt-4 text-right text-sm">
        <Link className="text-muted-foreground underline" href="/system">View Settings &amp; Health</Link>
      </div>
    </>
  );
}
