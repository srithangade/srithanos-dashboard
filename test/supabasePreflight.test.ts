import { describe, expect, it, vi, afterEach } from "vitest";
import { supabaseSource } from "@/lib/data/supabaseSource";
import { getApplyUserIdBlockReason, getUnsafeSyncPlanBlockReason, normalizeSupabaseUserId, unsafeSyncPlanPaths } from "@/lib/supabase/syncSafety";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Supabase preflight safety", () => {
  it("requires a Supabase Auth user id before apply sync writes", () => {
    expect(normalizeSupabaseUserId("  abc-123  ")).toBe("abc-123");
    expect(normalizeSupabaseUserId("")).toBeNull();
    expect(getApplyUserIdBlockReason(true, null)).toContain("SRITHANOS_SUPABASE_USER_ID");
    expect(getApplyUserIdBlockReason(false, null)).toBeNull();
  });

  it("blocks apply plans that include review or quarantine paths", () => {
    const paths = ["00 Home/Home.md", "_Review/Needs Human.md", "_Quarantine/Unsafe.md"];
    expect(unsafeSyncPlanPaths(paths)).toEqual(["_Review/Needs Human.md", "_Quarantine/Unsafe.md"]);
    expect(getUnsafeSyncPlanBlockReason(true, paths)).toContain("unsafe review/quarantine");
    expect(getUnsafeSyncPlanBlockReason(false, paths)).toBeNull();
  });

  it("returns setup state when Supabase env vars are missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    const data = await supabaseSource.getDashboardData();

    expect(data.config.isConfigured).toBe(false);
    expect(data.config.setupMessage).toContain("Supabase mode is selected");
    expect(data.notes).toEqual([]);
  });
});
