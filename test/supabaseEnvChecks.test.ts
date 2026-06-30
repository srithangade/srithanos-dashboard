import { describe, expect, it } from "vitest";
import { summarizeSupabaseEnv } from "@/lib/supabase/envChecks";
import { validateEnsureUserEnv } from "@/scripts/ensure-supabase-auth-user";

describe("Supabase env checks", () => {
  it("detects missing values without exposing raw secrets", () => {
    const summary = summarizeSupabaseEnv({
      authEmail: "srithan.gade@gmail.com",
      url: "https://tfuwldozmyflrskvtawu.supabase.co",
      anonKey: "",
      serviceRoleKey: "",
      userId: "",
    });

    expect(summary.url.valid).toBe(true);
    expect(summary.anonKey.valid).toBe(false);
    expect(summary.serviceRoleKey.valid).toBe(false);
    expect(summary.readyForAuthAdmin).toBe(false);
    expect(JSON.stringify(summary)).not.toContain("eyJ");
  });

  it("validates ensure-user prerequisites", () => {
    const summary = validateEnsureUserEnv({
      SRITHANOS_AUTH_EMAIL: "srithan.gade@gmail.com",
      NEXT_PUBLIC_SUPABASE_URL: "https://tfuwldozmyflrskvtawu.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "header.payload.signature",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SRITHANOS_SUPABASE_USER_ID: "",
    });

    expect(summary.readyForAuthAdmin).toBe(true);
    expect(summary.readyForSupabaseLogin).toBe(false);
    expect(summary.readyForSyncApply).toBe(false);
  });
});
