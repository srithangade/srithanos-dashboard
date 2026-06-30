import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { evidenceTools, proof } from "@/lib/vault/queries";

export const dynamic = "force-dynamic";

export default async function ProofPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const verified = proof(data).filter((note) => /verified|approved|safe/i.test(note.status));
  const needsProof = evidenceTools(data).filter((note) => /claim use matrix|resume evidence|proof checklist|evidence request|college resume proof/i.test(note.title));

  return (
    <>
      <PageHeader title="Evidence" description="Proof needed before using claims in resumes, college apps, or sales." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Safe to use</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">{verified.length ? `${verified.length} verified claim notes found.` : "No verified claims yet."}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Needs proof</CardTitle></CardHeader>
          <CardContent className="text-sm text-muted-foreground">Review the checklists and matrices below before using claims externally.</CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardHeader><CardTitle>Do not use yet</CardTitle></CardHeader>
          <CardContent className="text-sm leading-6 text-red-950">Do not use revenue, awards, service hours, testimonials, or competition claims until verified.</CardContent>
        </Card>
      </div>
      <section className="mt-8"><PageHeader title="Safe to use" /><NoteGrid notes={verified} vaultName={data.config.vaultName} empty="No verified claims yet." /></section>
      <section className="mt-8"><PageHeader title="Needs proof" /><NoteGrid notes={needsProof} vaultName={data.config.vaultName} empty="No evidence review tools found." /></section>
    </>
  );
}
