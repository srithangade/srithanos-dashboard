import Link from "next/link";
import { Cloud, LockKeyhole, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCloudStatus, type CloudStatusLevel } from "@/lib/cloud/status";

export const dynamic = "force-dynamic";

function tone(level: CloudStatusLevel) {
  if (level === "ready") return "border-emerald-200 bg-emerald-50 text-emerald-950";
  if (level === "blocked") return "border-red-200 bg-red-50 text-red-950";
  if (level === "warning") return "border-amber-200 bg-amber-50 text-amber-950";
  return "border-blue-200 bg-blue-50 text-blue-950";
}

export default async function CloudPage() {
  const status = await getCloudStatus();

  return (
    <>
      <PageHeader title="Cloud Setup" description="Supabase readiness without hiding what is still manual." />

      <div className="mb-6 rounded-lg border bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        This app is not public-deploy ready until Auth, RLS, hosted data sync, and private deployment are fully verified. Local vault mode is still the safest daily mode.
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Cloud className="h-5 w-5" /> Current mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <Badge className={tone(status.mode === "supabase" ? "warning" : "info")}>{status.mode}</Badge>
            <p>{status.mode === "supabase" ? "Login is required before cloud notes can load." : "The dashboard reads the local Obsidian vault."}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><LockKeyhole className="h-5 w-5" /> Auth</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>{status.sessionEmail ? `Signed in as ${status.sessionEmail}.` : "No active Supabase session detected."}</p>
            <ButtonLink href="/login" variant="primary">Open Login</ButtonLink>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Safety</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6">
            <p>{status.blockers.length ? `${status.blockers.length} blocker(s) remain before cloud mode is usable.` : "No blocking setup checks failed in the app."}</p>
            <ButtonLink href="/assistant/approvals">Approval Queue</ButtonLink>
          </CardContent>
        </Card>
      </div>

      <section className="mt-8">
        <PageHeader title="Readiness Checks" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {status.items.map((item) => (
            <Card key={item.label} className={tone(item.level)}>
              <CardHeader><CardTitle>{item.label}</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm leading-6">
                <Badge className={tone(item.level)}>{item.level}</Badge>
                <p>{item.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <PageHeader title="Manual Steps" />
        <Card>
          <CardContent className="space-y-4 p-5 text-sm leading-6">
            <p>Some steps cannot be automated safely from this connector session. The manual checklist keeps those steps explicit.</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/manual-steps" variant="primary">Open Manual Steps</ButtonLink>
              <Link className="inline-flex h-9 items-center rounded-md border px-3 text-sm font-medium hover:bg-accent" href="/system">Settings &amp; Health</Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
