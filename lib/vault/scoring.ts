import "server-only";

import type { Note } from "./types";

const PRIORITY_WEIGHT: Record<string, number> = {
  urgent: 120,
  p0: 100,
  p1: 80,
  high: 70,
  p2: 50,
  medium: 40,
  p3: 20,
  low: 10,
};

export function priorityScore(note: Note) {
  const priority = String(note.priority || "").toLowerCase();
  const numericValue = Number(note.frontmatter.value ?? note.frontmatter.score ?? 0);
  return (PRIORITY_WEIGHT[priority] ?? 0) + (Number.isFinite(numericValue) ? numericValue / 100 : 0);
}

export function sortByPriority(notes: Note[]) {
  return [...notes].sort((a, b) => priorityScore(b) - priorityScore(a));
}
