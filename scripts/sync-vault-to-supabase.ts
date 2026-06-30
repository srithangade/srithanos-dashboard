import fs from "node:fs";
import path from "node:path";
import { createSupabaseServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/server";
import { getApplyUserIdBlockReason, getUnsafeSyncPlanBlockReason, normalizeSupabaseUserId, unsafeSyncPlanPaths } from "@/lib/supabase/syncSafety";
import { clients, leads, projects, proof } from "@/lib/vault/queries";
import { readVault } from "@/lib/vault/readVault";
import type { Note } from "@/lib/vault/types";

type SyncCounts = {
  totalParsed: number;
  notesUpserted: number;
  clientsUpserted: number;
  leadsUpserted: number;
  projectsUpserted: number;
  evidenceUpserted: number;
  skippedQuarantine: number;
  skippedReview: number;
  errors: number;
};

type UpsertClient = {
  from: (table: string) => {
    upsert: (rows: Record<string, unknown>[]) => Promise<{ error: { message: string } | null }>;
  };
};

type SyncReport = {
  apply: boolean;
  generatedAt: string;
  counts: SyncCounts;
  parseErrors: Array<{ path: string; message: string }>;
  unsafePlanPaths: string[];
  safeToApply: boolean;
  applyBlockers: string[];
  envWarnings: string[];
};

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const source = fs.readFileSync(filePath, "utf8");
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...rest] = trimmed.split("=");
    if (!key || process.env[key]) continue;
    process.env[key] = rest.join("=").trim().replace(/^"|"$/g, "");
  }
}

function loadLocalEnv() {
  const cwd = process.cwd();
  loadEnvFile(path.join(cwd, ".env.local"));
  loadEnvFile(path.join(cwd, ".env"));
}

function textField(note: Note, key: string) {
  const value = note.frontmatter[key];
  if (Array.isArray(value)) return value.join(", ");
  return String(value ?? "").trim() || null;
}

function numberField(note: Note, key: string) {
  const value = Number(textField(note, key));
  return Number.isFinite(value) ? value : null;
}

function dateField(note: Note, key: string) {
  const value = textField(note, key);
  return value || null;
}

function noteRow(note: Note, userId: string | null) {
  return {
    id: note.id,
    user_id: userId,
    title: note.title,
    file_path: note.path,
    folder: note.path.split("/").slice(0, -1).join("/"),
    type: note.type,
    status: note.status,
    priority: note.priority,
    next_action: note.nextAction,
    deadline: note.deadline || null,
    next_followup: dateField(note, "next_followup"),
    created_date: dateField(note, "created_date"),
    updated_date: note.modifiedAt ? note.modifiedAt.slice(0, 10) : null,
    tags: Array.isArray(note.frontmatter.tags) ? note.frontmatter.tags.map(String) : [],
    excerpt: note.excerpt,
    body: note.body,
    raw_frontmatter: note.frontmatter,
    links: note.links,
    source: "obsidian",
    is_active: !["_Quarantine", "_Review", "99 Archive"].some((part) => note.path.includes(part)),
    is_quarantined: note.path.startsWith("_Quarantine/"),
    is_review: note.path.startsWith("_Review/"),
    synced_at: new Date().toISOString(),
  };
}

function clientRow(note: Note, userId: string | null) {
  return {
    id: note.id,
    user_id: userId,
    note_id: note.id,
    business: textField(note, "business") ?? note.title.replace(/^Client - /, ""),
    location: textField(note, "location"),
    service: textField(note, "service") ?? textField(note, "package"),
    monthly_value: numberField(note, "monthly_value") ?? numberField(note, "value"),
    one_time_value: numberField(note, "one_time_value"),
    delivery_status: textField(note, "delivery_status"),
    next_action: note.nextAction || null,
    next_followup: dateField(note, "next_followup"),
    confirmed: String(note.frontmatter.confirmed ?? "").toLowerCase() === "true",
    synced_at: new Date().toISOString(),
  };
}

