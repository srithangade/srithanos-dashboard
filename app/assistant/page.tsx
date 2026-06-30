import { Bot } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SimpleList } from "@/components/SimpleList";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function AssistantPage() {
  return (
    <>
      <PageHeader title="Ask SrithanOS" description="A future assistant for finding tasks, drafting messages, and planning the day." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>What it can do now</CardTitle></CardHeader>
          <CardContent><SimpleList items={["Search notes", "Open dashboards", "Explain what to do next based on active notes"]} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Coming soon</CardTitle></CardHeader>
          <CardContent><SimpleList items={["Ask questions about your vault", "Draft outreach", "Summarize clients", "Prepare sales calls", "Create daily plan", "Review proof claims", "Suggest next action"]} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Safety rules</CardTitle></CardHeader>
          <CardContent><SimpleList items={["No emails sent without approval", "No calendar booking without approval", "No facts invented", "No quarantined notes used as truth", "No client or public claims without proof"]} /></CardContent>
        </Card>
      </div>
      <Card className="mt-8">
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted"><Bot className="h-6 w-6" /></div>
          <input disabled value="AI assistant is not connected yet." className="min-w-[260px] flex-1 rounded-md border bg-muted px-3 py-3 text-sm text-muted-foreground" readOnly />
          <ButtonLink href="/note/00 Home/Morning Action Plan.md" variant="primary">Open Morning Action Plan</ButtonLink>
          <ButtonLink href="/assistant/approvals">Open Approval Queue</ButtonLink>
        </CardContent>
      </Card>
    </>
  );
}
