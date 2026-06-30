import "server-only";

import type { Note } from "./types";

export function parseDateSafe(value: unknown): Date | null {
  if (!value || typeof value !== "string") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function daysUntil(value: unknown) {
  const date = parseDateSafe(value);
  if (!date) return null;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - start.getTime()) / 86_400_000);
}

export function isOverdue(note: Note) {
  const days = daysUntil(note.deadline);
  return days !== null && days < 0 && !["done", "complete", "completed", "archived"].includes(note.status);
}

export function isDueSoon(note: Note, windowDays = 14) {
  const days = daysUntil(note.deadline);
  return days !== null && days >= 0 && days <= windowDays && !["done", "complete", "completed", "archived"].includes(note.status);
}

export function sortByDeadline(notes: Note[]) {
  return [...notes].sort((a, b) => {
    const da = parseDateSafe(a.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const db = parseDateSafe(b.deadline)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return da - db;
  });
}
