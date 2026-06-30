import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { createSupabaseAuthServerClient, getCurrentSupabaseUser, isSupabaseAuthConfigured } from "@/lib/supabase/authServer";
import { getSupabaseEnvStatus } from "@/lib/supabase/env";

export type CloudStatusLevel = "ready" | "warning" | "blocked" | "info";

export type CloudStatusItem = {
  label: string;
  level: CloudStatusLevel;
  detail: string;
};

export type CloudStatus = {
  mode: "local-vault" | "supabase";
  noteCount: number | null;
  sessionEmail: string | null;
  syncReport: {
    exists: boolean;
    modifiedAt: string | null;
    path: string;
  };
  items: CloudStatusItem[];
  blockers: string[];
};

function levelForPresent(value: boolean): CloudStatusLevel {
  return value ? "ready" : "blocked";
}

async function getSyncReportStatus() {
  const reportPath = path.join(process.cwd(), "reports", "sync-dry-run-latest.md");
  try {
    const stat = await fs.stat(reportPath);
    return { exists: true, modifiedAt: stat.mtime.toISOString(), path: "reports/sync-dry-run-latest.md" };
  } catch {
    return { exists: false, modifiedAt: null, path: "reports/sync-dry-run-latest.md" };
  }
}

export async function getCloudStatus(): Promise<CloudStatus> {
  const env = getSupabaseEnvStatus();
  const mode: CloudStatus["mode"] = env.dataSource === "supabase" ? "supabase" : "local-vault";
  const syncReport = await getSyncReportStatus();
  const items: CloudStatusItem[] = [
    {
      label: "Data source",
      level: mode === "supabase" ? "warning" : "info",
      detail: mode === "supabase" ? "Supabase mode is selected. Login is required." : "Local vault mode is active. Obsidian remains the source of truth.",
    },
    {
      label: "Supabase URL",
      level: env.urlValid ? "ready" : levelForPresent(env.urlPresent),
      detail: env.urlValid ? "Project URL is configured for the confirmed Supabase project." : env.urlPresent ? "NEXT_PUBLIC_SUPABASE_URL is present but malformed." : "NEXT_PUBLIC_SUPABASE_URL is missing.",
    },
    {
      label: "Publishable key",
      level: env.anonKeyValid ? "ready" : levelForPresent(env.anonKeyPresent),
      detail: env.anonKeyValid ? "Browser-safe Supabase key is present." : env.anonKeyPresent ? "NEXT_PUBLIC_SUPABASE_ANON_KEY is present but malformed." : "NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.",
    },
    {
      label: "Service role key",
      level: env.serviceRoleValid ? "ready" : "warning",
      detail: env.serviceRoleValid ? "Server-only sync key is present. Keep it out of the browser and Git." : env.serviceRolePresent ? "SUPABASE_SERVICE_ROLE_KEY is present but malformed." : "SUPABASE_SERVICE_ROLE_KEY is missing. Sync apply cannot run.",
    },
    {
      label: "Auth user UUID",
      level: env.userIdValid ? "ready" : "warning",
      detail: env.userIdValid ? "SRITHANOS_SUPABASE_USER_ID is set." : "Set SRITHANOS_SUPABASE_USER_ID before any sync apply.",
    },
    {
      label: "Schema expected",
      level: "ready",
      detail: "Phase 1 applied the SrithanOS schema. Structural checks should still be rerun before any data sync.",
    },
    {
      label: "Vault sync applied",
      level: "warning",
      detail: "No vault data has been synced. sync:vault:apply is still blocked until explicit approval.",
    },
    {
      label: "Sync dry run",
      level: syncReport.exists ? "ready" : "warning",
      detail: syncReport.exists ? `Dry-run report exists at ${syncReport.path}. Last modified ${syncReport.modifiedAt}.` : "No dry-run report found yet. Run npm run sync:vault:dry.",
    },
  ];

  let noteCount: number | null = null;
  let sessionEmail: string | null = null;

  if (!isSupabaseAuthConfigured()) {
    items.push({
      label: "Auth session",
      level: "blocked",
      detail: "Supabase Auth cannot start until URL and publishable key are configured.",
    });
  } else {
    const session = await getCurrentSupabaseUser();
    if (!session.user) {
      items.push({
        label: "Auth session",
        level: mode === "supabase" ? "blocked" : "warning",
        detail: session.error ?? "No active Supabase session.",
      });
    } else {
      sessionEmail = session.user.email ?? null;
      items.push({
        label: "Auth session",
        level: "ready",
        detail: `Signed in as ${sessionEmail ?? "the configured Supabase user"}.`,
      });

      try {
        const supabase = await createSupabaseAuthServerClient();
        const { count, error } = await supabase
          .from("notes")
          .select("id", { count: "exact", head: true })
          .eq("user_id", session.user.id);
        if (error) {
          items.push({ label: "Schema read", level: "blocked", detail: error.message });
        } else {
          noteCount = count ?? 0;
          items.push({ label: "Schema read", level: "ready", detail: `Authenticated notes query worked. Cloud notes visible: ${noteCount}.` });
        }
      } catch (error) {
        items.push({
          label: "Schema read",
          level: "blocked",
          detail: error instanceof Error ? error.message : "Could not test the authenticated notes query.",
        });
      }
    }
  }

  const blockers = items.filter((item) => item.level === "blocked").map((item) => `${item.label}: ${item.detail}`);

  return {
    mode,
    noteCount,
    sessionEmail,
    syncReport,
    items,
    blockers,
  };
}
