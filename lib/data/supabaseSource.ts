import "server-only";

import { createSupabaseAuthServerClient, getCurrentSupabaseUser, isSupabaseAuthConfigured } from "@/lib/supabase/authServer";
import { actionQueue, clients, college, leads, noteByPath, outreachItems, projects, proof, systemHealth } from "@/lib/vault/queries";
import type { DashboardDataSource } from "./types";
import type { Note, VaultData } from "@/lib/vault/types";

function setupData(message: string): VaultData {
  return {
    config: {
      displayName: "SrithanOS",
      vaultPath: null,
      vaultName: null,
      isConfigured: false,
      setupMessage: message,
    },
    notes: [],
    parseErrors: [],
    scannedFolders: [],
    skippedFolders: [],
    reviewCount: 0,
    quarantineCount: 0,
  };
}

function rowToNote(row: Record<string, unknown>): Note {
  return {
    id: String(row.id ?? row.file_path ?? ""),
    path: String(row.file_path ?? ""),
    title: String(row.title ?? "Untitled"),
    body: String(row.body ?? ""),
    excerpt: String(row.excerpt ?? ""),
    frontmatter: (row.raw_frontmatter && typeof row.raw_frontmatter === "object" ? row.raw_frontmatter : {}) as Note["frontmatter"],
    rawFrontmatter: JSON.stringify(row.raw_frontmatter ?? {}),
    type: String(row.type ?? ""),
    status: String(row.status ?? ""),
    priority: String(row.priority ?? ""),
    deadline: String(row.deadline ?? ""),
    nextAction: String(row.next_action ?? ""),
    modifiedAt: String(row.updated_date ?? row.synced_at ?? ""),
    links: Array.isArray(row.links) ? row.links.map(String) : [],
  };
}

async function readSupabaseData(): Promise<VaultData> {
  if (!isSupabaseAuthConfigured()) {
    return setupData("Supabase mode is selected, but NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are not configured.");
  }

  try {
    const user = await getCurrentSupabaseUser();
    if (!user.user) return setupData("Login is required before SrithanOS can read cloud notes.");
    const supabase = await createSupabaseAuthServerClient();
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", user.user.id)
      .eq("is_active", true)
      .eq("is_quarantined", false)
      .eq("is_review", false)
      .order("file_path");
    if (error) return setupData(`Supabase read failed: ${error.message}`);
    return {
      config: {
        displayName: "SrithanOS",
        vaultPath: null,
        vaultName: null,
        isConfigured: true,
        setupMessage: "Supabase mode is experimental and private-only until auth and RLS are fully tested.",
      },
      notes: (data ?? []).map(rowToNote),
      parseErrors: [],
      scannedFolders: ["supabase.notes"],
      skippedFolders: [],
      reviewCount: 0,
      quarantineCount: 0,
    };
  } catch (error) {
    return setupData(error instanceof Error ? error.message : "Supabase mode failed to initialize.");
  }
}

async function data() {
  return readSupabaseData();
}

export const supabaseSource: DashboardDataSource = {
  kind: "supabase",
  async getAllNotes() {
    return (await data()).notes;
  },
  getDashboardData: data,
  getTodayData: data,
  async getActions() {
    return actionQueue(await data());
  },
  async getClients() {
    return clients(await data());
  },
  async getLeads() {
    return leads(await data());
  },
  async getMessages() {
    return outreachItems(await data());
  },
  async getProjects() {
    return projects(await data());
  },
  async getCollege() {
    return college(await data());
  },
  async getEvidence() {
    return proof(await data());
  },
  async getSystemHealth() {
    return systemHealth(await data());
  },
  async getNoteByPath(path) {
    return noteByPath(await data(), path);
  },
};
