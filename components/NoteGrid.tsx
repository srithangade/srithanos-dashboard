import { EmptyState } from "@/components/EmptyState";
import { NoteCard } from "@/components/NoteCard";
import type { Note } from "@/lib/vault/types";

export function NoteGrid({ notes, vaultName, empty = "No notes matched this view." }: { notes: Note[]; vaultName: string | null; empty?: string }) {
  if (!notes.length) return <EmptyState title={empty} />;
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {notes.map((note) => <NoteCard key={note.path} note={note} vaultName={vaultName} compact />)}
    </div>
  );
}
