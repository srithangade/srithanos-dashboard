import type { Note, VaultData } from "@/lib/vault/types";
import type { systemHealth } from "@/lib/vault/queries";

export type DataSource = "local-vault" | "supabase";

export type SystemHealth = ReturnType<typeof systemHealth>;

export type DashboardDataSource = {
  kind: DataSource;
  getAllNotes: () => Promise<Note[]>;
  getDashboardData: () => Promise<VaultData>;
  getTodayData: () => Promise<VaultData>;
  getActions: () => Promise<Note[]>;
  getClients: () => Promise<Note[]>;
  getLeads: () => Promise<Note[]>;
  getMessages: () => Promise<Note[]>;
  getProjects: () => Promise<Note[]>;
  getCollege: () => Promise<Note[]>;
  getEvidence: () => Promise<Note[]>;
  getSystemHealth: () => Promise<SystemHealth>;
  getNoteByPath: (notePath: string) => Promise<Note | null>;
};

export type FutureCloudTables = {
  notes: unknown;
  tasks: unknown;
  clients: unknown;
  leads: unknown;
  projects: unknown;
  evidence: unknown;
  messages: unknown;
  agent_runs: unknown;
  action_approvals: unknown;
  audit_logs: unknown;
};
