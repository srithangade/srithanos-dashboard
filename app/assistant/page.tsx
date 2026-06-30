import { Bot, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { SimpleList } from "@/components/SimpleList";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVaultData } from "@/lib/data/getDataSource";
import { buildRuleBasedAnswers } from "@/lib/assistant/ruleAnswers";
import { getCloudStatus } from "@/lib/cloud/status";

export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  const data = await getVaultData();
  if (!data.config.isConfigured) return <SetupState message={data.config.setupMessage} />;
  const cloud = await getCloudStatus();
  const answers = buildRuleBasedAnswers(data, { blockers: cloud.blockers, syncReportExists: cloud.syncReport.exists });

  return (
    <>
      <PageHeader title="Ask SrithanOS" description="Rule-based answers from your indexed notes. No AI model is connected yet." />
      <div className="mb-6 rounded-lg border bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
        Ask SrithanOS is read-only in Phase 1. It does not call OpenAI, Gmail, Calendar, or any agent executor.
      </div>
      <section>
        <PageHeader title="Suggested Answers" />
        <div className="grid gap-4 lg:grid-cols-2">
          {answers.map((answer) => (
            <Card key={answer.question}>
              <CardHeader><CardTitle>{answer.question}</CardTitle></CardHeader>
              <CardContent className="space-y-4 text-sm leading-6">
                <p>{answer.answer}</p>
                {answer.source ? <p className="text-xs text-muted-foreground">Source: {answer.source}</p> : null}
                {answer.href ? <ButtonLink href={answer.href}>Open source</ButtonLink> : null}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>What it can do now</CardTitle></CardHeader>
          <CardContent><SimpleList items={["Find the next best action", "Summarize today's top priorities", "Point to dashboards and source notes"]} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Coming soon</CardTitle></CardHeader>
          <CardContent><SimpleList items={["Real AI assistant after Auth/RLS", "Draft-only outreach after approval queue", "Calendar suggestions after explicit approval", "Supabase-backed semantic search"]} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Safety rules</CardTitle></CardHeader>
          <CardContent><SimpleList items={["No emails sent without approval", "No calendar booking without approval", "No facts invented", "No quarantined notes used as truth", "No client or public claims without proof"]} /></CardContent>
        </Card>
      </div>
      <Card className="mt-8">
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted"><Bot className="h-6 w-6" /></div>
          <input disabled value="AI chat is intentionally disabled in Phase 1." className="min-w-[260px] flex-1 rounded-md border bg-muted px-3 py-3 text-sm text-muted-foreground" readOnly />
          <ButtonLink href="/note/00 Home/Morning Action Plan.md" variant="primary">Open Morning Action Plan</ButtonLink>
          <ButtonLink href="/assistant/approvals">Open Approval Queue</ButtonLink>
        </CardContent>
      </Card>
      <Card className="mt-4 border-blue-200 bg-blue-50">
        <CardContent className="flex items-start gap-3 p-5 text-sm leading-6 text-blue-950">
          <ShieldCheck className="mt-0.5 h-5 w-5" />
          <p>Future agent actions must create approval records first. This page only reads notes and links to source files.</p>
        </CardContent>
      </Card>
    </>
  );
}
