import "server-only";

export function getSupabaseEnvStatus() {
  return {
    dataSource: process.env.SRITHANOS_DATA_SOURCE === "supabase" ? "supabase" : "local-vault",
    urlPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
    anonKeyPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()),
    serviceRolePresent: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
    userIdPresent: Boolean(process.env.SRITHANOS_SUPABASE_USER_ID?.trim()),
    authEmailPresent: Boolean(process.env.SRITHANOS_AUTH_EMAIL?.trim()),
    authEmail: process.env.SRITHANOS_AUTH_EMAIL?.trim() || "srithan.gade@gmail.com",
  };
}

export function isCloudMode() {
  return getSupabaseEnvStatus().dataSource === "supabase";
}
