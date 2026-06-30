import { FriendlyCard } from "@/components/FriendlyCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { clients, clientTools } from "@/lib/vault/queries";
import { frontmatterText, noteSummary } from "@/lib/vault/friendly";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";

export const dynamic = "force-dynamic";

function monthlyValue(note: { frontmatter: Record<string, unknown> }) {
  return Number(note.frontmatter.monthly_value ?? note.frontmatter.value ?? 0) || 0;
}

function clientSummary(note: ReturnType<typeof clients>[number]) {
  const location = frontmatterText(note, "location");
  const service = frontmatterText(note, "service") || frontmatterText(note, "package") || frontmatterText(note, "business");
  const verified = frontmatterText(note, "needs_verification") || frontmatterText(note, "verification_needed");
  return [location, service, verified ? `Need to verify: ${verified}` : ""].filter(Boolean).join(". ") || noteSummary(note);
}

export default async function ClientsPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const realClients = clients(data);
  const tools = clientTools(data);
  const needAction = realClients.filter((note) => note.nextAction).length;
  const needVerification = realClients.filter((note) => note.nextAction.toLowerCase().includes("verify") || note.excerpt.toLowerCase().includes("verify")).length;
  const value = realClients.reduce((sum, note) => sum + monthlyValue(note), 0);

  return (
    <>
      <PageHeader title="Clients" description="People and businesses that already matter." />
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader><CardTitle>Real clients</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{realClients.length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Need action</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{needAction}</CardContent></Card>
        <Card><CardHeader><CardTitle>Need verification</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{needVerification}</CardContent></Card>
        <Card><CardHeader><CardTitle>Monthly value</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{value ? `$${value}` : "-"}</CardContent></Card>
      </div>

      <section className="mt-8">
        {realClients.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {realClients.map((note) => (
              <FriendlyCard
                key={note.path}
                label="Client"
                title={note.title.replace(/^Client - /, "")}
                summary={clientSummary(note)}
                nextAction={note.nextAction || "Open the client note and choose the next step."}
                href={`/note/${note.path}`}
                obsidianUri={toObsidianUri(data.config.vaultName, note.path)}
              />
            ))}
          </div>
        ) : (
          <Card><CardContent className="p-6 text-sm text-muted-foreground">No real clients yet. Client tools are below when you need them.</CardContent></Card>
        )}
      </section>

      <section className="mt-8">
        <PageHeader title="Client tools" description="Checklists and queues are useful, but they are not counted as clients." />
        <NoteGrid notes={tools.slice(0, 9)} vaultName={data.config.vaultName} empty="No client tools found." />
      </section>
    </>
  );
}
