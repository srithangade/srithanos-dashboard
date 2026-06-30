import { FriendlyCard } from "@/components/FriendlyCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { college, collegeTools, noteByPath } from "@/lib/vault/queries";
import { noteSummary } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

export const dynamic = "force-dynamic";

export default async function CollegePage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const collegeNotes = college(data);
  const commonApp = collegeNotes.find((note) => /common app essay/i.test(note.title));
  const confirmedSchools = collegeNotes.filter((note) => note.type === "college" && /approved|confirmed/i.test(note.status));
  const verifiedDeadlines = collegeNotes.filter((note) => note.deadline && /verified|approved|confirmed/i.test(String(note.frontmatter.deadline_status ?? note.status)));
  const tools = collegeTools(data);
  const approvedList = noteByPath(data, "05 College/Approved College List.md") ?? tools.find((note) => /approved college list/i.test(note.title));

  return (
    <>
      <PageHeader title="College" description="Applications, essays, and deadlines." />
      <Card>
        <CardHeader><CardTitle>Approved school list is empty.</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>Only confirmed schools should show up as active work here.</p>
          {approvedList ? <ButtonLink href={`/note/${approvedList.path}`} variant="primary">Open Approved College List</ButtonLink> : null}
        </CardContent>
      </Card>
      <section className="mt-8">
        <PageHeader title="Essays" />
        {commonApp ? <FriendlyCard label="Essay" title="Common App Essay" summary={noteSummary(commonApp)} nextAction={commonApp.nextAction} href={`/note/${commonApp.path}`} obsidianUri={toObsidianUri(data.config.vaultName, commonApp.path)} /> : <Card><CardContent className="p-6 text-sm text-muted-foreground">No Common App Essay note found.</CardContent></Card>}
      </section>
      <section className="mt-8"><PageHeader title="Schools" /><NoteGrid notes={confirmedSchools} vaultName={data.config.vaultName} empty="No schools confirmed yet." /></section>
      <section className="mt-8"><PageHeader title="Deadlines" /><NoteGrid notes={verifiedDeadlines} vaultName={data.config.vaultName} empty="No verified deadlines yet." /></section>
      <section className="mt-8"><PageHeader title="College tools" /><NoteGrid notes={tools.filter((note) => /approved|resume proof|supplement|deadline/i.test(note.title)).slice(0, 8)} vaultName={data.config.vaultName} empty="No college tools found." /></section>
    </>
  );
}
