import type { Note, VaultData } from "@/lib/vault/types";

export function note(overrides: Partial<Note> = {}): Note {
  const path = overrides.path ?? "00 Home/Test Note.md";
  return {
    id: overrides.id ?? path.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    path,
    title: overrides.title ?? path.split("/").pop()?.replace(/\.md$/, "") ?? "Test Note",
    body: overrides.body ?? "",
    excerpt: overrides.excerpt ?? "",
    frontmatter: overrides.frontmatter ?? {},
    rawFrontmatter: overrides.rawFrontmatter ?? "type: note",
    type: overrides.type ?? "note",
    status: overrides.status ?? "active",
    priority: overrides.priority ?? "medium",
    deadline: overrides.deadline ?? "",
    nextAction: overrides.nextAction ?? "",
    modifiedAt: overrides.modifiedAt ?? "2026-06-30T00:00:00.000Z",
    links: overrides.links ?? [],
  };
}

export function vault(notes: Note[]): VaultData {
  return {
    config: {
      displayName: "SrithanOS",
      vaultPath: "C:/vault",
      vaultName: "Srithan's vault",
      isConfigured: true,
      setupMessage: null,
    },
    notes,
    parseErrors: [],
    scannedFolders: [],
    skippedFolders: [],
    reviewCount: 0,
    quarantineCount: 0,
  };
}
