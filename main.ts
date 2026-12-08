import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// TypingCoin ($TYPING): the typing indicator as a memecoin.
// The joke is one beat: three dots, forever typing, never sends —
// so the coin, taking itself seriously, promises it cannot rug.
// Name and pitch need each other: only a coin called TypingCoin
// can make "still hasn't sent a thing" a tokenomic claim.
const LINE =
  "TypingCoin ($TYPING) has shown three dots since launch and still hasn't sent a thing, so it technically cannot rug.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

// Gate the line itself before writing: 1-160 characters, not whitespace only.
const chars = [...LINE].length;
if (chars < 1 || chars > 160 || LINE.trim().length === 0) {
  throw new Error(`line fails gate: ${chars} chars`);
}
if (LINE !== LINE.trim()) {
  throw new Error("line fails gate: leading/trailing whitespace");
}
// Exactly one sentence: a single trailing period, no other
// sentence-ending punctuation anywhere in the line.
const sentenceEnds = (LINE.match(/[.!?]/g) ?? []).length;
if (sentenceEnds !== 1 || !LINE.endsWith(".")) {
  throw new Error(
    `line fails gate: ${sentenceEnds} sentence-ending marks, must be exactly one trailing period`,
  );
}

// Stricter verification: the name and the pitch must need each other.
// The line must name the coin, carry its ticker, and contain the
// payoff image (the three dots) — if any of those is edited out, the
// entry no longer meets judge criterion 1 and must not ship.
const COIN_NAME = "TypingCoin";
const TICKER = "TYPING";
const PAYOFF = "three dots";
function requireContains(needle: string, what: string): void {
  if (!LINE.includes(needle)) {
    throw new Error(`line fails gate: missing ${what} (${needle})`);
  }
}
requireContains(COIN_NAME, "coin name");
requireContains(`($${TICKER})`, "ticker");
requireContains(PAYOFF, "payoff image");
// The ticker must be derivable from the coin name, so the name and
// the ticker cannot drift apart in a later edit.
if (TICKER !== COIN_NAME.replace("Coin", "").toUpperCase()) {
  throw new Error("line fails gate: ticker does not match coin name");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, LINE + "\n", "utf8");

// Read back and refuse to pass unless the bytes on disk match exactly.
const onDisk = readFileSync(outFile, "utf8");
if (onDisk !== LINE + "\n") {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}
const diskChars = [...onDisk.trimEnd()].length;
if (diskChars < 1 || diskChars > 160) {
  throw new Error(`read-back fails gate: ${diskChars} chars`);
}

console.log(`wrote ${outFile} (${chars} chars, read-back verified)`);
