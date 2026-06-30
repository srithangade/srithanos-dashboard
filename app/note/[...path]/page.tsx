import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { MarkdownPreview } from "@/components/MarkdownPreview";
import { PageHeader } from "@/components/PageHeader";
import { PriorityBadge } from "@/components/PriorityBadge";
import { StatusBadge } from "@/components/StatusBadge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { readNoteBySafePath } from "@/lib/vault/readVault";

export const dynamic = "force-dynamic";

export default async function NotePage({ params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  const result = await readNoteBySafePath(resolvedParams.path ?? []);
  if (!result.ok && (result.status === 400 || result.status === 404)) notFound();
  if (!result.ok) {
    return (
      <Card>
        <CardHeader><CardTitle>Note blocked</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p>{result.message}</p>
          <ButtonLink href="/notes">Back to notes</ButtonLink>
        </CardContent>
      </Card>
    );
  }

  const note = result.note;
  return (
    <>
      <PageHeader title={note.title} description={note.path} />
      <div className="mb-5 flex flex-wrap gap-2">
        <StatusBadge value={note.status} />
        <PriorityBadge value={note.priority} />
        {note.type ? <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">{note.type}</span> : null}
        {result.obsidianUri ? <a className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs" href={result.obsidianUri}><ExternalLink className="h-3 w-3" /> Open in Obsidian</a> : null}
      </div>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card>
          <CardHeader><CardTitle>Properties</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {Object.entries(note.frontmatter).length ? Object.entries(note.frontmatter).map(([key, value]) => (
              <div key={key} className="grid gap-1">
                <span className="text-xs font-medium text-muted-foreground">{key}</span>
                <span>{Array.isArray(value) ? value.join(", ") : String(value || "-")}</span>
              </div>
            )) : <p className="text-muted-foreground">No frontmatter.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent><MarkdownPreview body={note.body} /></CardContent>
        </Card>
      </div>
    </>
  );
}