function leadRow(note: Note, userId: string | null) {
  return {
    id: note.id,
    user_id: userId,
    note_id: note.id,
    business: textField(note, "business") ?? note.title.replace(/^Lead - /, ""),
    industry: textField(note, "industry"),
    location: textField(note, "location"),
    website: textField(note, "website"),
    score: numberField(note, "score"),
    outreach_status: textField(note, "outreach_status"),
    reply_status: textField(note, "reply_status"),
    next_action: note.nextAction || null,
    next_followup: dateField(note, "next_followup"),
    confirmed: String(note.frontmatter.confirmed ?? "").toLowerCase() === "true",
    synced_at: new Date().toISOString(),
  };
}

function projectRow(note: Note, userId: string | null) {
  return {
    id: note.id,
    user_id: userId,
    note_id: note.id,
    area: textField(note, "area") ?? textField(note, "project_type"),
    current_phase: textField(note, "current_phase"),
    next_milestone: textField(note, "next_milestone"),
    blocked_reason: textField(note, "blocked_reason"),
    next_action: note.nextAction || null,
    synced_at: new Date().toISOString(),
  };
}

function evidenceRow(note: Note, userId: string | null) {
  return {
    id: note.id,
    user_id: userId,
    note_id: note.id,
    claim: textField(note, "claim") ?? note.title,
    evidence_status: textField(note, "evidence_status") ?? textField(note, "proof_status") ?? note.status,
    source: textField(note, "source"),
    confidence: textField(note, "confidence"),
    next_action: note.nextAction || null,
    confirmed: String(note.frontmatter.confirmed ?? "").toLowerCase() === "true",
    synced_at: new Date().toISOString(),
  };
}

async function upsert(table: string, rows: Record<string, unknown>[], apply: boolean) {
  if (!rows.length || !apply) return;
  const supabase = createSupabaseServiceClient() as unknown as UpsertClient;
  const { error } = await supabase.from(table).upsert(rows);
  if (error) throw error;
}

function writeDryRunReport(report: SyncReport) {
  const reportsDir = path.join(process.cwd(), "reports");
  fs.mkdirSync(reportsDir, { recursive: true });
  const target = path.join(reportsDir, "sync-dry-run-latest.md");
  const lines = [
    "# SrithanOS Sync Dry Run",
    "",
    `Generated: ${report.generatedAt}`,
    `Mode: ${report.apply ? "apply" : "dry-run"}`,
    "",
    "## Counts",
    "",
    `- Notes parsed: ${report.counts.totalParsed}`,
    `- Notes planned: ${report.counts.notesUpserted}`,
    `- Clients planned: ${report.counts.clientsUpserted}`,
    `- Leads planned: ${report.counts.leadsUpserted}`,
    `- Projects planned: ${report.counts.projectsUpserted}`,
    `- Evidence planned: ${report.counts.evidenceUpserted}`,
    `- Review notes skipped: ${report.counts.skippedReview}`,
    `- Quarantine notes skipped: ${report.counts.skippedQuarantine}`,
    `- Parse errors: ${report.counts.errors}`,
    "",
    "## Safety",
    "",
    report.apply ? "- Apply mode was requested." : "- Dry run only. No rows were written.",
    `- Safe to apply: ${report.safeToApply ? "yes" : "no"}`,
    report.unsafePlanPaths.length ? `- Unsafe paths in plan: ${report.unsafePlanPaths.join(", ")}` : "- No _Quarantine or _Review paths are in the sync plan.",
    report.applyBlockers.length ? `- Apply blockers: ${report.applyBlockers.join(" ; ")}` : "- Apply blockers: none detected by the dry-run checks.",
    ...report.envWarnings.map((warning) => `- ${warning}`),
    "",
    "## Parse Errors",
    "",
    report.parseErrors.length ? report.parseErrors.map((error) => `- ${error.path}: ${error.message}`).join("\n") : "No parse errors found.",
    "",
  ];
  fs.writeFileSync(target, lines.join("\n"), "utf8");
  return target;
}

