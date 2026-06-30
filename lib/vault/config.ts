import "server-only";

import fs from "node:fs";
import path from "node:path";
import type { VaultConfig } from "./types";

const DISPLAY_NAME = "SrithanOS";
const MARKERS = ["00 Home", "01 Daily", "02 Projects", "03 Clients", "04 Leads", "05 College"];

function looksLikeVault(candidate: string) {
  try {
    const stats = fs.statSync(candidate);
    if (!stats.isDirectory()) return false;
    return MARKERS.filter((marker) => fs.existsSync(path.join(candidate, marker))).length >= 4;
  } catch {
    return false;
  }
}

function candidatePaths() {
  const raw = process.env.OBSIDIAN_VAULT_PATH?.trim();
  const cwd = process.cwd();
  const parent = path.dirname(cwd);
  return [
    raw,
    cwd,
    parent,
    path.dirname(parent),
    path.join(parent, "Srithan's vault"),
    path.join(path.dirname(parent), "Srithan's vault"),
  ].filter(Boolean) as string[];
}

export function getVaultConfig(): VaultConfig {
  const envPath = process.env.OBSIDIAN_VAULT_PATH?.trim();
  const envName = process.env.OBSIDIAN_VAULT_NAME?.trim();
  const resolved = candidatePaths()
    .map((candidate) => path.resolve(candidate))
    .find(looksLikeVault);

  if (!resolved) {
    return {
      displayName: DISPLAY_NAME,
      vaultPath: null,
      vaultName: envName || null,
      isConfigured: false,
      setupMessage: envPath
        ? `OBSIDIAN_VAULT_PATH is set, but no usable vault was found at ${envPath}.`
        : "Set OBSIDIAN_VAULT_PATH in .env.local to your local Obsidian vault path.",
    };
  }

  return {
    displayName: DISPLAY_NAME,
    vaultPath: resolved,
    vaultName: envName || null,
    isConfigured: true,
    setupMessage: envName ? null : "Set OBSIDIAN_VAULT_NAME in .env.local to the real Obsidian vault name.",
  };
}
