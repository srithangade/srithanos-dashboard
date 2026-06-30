import "server-only";

export function toObsidianUri(vaultName: string | null, relativePath: string) {
  if (!vaultName) return null;
  const encode = (value: string) => encodeURIComponent(value).replace(/'/g, "%27");
  return `obsidian://open?vault=${encode(vaultName)}&file=${encode(relativePath)}`;
}
