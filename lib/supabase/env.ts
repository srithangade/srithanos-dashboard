import "server-only";

import { summarizeSupabaseEnv } from "./envChecks";

export function getSupabaseEnvStatus() {
  const summary = summarizeSupabaseEnv({
    dataSource: process.env.SRITHANOS_DATA_SOURCE,
    authEmail: process.env.SRITHANOS_AUTH_EMAIL,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    userId: process.env.SRITHANOS_SUPABASE_USER_ID,
  });

  return {
    dataSource: summary.dataSource,
    urlPresent: summary.url.present,
    urlValid: summary.url.valid,
    anonKeyPresent: summary.anonKey.present,
    anonKeyValid: summary.anonKey.valid,
    serviceRolePresent: summary.serviceRoleKey.present,
    serviceRoleValid: summary.serviceRoleKey.valid,
    userIdPresent: summary.userId.present,
    userIdValid: summary.userId.valid,
    authEmailPresent: summary.authEmail.present,
    authEmailValid: summary.authEmail.valid,
    authEmail: process.env.SRITHANOS_AUTH_EMAIL?.trim() || "srithan.gade@gmail.com",
    readyForAuthAdmin: summary.readyForAuthAdmin,
    readyForSupabaseLogin: summary.readyForSupabaseLogin,
    readyForSyncApply: summary.readyForSyncApply,
    blockers: summary.blockers,
  };
}

export function isCloudMode() {
  return getSupabaseEnvStatus().dataSource === "supabase";
}
