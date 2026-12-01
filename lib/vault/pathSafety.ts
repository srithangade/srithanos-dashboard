import path from "node:path";

export type SafePathResult =
  | { ok: true; absolutePath: string; relativePath: string }
  | { ok: false; reason: string };

export function decodeNotePathParts(pathParts: string[]) {
  return pathParts.map((part) => decodeURIComponent(part)).join("/");
}

export function resolveSafeNotePath(vaultRootInput: string, requestedPath: string): SafePathResult {
  if (
    requestedPath.includes("..") ||
    requestedPath.includes("\\") ||
    path.posix.isAbsolute(requestedPath) ||
    path.win32.isAbsolute(requestedPath) ||
    !requestedPath.toLowerCase().endsWith(".md")
  ) {
    return { ok: false, reason: "Unsafe note path blocked." };
  }

  const vaultRoot = path.resolve(vaultRootInput);
  const absolutePath = path.resolve(vaultRoot, requestedPath);
  const relativePath = path.relative(vaultRoot, absolutePath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    return { ok: false, reason: "Requested file is outside the vault." };
  }

  return {
    ok: true,
    absolutePath,
    relativePath: relativePath.split(path.sep).join("/"),
  };
}
