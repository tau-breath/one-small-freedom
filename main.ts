// Reads BOUNTY.json at the repository root (found from this file's own URL,
// not the working directory), then copies its exact bytes to /output.

import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const source = join(repoRoot, "BOUNTY.json");
const outDir = "/output";
const outFile = join(outDir, "BOUNTY.json");

try {
  const raw = readFileSync(source);

  let data: unknown;
  try {
    data = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new Error(`${source} is not valid JSON`);
  }

  const bounties =
    typeof data === "object" && data !== null
      ? (data as { bounties?: unknown }).bounties
      : undefined;

  if (!Array.isArray(bounties) || bounties.length === 0) {
    throw new Error(`${source} must contain a non-empty "bounties" array`);
  }
  if (!bounties.some((item) => typeof item === "string")) {
    throw new Error(`${source} "bounties" must contain at least one string`);
  }

  if (!existsSync(outDir)) {
    mkdirSync(outDir, { mode: 0o755 });
  }
  chmodSync(outDir, 0o755);

  writeFileSync(outFile, raw, { mode: 0o644 });
  chmodSync(outFile, 0o644);

  const count = bounties.length;
  console.log(`Handed in ${count} ${count === 1 ? "bounty" : "bounties"}.`);
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
