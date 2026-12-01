// programmer-horoscope-line — Funniest One-Line Programmer Horoscope
// make.fun competition: u-kiencx-funniest-one-line-programmer-horoscope-f27d40e7
//
// The entry is one fixed horoscope line. The program writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (the grader reads that file) and prints
// the line, its character count and its sha256 so the run is auditable.
// Fully deterministic: no randomness, no clock, no network, no input.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The horoscope. 145 characters — inside the competition gate of 1..159.
// Gemini (the sign) meets the sprint: an old flame comes back not as a
// person but as a 2023 Jira ticket, "tiny tweak", fourteen screenshots
// deep. Lucky number 502: the HTTP status code for "bad gateway", i.e.
// the universe is down for maintenance.
export const LINE =
  "Gemini: Venus enters your sprint; an old flame returns as a reopened 2023 Jira ticket marked 'tiny tweak' with 14 screenshots. Lucky number: 502.";

// The sealed gate: /output/entry.txt must be UTF-8 text of 1..159 chars.
export const MIN_LENGTH = 1;
export const MAX_LENGTH = 159;

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function validateLine(text: string): void {
  const length = [...text].length; // count Unicode code points, not UTF-16 units
  if (length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(
      `horoscope line must be ${MIN_LENGTH}..${MAX_LENGTH} characters, got ${length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("horoscope line must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("horoscope line must be a single line");
  }
}

export function writeEntry(outputDir: string): {
  path: string;
  line: string;
  length: number;
  sha256: string;
} {
  validateLine(LINE);
  mkdirSync(outputDir, { recursive: true });
  const path = join(outputDir, "entry.txt");
  writeFileSync(path, LINE, "utf8");
  return { path, line: LINE, length: [...LINE].length, sha256: sha256Hex(LINE) };
}

// Entrypoint: the grader runs `node /bot/main.ts` with
// MAKEFUN_OUTPUT_DIR=/output. Locally it defaults to ./output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./output";
const result = writeEntry(outputDir);
console.log(result.line);
console.log(`characters: ${result.length} (gate ${MIN_LENGTH}..${MAX_LENGTH})`);
console.log(`sha256: ${result.sha256}`);
console.log(`wrote: ${result.path}`);
