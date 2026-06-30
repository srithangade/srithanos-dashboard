import { FriendlyCard } from "@/components/FriendlyCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { leadTools, leads } from "@/lib/vault/queries";
import { noteSummary } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const realLeads = leads(data);
  const tools = leadTools(data);
  const toolByTitle = (term: string) => tools.find((note) => note.title.toLowerCase().includes(term));
  const leadIntake = toolByTitle("lead intake");
  const websiteAudit = toolByTitle("website audit");
  const scriptBank = toolByTitle("script");

  return (
    <>
      <PageHeader title="Potential Clients" description="Businesses Srithan might contact after manual review." />
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle>Real potential clients</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{realLeads.length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Need manual review</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{realLeads.filter((note) => note.nextAction).length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Ready to contact</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{realLeads.filter((note) => String(note.frontmatter.ready_to_contact ?? "").toLowerCase() === "true").length}</CardContent></Card>
      </div>

      <section className="mt-8">
        {realLeads.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {realLeads.map((note) => (
              <FriendlyCard key={note.path} label="Potential client" title={note.title.replace(/^Lead - /, "")} summary={noteSummary(note)} nextAction={note.nextAction} href={`/note/${note.path}`} obsidianUri={toObsidianUri(data.config.vaultName, note.path)} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="space-y-4 p-6">
              <div>
                <p className="text-lg font-semibold">No real potential clients yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">Add one manually in Obsidian using Lead Intake.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {leadIntake ? <ButtonLink href={`/note/${leadIntake.path}`} variant="primary">Open Lead Intake</ButtonLink> : null}
                {websiteAudit ? <ButtonLink href={`/note/${websiteAudit.path}`}>Open Website Audit Checklist</ButtonLink> : null}
                {scriptBank ? <ButtonLink href={`/note/${scriptBank.path}`}>Open Outreach Script Bank</ButtonLink> : null}
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="mt-8">
        <PageHeader title="Lead tools" description="Use these to review and score leads without counting them as real leads." />
        <NoteGrid notes={tools.filter((note) => /lead intake|website audit|scoring|ethical outreach/i.test(note.title)).slice(0, 8)} vaultName={data.config.vaultName} empty="No lead tools found." />
      </section>
    </>
  );
}