async function main() {
  loadLocalEnv();
  const apply = process.argv.includes("--apply");
  const userId = normalizeSupabaseUserId(process.env.SRITHANOS_SUPABASE_USER_ID);

  if (!process.env.OBSIDIAN_VAULT_PATH) {
    console.log("OBSIDIAN_VAULT_PATH is required. Add it to .env.local before syncing.");
    process.exit(0);
  }

  if (apply && !isSupabaseServiceConfigured()) {
    console.log("Supabase sync is not configured.");
    console.log("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    console.log("Apply exited without writing.");
    process.exit(1);
  }

  const applyBlockReason = getApplyUserIdBlockReason(apply, userId);
  if (applyBlockReason) {
    console.log(applyBlockReason);
    console.log("Create or confirm Srithan's Supabase Auth user, then set the UUID in .env.local.");
    process.exit(1);
  }

  const data = await readVault();
  const realClients = clients(data);
  const realLeads = leads(data);
  const realProjects = projects(data);
  const realEvidence = proof(data);
  const noteRows = data.notes.map((item) => noteRow(item, userId));
  const clientRows = realClients.map((item) => clientRow(item, userId));
  const leadRows = realLeads.map((item) => leadRow(item, userId));
  const projectRows = realProjects.map((item) => projectRow(item, userId));
  const evidenceRows = realEvidence.map((item) => evidenceRow(item, userId));
  const plannedPaths = noteRows.map((row) => String(row.file_path ?? ""));
  const unsafePaths = unsafeSyncPlanPaths(plannedPaths);
  const unsafeBlockReason = getUnsafeSyncPlanBlockReason(apply, plannedPaths);
  if (unsafeBlockReason) {
    console.log(unsafeBlockReason);
    process.exit(1);
  }

  const counts: SyncCounts = {
    totalParsed: data.notes.length,
    notesUpserted: noteRows.length,
    clientsUpserted: clientRows.length,
    leadsUpserted: leadRows.length,
    projectsUpserted: projectRows.length,
    evidenceUpserted: evidenceRows.length,
    skippedQuarantine: data.quarantineCount,
    skippedReview: data.reviewCount,
    errors: data.parseErrors.length,
  };

  console.log(apply ? "Applying Supabase sync." : "Dry run only. Pass --apply to upsert.");
  console.table(counts);
  if (!apply && !isSupabaseServiceConfigured()) {
    console.log("Supabase service env is missing. That is allowed for dry-run, but apply would be blocked.");
  }

  if (data.parseErrors.length) {
    console.log("Parse errors:");
    for (const error of data.parseErrors) console.log(`- ${error.path}: ${error.message}`);
  }

  const applyBlockers = [
    !userId ? "SRITHANOS_SUPABASE_USER_ID is missing" : null,
    !isSupabaseServiceConfigured() ? "Supabase service env is missing" : null,
    unsafePaths.length ? "_Quarantine or _Review paths are in the plan" : null,
    data.parseErrors.length ? "Markdown parse errors exist" : null,
  ].filter((item): item is string => Boolean(item));

  const reportPath = writeDryRunReport({
    apply,
    generatedAt: new Date().toISOString(),
    counts,
    parseErrors: data.parseErrors.map((error) => ({ path: error.path, message: error.message })),
    unsafePlanPaths: unsafePaths,
    safeToApply: applyBlockers.length === 0,
    applyBlockers,
    envWarnings: !isSupabaseServiceConfigured() ? ["Supabase service env is missing. Apply mode would be blocked."] : [],
  });

  await upsert("notes", noteRows, apply);
  await upsert("clients", clientRows, apply);
  await upsert("leads", leadRows, apply);
  await upsert("projects", projectRows, apply);
  await upsert("evidence", evidenceRows, apply);

  console.log(`Sync report written to ${reportPath}`);
  console.log(apply ? "Sync complete." : "Dry run complete. No rows were written.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
