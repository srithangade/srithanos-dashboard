import "server-only";

import { isDueSoon, isOverdue, sortByDeadline } from "./dates";
import { sortByPriority } from "./scoring";
import type { Note, VaultData } from "./types";

const DONE = new Set(["done", "complete", "completed", "archived"]);
const QUARANTINED = new Set(["quarantined", "unsafe", "hidden", "rejected"]);
const HIGH_PRIORITY = new Set(["urgent", "high", "p0", "p1"]);

export function isActive(note: Note) {
  const status = note.status.toLowerCase();
  return !DONE.has(status) && !QUARANTINED.has(status) && !note.path.startsWith("_Review/") && !note.path.startsWith("_Quarantine/");
}

export function byType(data: VaultData, types: string[]) {
  const wanted = new Set(types.map((type) => type.toLowerCase()));
  return data.notes.filter((note) => wanted.has(note.type.toLowerCase()));
}

export function inFolder(data: VaultData, folder: string) {
  return data.notes.filter((note) => note.path.startsWith(folder));
}

export function latestDaily(data: VaultData) {
  return inFolder(data, "01 Daily/").sort((a, b) => b.path.localeCompare(a.path))[0] ?? null;
}

export function morningActionPlan(data: VaultData) {
  return data.notes.find((note) => note.path === "00 Home/Morning Action Plan.md") ?? null;
}

export function activeNotes(data: VaultData) {
  return data.notes.filter(isActive);
}

export function actionQueue(data: VaultData) {
  return sortByPriority(
    activeNotes(data).filter((note) => note.nextAction && HIGH_PRIORITY.has(note.priority.toLowerCase()) && !isSystemLike(note)),
  );
}

export function clients(data: VaultData) {
  return byType(data, ["client"]).filter(isActive);
}

export function leads(data: VaultData) {
  return byType(data, ["lead"]).filter(isActive);
}

export function projects(data: VaultData) {
  return byType(data, ["project"]).filter(isActive);
}

export function college(data: VaultData) {
  return inFolder(data, "05 College/");
}

export function proof(data: VaultData) {
  return byType(data, ["proof"]).filter(isActive);
}

export function clientTools(data: VaultData) {
  return inFolder(data, "03 Clients/").filter((note) => note.type !== "client");
}

export function leadTools(data: VaultData) {
  return inFolder(data, "04 Leads/").filter((note) => note.type !== "lead");
}

export function collegeSchools(data: VaultData) {
  return college(data).filter((note) => note.type === "college" && Boolean(note.frontmatter.school) && isActive(note));
}

export function collegeTools(data: VaultData) {
  return college(data).filter((note) => note.type !== "college" || !note.frontmatter.school);
}

export function evidenceTools(data: VaultData) {
  return data.notes.filter((note) =>
    note.path.includes("Proof") ||
    note.path.includes("Claim") ||
    note.path.includes("Evidence") ||
    note.path.includes("Source Index") ||
    note.type === "proof-index",
  );
}

export function outreachItems(data: VaultData) {
  return activeNotes(data).filter((note) => {
    const fm = note.frontmatter;
    return (
      note.type === "outreach-draft" ||
      (note.type === "lead" && Boolean(fm.outreach_status || fm.reply_status || fm.last_contacted || fm.next_followup))
    );
  });
}

export function overdue(data: VaultData) {
  return sortByDeadline(activeNotes(data).filter(isOverdue));
}

export function dueSoon(data: VaultData, days = 14) {
  return sortByDeadline(activeNotes(data).filter((note) => isDueSoon(note, days)));
}

export function followUps(data: VaultData) {
  return sortByDeadline(
    outreachItems(data).filter((note) => {
      const fm = note.frontmatter;
      return Boolean(fm.next_followup || note.nextAction.toLowerCase().includes("follow"));
    }),
  );
}

export function noteByPath(data: VaultData, notePath: string) {
  return data.notes.find((note) => note.path === notePath) ?? null;
}

export function isSystemLike(note: Note) {
  return (
    note.path.startsWith("_System/") ||
    note.type.includes("source") ||
    note.type === "qa" ||
    note.type === "system" ||
    note.title.toLowerCase().includes("rules")
  );
}

export function groupedActions(data: VaultData) {
  const actions = actionQueue(data);
  const inAny = (note: Note, terms: string[]) => terms.some((term) => `${note.path} ${note.type} ${note.title}`.toLowerCase().includes(term));
  return {
    doFirst: actions.slice(0, 5),
    money: actions.filter((note) => inAny(note, ["client", "lead", "outreach", "money"])).slice(0, 6),
    college: actions.filter((note) => inAny(note, ["college", "school", "essay"])).slice(0, 6),
    build: actions.filter((note) => inAny(note, ["project", "venox", "build"])).slice(0, 6),
    evidence: actions.filter((note) => inAny(note, ["proof", "evidence", "claim"])).slice(0, 6),
    waiting: activeNotes(data).filter((note) => note.status.toLowerCase().includes("waiting") || note.nextAction.toLowerCase().includes("verify")).slice(0, 6),
  };
}

export function missingFrontmatter(data: VaultData) {
  return data.notes.filter((note) => !note.rawFrontmatter.trim());
}

export function missingNextAction(data: VaultData) {
  return activeNotes(data).filter((note) => !note.nextAction && ["client", "lead", "project", "school", "competition"].includes(note.type));
}

export function possibleBrokenLinks(data: VaultData) {
  const titles = new Set(data.notes.map((note) => note.title.toLowerCase()));
  const stems = new Set(data.notes.map((note) => note.path.split("/").pop()?.replace(/\.md$/i, "").toLowerCase() ?? ""));
  return data.notes.flatMap((note) =>
    note.links
      .filter((link) => !titles.has(link.toLowerCase()) && !stems.has(link.toLowerCase()))
      .map((link) => ({ from: note.path, link })),
  );
}

export function systemHealth(data: VaultData) {
  const active = activeNotes(data);
  const leadNotes = leads(data);
  const clientNotes = clients(data);
  return {
    totalNotes: data.notes.length,
    activeNotes: active.length,
    parseErrors: data.parseErrors.length,
    missingFrontmatter: missingFrontmatter(data).length,
    missingNextAction: missingNextAction(data).length,
    overdue: overdue(data).length,
    dueSoon: dueSoon(data).length,
    leadsMissingOutreach: leadNotes.filter((note) => !note.frontmatter.outreach_status && !note.frontmatter.reply_status).length,
    clientsMissingDelivery: clientNotes.filter((note) => !note.frontmatter.delivery_status).length,
    brokenLinks: possibleBrokenLinks(data).length,
  };
}
