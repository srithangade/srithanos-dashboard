export function normalizeSupabaseUserId(value: string | undefined) {
  return value?.trim() || null;
}

export function getApplyUserIdBlockReason(apply: boolean, userId: string | null) {
  if (!apply || userId) return null;
  return "SRITHANOS_SUPABASE_USER_ID is required before applying sync writes.";
}

export function unsafeSyncPlanPaths(paths: string[]) {
  return paths.filter((item) => item.startsWith("_Quarantine/") || item.startsWith("_Review/"));
}

export function getUnsafeSyncPlanBlockReason(apply: boolean, paths: string[]) {
  if (!apply) return null;
  const unsafe = unsafeSyncPlanPaths(paths);
  if (!unsafe.length) return null;
  return `Sync apply blocked because the plan includes unsafe review/quarantine paths: ${unsafe.slice(0, 8).join(", ")}`;
}
