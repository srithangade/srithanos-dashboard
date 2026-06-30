import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <>
      <PageHeader title="Login" description="Private access will use Supabase Auth later." />
      <Card>
        <CardHeader><CardTitle>Login is not connected yet.</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>Supabase Auth comes next. This page is a placeholder so hosted route protection can be added cleanly later.</p>
          <p>Do not deploy publicly until authentication and RLS are working.</p>
        </CardContent>
      </Card>
    </>
  );
}
