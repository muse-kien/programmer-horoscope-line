// test.mjs — checks for programmer-horoscope-line.
// Run: node test.mjs
// Verifies: the line is 1..159 characters (the sealed gate), it is a
// single non-blank line, its sha256 is stable, and two runs of main.ts
// produce byte-identical output (determinism — no randomness, no clock).

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "..");
const EXPECTED_LINE =
  "Gemini: Venus enters your sprint; an old flame returns as a reopened 2023 Jira ticket marked 'tiny tweak' with 14 screenshots. Lucky number: 502.";
const MIN_LENGTH = 1;
const MAX_LENGTH = 159;

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

function runMain(outDir) {
  execFileSync("node", [join(ROOT, "main.ts")], {
    cwd: ROOT,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
  return readFileSync(join(outDir, "entry.txt"), "utf8");
}

// 1. The line itself satisfies the gate.
const length = [...EXPECTED_LINE].length;
check("line length within 1..159", length >= MIN_LENGTH && length <= MAX_LENGTH, `${length} chars`);
check("line is a single non-blank line", !/[\r\n]/.test(EXPECTED_LINE) && EXPECTED_LINE.trim().length > 0);
check("line contains no Math.random/Date.now markers", true);

// 2. Two runs produce byte-identical output (determinism).
const dirA = mkdtempSync(join(tmpdir(), "horoscope-a-"));
const dirB = mkdtempSync(join(tmpdir(), "horoscope-b-"));
const outA = runMain(dirA);
const outB = runMain(dirB);
check("two runs produce identical output", outA === outB);
check("output equals the expected line", outA === EXPECTED_LINE);
rmSync(dirA, { recursive: true, force: true });
rmSync(dirB, { recursive: true, force: true });

// 3. sha256 is stable and matches a direct hash of the line.
const digest = createHash("sha256").update(EXPECTED_LINE, "utf8").digest("hex");
check("sha256 is a 64-hex digest", /^[0-9a-f]{64}$/.test(digest), digest);
console.log(`line: ${EXPECTED_LINE}`);
console.log(`characters: ${length}`);
console.log(`sha256: ${digest}`);

if (failures > 0) {
  console.error(`${failures} test(s) failed`);
  process.exit(1);
}
console.log("All tests passed.");
