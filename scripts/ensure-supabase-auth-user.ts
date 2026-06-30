import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { summarizeSupabaseEnv, type SupabaseEnvSummary } from "@/lib/supabase/envChecks";
import type { Database } from "@/lib/supabase/types";

type EnvMap = Record<string, string>;

export function loadEnvFile(filePath = path.join(process.cwd(), ".env.local")): EnvMap {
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

function mergedEnv(): EnvMap {
  return { ...loadEnvFile(), ...process.env } as EnvMap;
}

export function validateEnsureUserEnv(env: EnvMap): SupabaseEnvSummary {
  return summarizeSupabaseEnv({
    dataSource: env.SRITHANOS_DATA_SOURCE,
    authEmail: env.SRITHANOS_AUTH_EMAIL,
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    userId: env.SRITHANOS_SUPABASE_USER_ID,
  });
}

function updateEnvValue(key: string, value: string, filePath = path.join(process.cwd(), ".env.local")) {
  const lines = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8").split(/\r?\n/) : [];
  let replaced = false;
  const next = lines.map((line) => {
    if (!line.match(new RegExp(`^\\s*${key}=`))) return line;
    replaced = true;
    return `${key}="${value}"`;
  });
  if (!replaced) next.push(`${key}="${value}"`);
  fs.writeFileSync(filePath, `${next.filter((line, index) => line || index < next.length - 1).join("\n")}\n`, "utf8");
}

async function findUserByEmail(admin: SupabaseClient<Database>, email: string) {
  let page = 1;
  while (page < 20) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw error;
    const user = data.users.find((item) => item.email?.toLowerCase() === email.toLowerCase());
    if (user) return user;
    if (data.users.length < 100) return null;
    page += 1;
  }
  return null;
}

async function main() {
  const env = mergedEnv();
  const summary = validateEnsureUserEnv(env);
  if (!summary.readyForAuthAdmin) {
    console.log("Supabase Auth user automation is blocked by missing or malformed env values.");
    for (const blocker of summary.blockers.filter((item) => !item.includes("Anon key") && !item.includes("user ID"))) {
      console.log(`- ${blocker}`);
    }
    process.exit(1);
  }

  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const email = env.SRITHANOS_AUTH_EMAIL;
  const admin = createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let user = await findUserByEmail(admin, email);
  let created = false;
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user;
    created = true;
  }

  if (!user?.id) throw new Error("Supabase Auth user was not returned by the admin API.");
  updateEnvValue("SRITHANOS_SUPABASE_USER_ID", user.id);
  console.log(created ? "Supabase Auth user created." : "Supabase Auth user already exists.");
  console.log("SRITHANOS_SUPABASE_USER_ID was written to .env.local.");
  console.log("No secrets printed.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : "Supabase Auth user setup failed.");
    process.exit(1);
  });
}
