import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { summarizeSupabaseEnv } from "@/lib/supabase/envChecks";
import type { Database } from "@/lib/supabase/types";

type EnvMap = Record<string, string>;
type TableClient = {
  from: (table: string) => {
    insert: (row: Record<string, unknown>) => { select: (columns: string) => { single: () => Promise<{ data: unknown; error: Error | null }> } };
    select: (columns: string) => { eq: (column: string, value: string) => Promise<{ data: unknown[]; error: Error | null }> };
    update: (row: Record<string, unknown>) => { eq: (column: string, value: string) => { select: (columns: string) => Promise<{ data: unknown[]; error: Error | null }> } };
    delete: () => { eq: (column: string, value: string) => Promise<{ data?: unknown[] | null; error: Error | null }>; in: (column: string, values: string[]) => Promise<{ data?: unknown[] | null; error: Error | null }> };
  };
};

function loadEnvFile(filePath = path.join(process.cwd(), ".env.local")): EnvMap {
  const env: EnvMap = {};
  if (!fs.existsSync(filePath)) return env;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=]+)=(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    let value = match[2].trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    env[key] = value;
  }
  return env;
}

function envSummary(env: EnvMap) {
  return summarizeSupabaseEnv({
    dataSource: env.SRITHANOS_DATA_SOURCE,
    authEmail: env.SRITHANOS_AUTH_EMAIL,
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    userId: env.SRITHANOS_SUPABASE_USER_ID,
  });
}

function password() {
  return `${crypto.randomBytes(18).toString("base64url")}aA1!`;
}

function noteRow(id: string, userId: string, label: string) {
  return {
    id,
    user_id: userId,
    title: `Temporary RLS ${label}`,
    file_path: `_System/RLS/${id}.md`,
    folder: "_System/RLS",
    type: "rls-test",
    status: "temporary",
    priority: "low",
    next_action: "Delete after RLS test",
    source: "rls-test",
    is_active: false,
    is_quarantined: false,
    is_review: false,
  };
}

async function main() {
  const env = { ...loadEnvFile(), ...process.env } as EnvMap;
  const summary = envSummary(env);
  const reportPath = path.join(process.cwd(), "reports", "rls-behavior-test.md");
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });

  if (!summary.readyForAuthAdmin || !summary.readyForSupabaseLogin) {
    const blockers = summary.blockers.join("; ");
    fs.writeFileSync(reportPath, `# RLS Behavior Test\n\nResult: blocked\n\nReason: ${blockers}\n`, "utf8");
    console.log("RLS behavior test blocked by missing or malformed env values.");
    console.log(`Report written to ${reportPath}`);
    process.exit(1);
  }

  const admin = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const anonA = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const anonB = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const adminDb = admin as unknown as TableClient;
  const dbA = anonA as unknown as TableClient;
  const dbB = anonB as unknown as TableClient;
  const stamp = Date.now();
  const emailA = `rls-test-a+${stamp}@example.test`;
  const emailB = `rls-test-b+${stamp}@example.test`;
  const passwordA = password();
  const passwordB = password();
  const results: string[] = [];
  let userA: string | undefined;
  let userB: string | undefined;
  const noteA = `rls-test-note-a-${stamp}`;
  const noteB = `rls-test-note-b-${stamp}`;

  try {
    const createdA = await admin.auth.admin.createUser({ email: emailA, password: passwordA, email_confirm: true });
    if (createdA.error) throw createdA.error;
    const createdB = await admin.auth.admin.createUser({ email: emailB, password: passwordB, email_confirm: true });
    if (createdB.error) throw createdB.error;
    userA = createdA.data.user.id;
    userB = createdB.data.user.id;
    results.push("temporary users created");

    const signedA = await anonA.auth.signInWithPassword({ email: emailA, password: passwordA });
    if (signedA.error) throw signedA.error;
    const signedB = await anonB.auth.signInWithPassword({ email: emailB, password: passwordB });
    if (signedB.error) throw signedB.error;
    results.push("temporary users signed in");

    const insertA = await dbA.from("notes").insert(noteRow(noteA, userA, "A")).select("id").single();
    if (insertA.error) throw insertA.error;
    const insertB = await dbB.from("notes").insert(noteRow(noteB, userB, "B")).select("id").single();
    if (insertB.error) throw insertB.error;
    results.push("own-row inserts allowed");

    const ownA = await dbA.from("notes").select("id").eq("id", noteA);
    const crossA = await dbA.from("notes").select("id").eq("id", noteB);
    const ownB = await dbB.from("notes").select("id").eq("id", noteB);
    const crossB = await dbB.from("notes").select("id").eq("id", noteA);
    if (ownA.error || ownB.error || crossA.error || crossB.error) throw ownA.error ?? ownB.error ?? crossA.error ?? crossB.error;
    if (ownA.data.length !== 1 || ownB.data.length !== 1 || crossA.data.length !== 0 || crossB.data.length !== 0) {
      throw new Error("Cross-user read isolation failed.");
    }
    results.push("cross-user reads blocked");

    const updateA = await dbA.from("notes").update({ title: "Should not update" }).eq("id", noteB).select("id");
    const updateB = await dbB.from("notes").update({ title: "Should not update" }).eq("id", noteA).select("id");
    if (updateA.error || updateB.error) throw updateA.error ?? updateB.error;
    if (updateA.data.length !== 0 || updateB.data.length !== 0) throw new Error("Cross-user update isolation failed.");
    results.push("cross-user updates blocked");

    const auditDelete = await dbA.from("audit_logs").delete().eq("id", crypto.randomUUID());
    if (!auditDelete.error) throw new Error("Audit log delete unexpectedly succeeded.");
    results.push("audit log delete blocked");

    fs.writeFileSync(reportPath, `# RLS Behavior Test\n\nResult: passed\n\n${results.map((item) => `- ${item}`).join("\n")}\n\nTemporary rows/users cleaned up with service role where supported.\n`, "utf8");
    console.log("RLS behavior test passed.");
    console.log(`Report written to ${reportPath}`);
  } finally {
    await adminDb.from("notes").delete().in("id", [noteA, noteB]);
    if (userA) await admin.auth.admin.deleteUser(userA);
    if (userB) await admin.auth.admin.deleteUser(userB);
    await anonA.auth.signOut();
    await anonB.auth.signOut();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "RLS behavior test failed.");
    process.exit(1);
  });
}
