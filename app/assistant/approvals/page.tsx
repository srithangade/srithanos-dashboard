import { PageHeader } from "@/components/PageHeader";
import { SetupState } from "@/components/SetupState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getConfiguredDataSourceKind } from "@/lib/data/getDataSource";
import { createSupabaseAuthServerClient, getCurrentSupabaseUser, isSupabaseAuthConfigured } from "@/lib/supabase/authServer";

export const dynamic = "force-dynamic";

const actionTypes = ["draft_outreach", "send_email", "book_calendar", "update_status", "create_note", "publish_case_study", "use_proof_claim"];

export default async function ApprovalQueuePage() {
  const source = getConfiguredDataSourceKind();
  let approvals: Array<Record<string, unknown>> = [];
  let setupMessage: string | null = null;

  if (source === "supabase") {
    if (!isSupabaseAuthConfigured()) {
      setupMessage = "Supabase mode is selected, but Supabase env vars are missing.";
    } else {
      const user = await getCurrentSupabaseUser();
      if (!user.user) {
        setupMessage = "Login is required before the cloud approval queue can be read.";
      } else {
        const supabase = await createSupabaseAuthServerClient();
        const { data, error } = await supabase
          .from("action_approvals")
          .select("*")
          .eq("user_id", user.user.id)
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(25);
        if (error) setupMessage = `Approval queue read failed: ${error.message}`;
        approvals = data ?? [];
      }
    }
  }

  return (
    <>
      <PageHeader title="Approval Queue" description="Future agent actions wait here until Srithan approves them." />
      <div className="mb-6 rounded-lg border bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        No agent action runs without approval. Cold email, calendar booking, public proof claims, and client case studies require explicit approval.
      </div>
      {setupMessage ? <div className="mb-6"><SetupState message={setupMessage} /></div> : null}
      <section>
        <PageHeader title="Pending approvals" />
        {approvals.length ? (
          <div className="grid gap-4">
            {approvals.map((approval) => (
              <Card key={String(approval.id)}>
                <CardHeader><CardTitle>{String(approval.title ?? "Untitled approval")}</CardTitle></CardHeader>
                <CardContent className="text-sm text-muted-foreground">{String(approval.description ?? "No description.")}</CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-sm leading-6 text-muted-foreground">
              {source === "local-vault" ? "Approval queue is empty in local mode. Supabase-backed approvals come after cloud login and data sync." : "No pending approvals found."}
            </CardContent>
          </Card>
        )}
      </section>
      <section className="mt-8">
        <PageHeader title="Future approval types" />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {actionTypes.map((type) => <Card key={type}><CardContent className="p-4 text-sm font-medium">{type}</CardContent></Card>)}
        </div>
      </section>
    </>
  );
}
