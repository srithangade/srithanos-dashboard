import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { getVaultConfig } from "./config";
import { toObsidianUri } from "./obsidianLinks";
import { parseMarkdown } from "./parseMarkdown";
import { decodeNotePathParts, resolveSafeNotePath } from "./pathSafety";
import type { Note, ParseErrorRecord, SafeNoteResult, VaultData } from "./types";

const INCLUDE_ROOTS = [
  "00 Home",
  "01 Daily",
  "02 Projects",
  "03 Clients",
  "04 Leads",
  "05 College",
  "06 Research",
  "07 Competitions",
  "08 School",
  "09 Track",
  "10 People",
  "12 Assets/Proof",
  "_System/QA",
  "_System/Source Index",
];

const EXCLUDE_PARTS = new Set([
  ".obsidian",
  "_Review",
  "_Quarantine",
  "node_modules",
  ".git",
  "Backups",
  "Codex Reports",
  "reports",
  "apps",
  "Examples",
  "99 Archive",
  "Lead Audits",
  "srithanos-dashboard",
  ".next",
  "dist",
  "build",
  "coverage",
]);

function shouldSkip(fullPath: string) {
  return fullPath.split(/[\\/]/).some((part) => EXCLUDE_PARTS.has(part));
}

async function existsDirectory(candidate: string) {
  try {
    return (await fs.stat(candidate)).isDirectory();
  } catch {
    return false;
  }
}

async function walk(root: string, current: string, files: string[], skipped: string[]) {
  const entries = await fs.readdir(current, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (shouldSkip(fullPath)) {
        skipped.push(path.relative(root, fullPath).split(path.sep).join("/"));
        continue;
      }
      await walk(root, fullPath, files, skipped);
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".md") && !shouldSkip(fullPath)) {
      files.push(fullPath);
    }
  }
}

async function countMarkdownFiles(root: string) {
  let count = 0;
  async function walkCount(current: string) {
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walkCount(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        count += 1;
      }
    }
  }
  await walkCount(root);
  return count;
}

export async function readVault(): Promise<VaultData> {
  const config = getVaultConfig();
  const notes: Note[] = [];
  const parseErrors: ParseErrorRecord[] = [];
  const scannedFolders: string[] = [];
  const skippedFolders: string[] = [];
  let reviewCount = 0;
  let quarantineCount = 0;

  if (!config.vaultPath) {
    return { config, notes, parseErrors, scannedFolders, skippedFolders, reviewCount, quarantineCount };
  }

  reviewCount = await countMarkdownFiles(path.join(config.vaultPath, "_Review"));
  quarantineCount = await countMarkdownFiles(path.join(config.vaultPath, "_Quarantine"));

  for (const rootName of INCLUDE_ROOTS) {
    const root = path.join(config.vaultPath, rootName);
    if (!(await existsDirectory(root))) continue;
    scannedFolders.push(rootName);
    const files: string[] = [];
    await walk(config.vaultPath, root, files, skippedFolders);
    for (const filePath of files) {
      const stat = await fs.stat(filePath);
      const source = await fs.readFile(filePath, "utf8");
      const relativePath = path.relative(config.vaultPath, filePath);
      const parsed = parseMarkdown(relativePath, source, stat.mtime.toISOString());
      if (parsed.note) notes.push(parsed.note);
      if (parsed.error) parseErrors.push(parsed.error);
    }
  }

  notes.sort((a, b) => a.path.localeCompare(b.path));
  return { config, notes, parseErrors, scannedFolders, skippedFolders: [...new Set(skippedFolders)].sort(), reviewCount, quarantineCount };
}

export async function readNoteBySafePath(pathParts: string[]): Promise<SafeNoteResult> {
  const config = getVaultConfig();
  if (!config.vaultPath) return { ok: false, status: 503, message: config.setupMessage ?? "Vault path is not configured." };

  let requestedPath: string;
  try {
    requestedPath = decodeNotePathParts(pathParts);
  } catch {
    return { ok: false, status: 400, message: "Malformed note path blocked." };
  }
  const safePath = resolveSafeNotePath(config.vaultPath, requestedPath);
  if (!safePath.ok) return { ok: false, status: 400, message: safePath.reason };

  try {
    const stat = await fs.stat(safePath.absolutePath);
    if (!stat.isFile()) return { ok: false, status: 404, message: "Note not found." };
    const source = await fs.readFile(safePath.absolutePath, "utf8");
    const parsed = parseMarkdown(safePath.relativePath, source, stat.mtime.toISOString());
    if (parsed.error || !parsed.note) return { ok: false, status: 422, message: parsed.error?.message ?? "Unable to parse note." };
    return { ok: true, note: parsed.note, obsidianUri: toObsidianUri(config.vaultName, parsed.note.path) };
  } catch {
    return { ok: false, status: 404, message: "Note not found." };
  }
}
