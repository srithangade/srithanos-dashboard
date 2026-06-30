import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { followUps, leadTools, outreachItems } from "@/lib/vault/queries";

export const dynamic = "force-dynamic";

export default async function OutreachPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const messages = outreachItems(data);
  const drafts = messages.filter((note) => String(note.frontmatter.outreach_status ?? "").toLowerCase().includes("draft") || note.type === "outreach-draft");
  const followUpItems = followUps(data);
  const tools = leadTools(data).filter((note) => /outreach|follow|script|ethical|suppression/i.test(note.title));

  return (
    <>
      <PageHeader title="Messages" description="Drafts and follow-ups. Nothing sends automatically." />
      <div className="mb-6 rounded-lg border bg-amber-50 p-4 text-sm text-amber-950">SrithanOS cannot send emails yet. Review everything manually in Obsidian.</div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle>Real messages</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{messages.length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Drafts to review</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{drafts.length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Follow-ups</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{followUpItems.length}</CardContent></Card>
      </div>
      <section className="mt-8"><PageHeader title="Drafts to review" /><NoteGrid notes={drafts} vaultName={data.config.vaultName} empty="No real messages yet. Messages stay manual until the workflow is proven." /></section>
      <section className="mt-8"><PageHeader title="Follow-ups" /><NoteGrid notes={followUpItems} vaultName={data.config.vaultName} empty="No real follow-ups found." /></section>
      <section className="mt-8"><PageHeader title="Message tools" /><NoteGrid notes={tools.slice(0, 8)} vaultName={data.config.vaultName} empty="No message tools found." /></section>
    </>
  );
}
