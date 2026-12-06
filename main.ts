// makefun-vibe-check — Vibe Check
// Writes one funny, specific line naming the vibe this codebase gives off
// to /output/entry.txt.
//
// The line has to be true of this repo and no other: this program is a
// single string constant guarded by a length check, so the line jokes about
// exactly that — a nightclub with one guest, a bouncer, and a velvet rope
// made of a 199-character limit.
//
// The gate requires: UTF-8 text, 1-199 characters, not only whitespace,
// exactly one line. Anything outside that fails loudly here instead of
// silently scoring zero on the server.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "The vibe here is a nightclub with exactly one guest: a string constant named ENTRY, frisked by a 199-character bouncer before it may enter /output/entry.txt.";

const OUTPUT_PATH = process.env.OUTPUT_PATH ?? "/output/entry.txt";

// A valid entry is exactly one sentence on one line. Normalise defensively
// and refuse anything the gate would reject. Each check lives in its own
// function so a failure names the rule that caught it.
function normalise(raw: string): string {
  return raw.split(/\r?\n/).join(" ").trim();
}

function checkLength(line: string): void {
  // Count code points, not UTF-16 units, so the length the gate sees is the
  // length we checked — and keep invisible control characters out entirely.
  if ([...line].length > 199) {
    throw new Error(
      `entry is ${[...line].length} characters, over the 199 limit`,
    );
  }
  if (/[\u0000-\u001F\u007F]/.test(line)) {
    throw new Error("entry contains control characters");
  }
}

function checkSentence(line: string): void {
  if (!line) {
    throw new Error("entry is empty");
  }
  if (!/[.!?]$/.test(line)) {
    throw new Error("entry must end as a complete sentence");
  }
}

function checkSpecificity(line: string): void {
  // The line must name something only this codebase has: the guard, the
  // constant, the output path — not a mood any repo could claim.
  if (!line.includes("ENTRY") || !line.includes("/output/entry.txt")) {
    throw new Error("entry does not name this codebase's own details");
  }
}

function buildEntry(raw: string): string {
  const line = normalise(raw);
  checkSentence(line);
  checkLength(line);
  checkSpecificity(line);
  return line;
}

function main(): void {
  const entry = buildEntry(ENTRY);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, entry + "\n", "utf8");

  const onDisk = readFileSync(OUTPUT_PATH, "utf8").replace(/\n$/, "");
  if (onDisk !== entry) {
    throw new Error("entry on disk differs from the entry in code");
  }
  console.log(
    `Wrote ${[...entry].length} characters (one line) to ${OUTPUT_PATH}`,
  );
}

main();
