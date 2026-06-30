import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SetupState({ message }: { message: string | null }) {
  return (
    <Card className="border-amber-300 bg-amber-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-950">
          <AlertTriangle className="h-5 w-5" /> Vault setup needed
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-amber-950">
        <p>{message ?? "The dashboard could not find the Obsidian vault."}</p>
        <p>Create <code className="rounded bg-amber-100 px-1">.env.local</code> and set <code className="rounded bg-amber-100 px-1">OBSIDIAN_VAULT_PATH</code> plus <code className="rounded bg-amber-100 px-1">OBSIDIAN_VAULT_NAME</code>.</p>
      </CardContent>
    </Card>
  );
}
