import fs from "node:fs";
import path from "node:path";
import { createSupabaseServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/server";
import { getApplyUserIdBlockReason, normalizeSupabaseUserId } from "@/lib/supabase/syncSafety";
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

async function main() {
  loadLocalEnv();
  const apply = process.argv.includes("--apply");
  const userId = normalizeSupabaseUserId(process.env.SRITHANOS_SUPABASE_USER_ID);

  if (!process.env.OBSIDIAN_VAULT_PATH) {
    console.log("OBSIDIAN_VAULT_PATH is required. Add it to .env.local before syncing.");
    process.exit(0);
  }

  if (!isSupabaseServiceConfigured()) {
    console.log("Supabase sync is not configured.");
    console.log("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.");
    console.log(apply ? "Apply exited without writing." : "Dry run exited without writing.");
    process.exit(0);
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

  const counts: SyncCounts = {
    totalParsed: data.notes.length,
    notesUpserted: data.notes.length,
    clientsUpserted: realClients.length,
    leadsUpserted: realLeads.length,
    projectsUpserted: realProjects.length,
    evidenceUpserted: realEvidence.length,
    skippedQuarantine: data.quarantineCount,
    skippedReview: data.reviewCount,
    errors: data.parseErrors.length,
  };

  console.log(apply ? "Applying Supabase sync." : "Dry run only. Pass --apply to upsert.");
  console.table(counts);

  if (data.parseErrors.length) {
    console.log("Parse errors:");
    for (const error of data.parseErrors) console.log(`- ${error.path}: ${error.message}`);
  }

  await upsert("notes", data.notes.map((item) => noteRow(item, userId)), apply);
  await upsert("clients", realClients.map((item) => clientRow(item, userId)), apply);
  await upsert("leads", realLeads.map((item) => leadRow(item, userId)), apply);
  await upsert("projects", realProjects.map((item) => projectRow(item, userId)), apply);
  await upsert("evidence", realEvidence.map((item) => evidenceRow(item, userId)), apply);

  console.log(apply ? "Sync complete." : "Dry run complete. No rows were written.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
