export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      notes: {
        Row: {
          id: string;
          user_id: string | null;
          title: string | null;
          file_path: string | null;
          folder: string | null;
          type: string | null;
          status: string | null;
          priority: string | null;
          next_action: string | null;
          deadline: string | null;
          next_followup: string | null;
          created_date: string | null;
          updated_date: string | null;
          tags: string[] | null;
          excerpt: string | null;
          body: string | null;
          raw_frontmatter: Json | null;
          links: string[] | null;
          source: string | null;
          is_active: boolean | null;
          is_quarantined: boolean | null;
          is_review: boolean | null;
          synced_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["notes"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["notes"]["Row"]>;
      };
      clients: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      leads: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      projects: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      evidence: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      action_approvals: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      agent_runs: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      audit_logs: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
      profiles: { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> };
    };
  };
};
