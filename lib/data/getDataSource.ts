import "server-only";

import { localVaultSource } from "./localVaultSource";
import { supabaseSource } from "./supabaseSource";
import type { DashboardDataSource, DataSource } from "./types";

export function getConfiguredDataSourceKind(): DataSource {
  const value = process.env.SRITHANOS_DATA_SOURCE?.trim();
  return value === "supabase" ? "supabase" : "local-vault";
}

export function getDataSource(): DashboardDataSource {
  return getConfiguredDataSourceKind() === "supabase" ? supabaseSource : localVaultSource;
}

export async function getVaultData() {
  return getDataSource().getDashboardData();
}
