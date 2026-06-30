import fs from "node:fs/promises";
import path from "node:path";
import { CheckSquare, KeyRound, UserRoundPlus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCloudStatus } from "@/lib/cloud/status";

export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Create or invite the private Supabase Auth user",
    icon: UserRoundPlus,
    detail: "Use srithan.gade@gmail.com, then copy the Auth user UUID into SRITHANOS_SUPABASE_USER_ID in .env.local.",
    doc: "docs/MANUAL_AUTH_USER_CREATION.md",
  },
  {
    title: "Add Supabase keys locally",
    icon: KeyRound,
    detail: "Add the project URL and publishable key to .env.local. Add the service role key only for local sync work and never commit it.",
    doc: "docs/MANUAL_SUPABASE_KEYS.md",
  },
  {
    title: "Run dry-run sync only",
    icon: CheckSquare,
    detail: "Use npm run sync:vault:dry and review reports/sync-dry-run-latest.md. Do not run sync:vault:apply until the user ID and RLS are verified.",
    doc: "reports/sync-dry-run-latest.md",
  },
];

export default async function ManualStepsPage() {
  const status = await getCloudStatus();
  let phase2ManualSteps: string | null = null;
  try {
    phase2ManualSteps = await fs.readFile(path.join(process.cwd(), "PHASE_2_MANUAL_STEPS.md"), "utf8");
  } catch {
    phase2ManualSteps = null;
  }

  return (
    <>
      <PageHeader title="Manual Steps" description="The setup pieces that must stay explicit and auditable." />
      <div className="mb-6 rounded-lg border bg-blue-50 p-4 text-sm leading-6 text-blue-950">
        Connector automation could not create the Auth user or retrieve every key safely. Complete these steps manually before switching to Supabase mode.
      </div>
      {phase2ManualSteps ? (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardHeader><CardTitle>Phase 2 blocker</CardTitle></CardHeader>
          <CardContent className="whitespace-pre-wrap text-sm leading-6 text-amber-950">{phase2ManualSteps}</CardContent>
        </Card>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.title}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Icon className="h-5 w-5" /> {step.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                <p>{step.detail}</p>
                <p className="font-mono text-xs">{step.doc}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card className="mt-8">
        <CardContent className="space-y-4 p-5 text-sm leading-6">
          <p><span className="font-medium">Current mode:</span> {status.mode}</p>
          <p><span className="font-medium">Remaining blockers:</span> {status.blockers.length ? status.blockers.join(" ; ") : "none reported by the app"}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/cloud" variant="primary">Back to Cloud Setup</ButtonLink>
            <ButtonLink href="/system">Open Settings &amp; Health</ButtonLink>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
