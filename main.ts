// Fastest Top-10 Most Frequent Lines
// make.fun bounty u-kin-fastest-top-10-most-frequent-lines-b60a8497
//
// Reads the single case file in /input (<id>.in) and writes the answer to
// /output/<id>.out: up to 10 lines "count line", count first, exactly one
// space, then the line verbatim; highest count first, ties broken by the
// line in UTF-8 byte order (a shorter line that is a prefix comes first).
//
// Rules followed (from the kit's competition.yaml / RULES.txt):
// - Lines split on LF (\n) only; a trailing LF starts no extra line; an
//   empty text has no lines; empty lines (zero bytes) are ignored, not counted.
// - Lines compare byte-for-byte: case-sensitive, whitespace significant, no
//   trimming; a CR byte is part of the line ("done" and "done\r" differ).
// - Fewer than 10 distinct non-empty lines: print them all; none: print
//   nothing (empty output file).
//
// Method (speed): read the whole file as a Buffer, walk LF positions with
// Buffer.indexOf (native scan, no per-line splitting of the whole text),
// decode each line once as Latin-1 and count in a Map. Latin-1 is a
// byte-for-byte bijection, so two lines are equal as strings iff they are
// equal as bytes, and JS `<` on Latin-1 strings IS byte order (unlike
// UTF-16 order, which puts an emoji before U+E000-U+FFFF). The answer is
// written back through Latin-1, so the output bytes are the input bytes
// verbatim. Top 10 is kept with a 10-slot insertion array, so the full
// distinct set is never sorted. No clock, no randomness, no network:
// two runs over the same input write identical bytes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const name: string = readdirSync(inputDir)[0];
const id: string = name.endsWith(".in") ? name.slice(0, -3) : name;
const buf: Buffer = readFileSync(`${inputDir}/${name}`);

// Count each non-empty line. `line` is Latin-1: one char per byte.
const counts = new Map<string, number>();
const n: number = buf.length;
let pos = 0;
while (pos < n) {
  const lf: number = buf.indexOf(10, pos);
  const end: number = lf === -1 ? n : lf;
  if (end > pos) {
    const line: string = buf.toString("latin1", pos, end);
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  if (lf === -1) break;
  pos = lf + 1;
}

// Keep the 10 best entries, best first. `top` stays sorted by
// (count desc, line asc in byte order == Latin-1 string order).
const top: Array<[number, string]> = [];
for (const [line, count] of counts) {
  if (top.length < 10) {
    insert(top, count, line);
  } else {
    const worst: [number, string] = top[9];
    if (count > worst[0] || (count === worst[0] && line < worst[1])) {
      top.pop();
      insert(top, count, line);
    }
  }
}

mkdirSync(outputDir, { recursive: true });
if (top.length === 0) {
  writeFileSync(`${outputDir}/${id}.out`, "");
} else {
  let out = "";
  for (let i = 0; i < top.length; i++) {
    out += `${top[i][0]} ${top[i][1]}\n`;
  }
  // Latin-1 round-trips the line bytes exactly.
  writeFileSync(`${outputDir}/${id}.out`, Buffer.from(out, "latin1"));
}

// Insert (count, line) into `top`, keeping it sorted best-first.
function insert(top: Array<[number, string]>, count: number, line: string): void {
  let i = top.length;
  while (
    i > 0 &&
    (top[i - 1][0] < count || (top[i - 1][0] === count && top[i - 1][1] > line))
  ) {
    i--;
  }
  top.splice(i, 0, [count, line]);
}
