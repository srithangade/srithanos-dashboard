import { FriendlyCard } from "@/components/FriendlyCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { SimpleList } from "@/components/SimpleList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { actionQueue, clients, latestDaily, morningActionPlan, projects, college } from "@/lib/vault/queries";
import { firstAction, noteSummary, pickNote, topThree } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const daily = latestDaily(data);
  const morning = morningActionPlan(data);
  const plan = topThree(daily);
  const money = clients(data).filter((note) => note.nextAction).slice(0, 3);
  const school = college(data).filter((note) => note.nextAction).slice(0, 3);
  const build = projects(data).filter((note) => note.nextAction).slice(0, 3);
  const mainBuild = pickNote(projects(data), ["Project - VenoxOS", "VenoxOS"]) ?? build[0] ?? actionQueue(data)[0];

  return (
    <>
      <PageHeader title="Today" description="A simple planner for what matters now." />

      <section>
        <PageHeader title="Today's Plan" />
        {plan.length ? <div className="grid gap-4 md:grid-cols-3">{plan.map((item, index) => <Card key={item}><CardContent className="p-6"><p className="text-3xl font-semibold">{index + 1}</p><p className="mt-4 text-base leading-7">{item}</p></CardContent></Card>)}</div> : <Card><CardContent className="p-6 text-sm text-muted-foreground">No Top 3 found yet. Open in Obsidian to edit your daily note.</CardContent></Card>}
      </section>

      <section className="mt-8">
        <PageHeader title="What should I do now?" />
        <div className="grid gap-4 lg:grid-cols-2">
          {morning ? <FriendlyCard label="First action" title="Morning Action Plan" summary={noteSummary(morning)} nextAction={firstAction(morning)} href={`/note/${morning.path}`} obsidianUri={toObsidianUri(data.config.vaultName, morning.path)} /> : null}
          {mainBuild ? <FriendlyCard label="Build action" title={mainBuild.title} summary={noteSummary(mainBuild)} nextAction={firstAction(mainBuild)} href={`/note/${mainBuild.path}`} obsidianUri={toObsidianUri(data.config.vaultName, mainBuild.path)} /> : null}
        </div>
      </section>

      <section className="mt-8">
        <PageHeader title="Work Blocks" />
        <div className="grid gap-6 xl:grid-cols-3">
          <div><h2 className="mb-3 text-lg font-semibold">Money</h2><NoteGrid notes={money} vaultName={data.config.vaultName} empty="No client money actions found." /></div>
          <div><h2 className="mb-3 text-lg font-semibold">School / College</h2><NoteGrid notes={school} vaultName={data.config.vaultName} empty="No school or college actions found." /></div>
          <div><h2 className="mb-3 text-lg font-semibold">Build</h2><NoteGrid notes={build} vaultName={data.config.vaultName} empty="No build actions found." /></div>
        </div>
      </section>

      <section className="mt-8">
        <Card>
          <CardHeader><CardTitle>End of Day</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <SimpleList items={["What got done?", "What slipped?", "What is tomorrow's first move?"]} />
            <p className="text-sm text-muted-foreground">Open in Obsidian to edit your daily note.</p>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
