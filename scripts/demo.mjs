import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const next = require.resolve("next/dist/bin/next");
const vault = fileURLToPath(new URL("../examples/demo-vault/", import.meta.url));

const server = spawn(process.execPath, [next, "dev", "--hostname", "127.0.0.1", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: {
    ...process.env,
    SRITHANOS_DATA_SOURCE: "local-vault",
    OBSIDIAN_VAULT_PATH: vault,
    OBSIDIAN_VAULT_NAME: "demo-vault",
  },
});

server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});

server.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
