import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { readVault } from "@/lib/vault/readVault";

describe("readVault", () => {
  it("reads a vault inside an excluded parent and skips excluded folders inside the vault", async () => {
    const temporaryDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "dashboard-vault-"));
    const vault = path.join(temporaryDirectory, "srithanos-dashboard", "demo-vault");
    const projectDirectory = path.join(vault, "02 Projects");
    const excludedDirectory = path.join(projectDirectory, "_Review");
    vi.stubEnv("OBSIDIAN_VAULT_PATH", vault);

    try {
      await Promise.all(
        ["00 Home", "01 Daily", "03 Clients"].map((folder) => fs.mkdir(path.join(vault, folder), { recursive: true })),
      );
      await fs.mkdir(excludedDirectory, { recursive: true });
      await fs.writeFile(path.join(projectDirectory, "Included.md"), "# Included\n");
      await fs.writeFile(path.join(excludedDirectory, "Excluded.md"), "# Excluded\n");

      const data = await readVault();

      expect(data.notes.map((note) => note.title)).toEqual(["Included"]);
      expect(data.skippedFolders).toContain("02 Projects/_Review");
    } finally {
      vi.unstubAllEnvs();
      await fs.rm(temporaryDirectory, { recursive: true, force: true });
    }
  });
});
