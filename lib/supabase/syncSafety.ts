export function normalizeSupabaseUserId(value: string | undefined) {
  return value?.trim() || null;
}

export function getApplyUserIdBlockReason(apply: boolean, userId: string | null) {
  if (!apply || userId) return null;
  return "SRITHANOS_SUPABASE_USER_ID is required before applying sync writes.";
}
