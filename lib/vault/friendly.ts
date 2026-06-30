import "server-only";

import { cleanDisplayText } from "@/lib/utils";
import type { Note } from "./types";

export function frontmatterText(note: Note | null, key: string) {
  if (!note) return "";
  const value = note.frontmatter[key];
  if (Array.isArray(value)) return value.join(", ");
  return String(value ?? "").trim();
}

export function noteSummary(note: Note | null, fallback = "Open this note for the details.") {
  if (!note) return fallback;
  return cleanDisplayText(note.excerpt || fallback, 180);
}

export function firstAction(note: Note | null, fallback = "Open the note and choose the next step.") {
  if (!note) return fallback;
  return cleanDisplayText(note.nextAction || frontmatterText(note, "top_1") || fallback, 220);
}

export function topThree(note: Note | null) {
  if (!note) return [];
  const fromProperties = ["top_1", "top_2", "top_3"].map((key) => frontmatterText(note, key)).filter(Boolean);
  if (fromProperties.length) return fromProperties.slice(0, 3);

  const section = note.body.match(/(?:^|\n)#+\s*(?:top\s*3|today'?s plan|do first)[\s\S]*?(?=\n#+\s|\s*$)/i)?.[0] ?? note.body;
  return section
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^(\d+\.|-|\*)\s+/.test(line))
    .map((line) => cleanDisplayText(line.replace(/^(\d+\.|-|\*)\s+/, ""), 160))
    .filter(Boolean)
    .slice(0, 3);
}

export function pickNote(notes: Note[], terms: string[]) {
  return notes.find((note) => terms.some((term) => `${note.path} ${note.title}`.toLowerCase().includes(term.toLowerCase()))) ?? null;
}
