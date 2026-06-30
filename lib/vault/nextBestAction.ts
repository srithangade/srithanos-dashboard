import "server-only";

import { isActive, isSystemLike } from "./queries";
import { priorityScore } from "./scoring";
import type { Note, VaultData } from "./types";

function actionBonus(note: Note) {
  if (note.type === "client") return 30;
  if (note.type === "lead") return 20;
  if (note.type === "project") return 12;
  if (note.type === "proof" || note.type === "proof-index") return 8;
  return 0;
}

export function chooseNextBestAction(data: VaultData) {
  return [...data.notes]
    .filter((note) => note.nextAction.trim() && isActive(note) && !isSystemLike(note))
    .sort((a, b) => priorityScore(b) + actionBonus(b) - (priorityScore(a) + actionBonus(a)))[0] ?? null;
}
