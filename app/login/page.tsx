import { LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getConfiguredDataSourceKind } from "@/lib/data/getDataSource";
import { getSupabaseEnvStatus } from "@/lib/supabase/env";

export default function LoginPage() {
  const mode = getConfiguredDataSourceKind();
  const env = getSupabaseEnvStatus();
  return (
    <>
      <PageHeader title="Private Login" description="This is private to Srithan. Cloud mode uses Supabase Auth." />
      <div className="mx-auto max-w-xl">
        <Card>
          <CardHeader>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-800">
              <LockKeyhole className="h-6 w-6" />
            </div>
            <CardTitle>Sign in to SrithanOS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-6 text-muted-foreground">
            <p>Local mode does not require login. Supabase cloud mode requires a verified private session before showing your data.</p>
            {mode === "local-vault" ? <p className="rounded-md bg-emerald-50 p-3 text-emerald-950">You are in local vault mode right now. Login is only required after switching to Supabase mode.</p> : null}
            {!env.anonKeyPresent ? <p className="rounded-md bg-amber-50 p-3 text-amber-950">Supabase login needs the project URL and publishable key in `.env.local`.</p> : <LoginForm defaultEmail={env.authEmail} />}
            <p>Nothing here can send emails, book meetings, delete notes, or run agent actions.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
