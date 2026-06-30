import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";
import { NoteGrid } from "@/components/NoteGrid";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { missingFrontmatter, missingNextAction, possibleBrokenLinks, systemHealth } from "@/lib/vault/queries";

export const dynamic = "force-dynamic";

export default async function SystemPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const health = systemHealth(data);
  const brokenLinks = possibleBrokenLinks(data).slice(0, 30);

  return (
    <>
      <PageHeader title="Settings & Health" description="For debugging, setup, and trust reset. Normal users do not need this page often." />
      <section>
        <PageHeader title="App status" />
        <div className="grid gap-4 md:grid-cols-4">
          <MetricCard title="Notes indexed" value={health.totalNotes} detail={`${health.activeNotes} active`} />
          <MetricCard title="Hidden unsafe notes" value={data.quarantineCount} detail={`${data.reviewCount} notes waiting in review`} />
          <MetricCard title="Missing properties" value={health.missingFrontmatter} />
          <MetricCard title="Parse errors" value={health.parseErrors} />
        </div>
      </section>

      <section className="mt-8">
        <PageHeader title="Vault connection" />
        <Card>
          <CardContent className="space-y-2 p-5 text-sm">
            <p><span className="font-medium">Path:</span> {data.config.vaultPath}</p>
            <p><span className="font-medium">Obsidian URI vault:</span> {data.config.vaultName ?? "not set"}</p>
            <p><span className="font-medium">Scan folders:</span> {data.scannedFolders.join(", ") || "none"}</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <PageHeader title="Trust reset" />
        <Card className="border-emerald-200 bg-emerald-50">
          <CardContent className="flex items-start gap-3 p-5 text-sm leading-6 text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-5 w-5" />
            <p>Review and quarantine folders are excluded from active views. Use Home for daily work and this page for diagnostics.</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <PageHeader title="Hidden unsafe content" />
        <div className="grid gap-4 md:grid-cols-2">
          <MetricCard title="Review folder notes" value={data.reviewCount} />
          <MetricCard title="Quarantine folder notes" value={data.quarantineCount} />
        </div>
      </section>

      <section className="mt-8">
        <PageHeader title="Setup reminders" />
        <Card><CardContent className="space-y-2 p-5 text-sm text-muted-foreground"><p>Set the real Obsidian vault name in `OBSIDIAN_VAULT_NAME`.</p><p>Do not deploy publicly until auth and a cloud data layer are ready.</p></CardContent></Card>
      </section>

      <section className="mt-8">
        <PageHeader title="Developer diagnostics" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle>Parse errors</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {data.parseErrors.length ? data.parseErrors.map((error) => <p key={error.path}><AlertTriangle className="mr-2 inline h-4 w-4 text-red-700" />{error.path}: {error.message}</p>) : <p className="text-muted-foreground">No markdown parse errors found.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Skipped folders</CardTitle></CardHeader>
            <CardContent className="max-h-56 overflow-auto text-sm text-muted-foreground">{data.skippedFolders.length ? data.skippedFolders.map((folder) => <p key={folder}>{folder}</p>) : <p>No skipped folders recorded.</p>}</CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-8"><PageHeader title="Missing next action" /><NoteGrid notes={missingNextAction(data).slice(0, 12)} vaultName={data.config.vaultName} empty="No serious notes are missing next_action." /></section>
      <section className="mt-8"><PageHeader title="Missing frontmatter" /><NoteGrid notes={missingFrontmatter(data).slice(0, 12)} vaultName={data.config.vaultName} empty="No notes are missing properties." /></section>
      <section className="mt-8">
        <PageHeader title="Possible broken wikilinks" />
        <Card><CardContent className="p-4 text-sm text-muted-foreground">{brokenLinks.length ? brokenLinks.map((item) => <p key={`${item.from}-${item.link}`}>{item.from} {"->"} [[{item.link}]]</p>) : "No possible broken wikilinks found in indexed notes."}</CardContent></Card>
      </section>
    </>
  );
}
