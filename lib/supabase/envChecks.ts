export type SupabaseEnvInput = {
  dataSource?: string;
  authEmail?: string;
  url?: string;
  anonKey?: string;
  serviceRoleKey?: string;
  userId?: string;
};

export type SupabaseEnvCheck = {
  present: boolean;
  valid: boolean;
  message: string;
};

export type SupabaseEnvSummary = {
  dataSource: "local-vault" | "supabase";
  authEmail: SupabaseEnvCheck;
  url: SupabaseEnvCheck;
  anonKey: SupabaseEnvCheck;
  serviceRoleKey: SupabaseEnvCheck;
  userId: SupabaseEnvCheck;
  readyForAuthAdmin: boolean;
  readyForSupabaseLogin: boolean;
  readyForSyncApply: boolean;
  blockers: string[];
};

function present(value: string | undefined) {
  return Boolean(value?.trim());
}

function isExpectedSupabaseUrl(value: string | undefined) {
  if (!present(value)) return false;
  try {
    const url = new URL(value as string);
    return url.protocol === "https:" && url.hostname === "tfuwldozmyflrskvtawu.supabase.co" && url.pathname.replace(/\/$/, "") === "";
  } catch {
    return false;
  }
}

function looksLikeJwt(value: string | undefined) {
  if (!present(value)) return false;
  return (value as string).split(".").length === 3;
}

function looksLikeAnonKey(value: string | undefined) {
  if (!present(value)) return false;
  return looksLikeJwt(value) || (value as string).startsWith("sb_publishable_");
}

function looksLikeServiceRoleKey(value: string | undefined) {
  if (!present(value)) return false;
  return looksLikeJwt(value) || (value as string).startsWith("sb_secret_");
}

function check(label: string, value: string | undefined, validate: (value: string | undefined) => boolean): SupabaseEnvCheck {
  const hasValue = present(value);
  const valid = hasValue && validate(value);
  return {
    present: hasValue,
    valid,
    message: valid ? `${label} is configured.` : hasValue ? `${label} is present but malformed.` : `${label} is missing.`,
  };
}

export function summarizeSupabaseEnv(input: SupabaseEnvInput): SupabaseEnvSummary {
  const authEmail = check("Auth email", input.authEmail, (value) => Boolean(value?.includes("@")));
  const url = check("Supabase URL", input.url, isExpectedSupabaseUrl);
  const anonKey = check("Anon key", input.anonKey, looksLikeAnonKey);
  const serviceRoleKey = check("Service role key", input.serviceRoleKey, looksLikeServiceRoleKey);
  const userId = check("Supabase user ID", input.userId, (value) => Boolean(value?.trim()));
  const readyForAuthAdmin = authEmail.valid && url.valid && serviceRoleKey.valid;
  const readyForSupabaseLogin = url.valid && anonKey.valid;
  const readyForSyncApply = readyForAuthAdmin && anonKey.valid && userId.valid;
  const blockers = [
    authEmail.valid ? null : authEmail.message,
    url.valid ? null : url.message,
    anonKey.valid ? null : anonKey.message,
    serviceRoleKey.valid ? null : serviceRoleKey.message,
    userId.valid ? null : userId.message,
  ].filter((item): item is string => Boolean(item));

  return {
    dataSource: input.dataSource === "supabase" ? "supabase" : "local-vault",
    authEmail,
    url,
    anonKey,
    serviceRoleKey,
    userId,
    readyForAuthAdmin,
    readyForSupabaseLogin,
    readyForSyncApply,
    blockers,
  };
}
