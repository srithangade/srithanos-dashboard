import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { cleanDisplayText } from "@/lib/utils";
import { toObsidianUri } from "@/lib/vault/obsidianLinks";
import type { Note } from "@/lib/vault/types";

export function NoteCard({
  note,
  vaultName,
  compact = false,
  label,
}: {
  note: Note;
  vaultName: string | null;
  compact?: boolean;
  label?: string;
}) {
  const uri = toObsidianUri(vaultName, note.path);
  return (
    <Card className="overflow-hidden transition hover:border-slate-300">
      <CardHeader className={compact ? "p-4" : undefined}>
        <div className="space-y-2">
          <span className="inline-flex w-fit rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">{label ?? (note.type || "Note")}</span>
          <CardTitle className={compact ? "text-base" : "text-lg"}>
            <Link className="hover:underline" href={`/note/${note.path}`}>
              {note.title}
            </Link>
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className={compact ? "p-4 pt-0" : undefined}>
        {note.excerpt ? <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{cleanDisplayText(note.excerpt)}</p> : null}
        {note.nextAction ? <p className="mt-4 text-sm leading-6"><span className="font-medium">Next:</span> {cleanDisplayText(note.nextAction, 220)}</p> : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href={`/note/${note.path}`} variant="primary" className="h-10 px-4">Open</ButtonLink>
          {uri ? (
            <a className="inline-flex h-10 items-center gap-1 rounded-md px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground" href={uri}>
              <ExternalLink className="h-3.5 w-3.5" /> Open in Obsidian
            </a>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
