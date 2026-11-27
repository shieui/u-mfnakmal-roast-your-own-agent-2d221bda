// Roast Your Own Agent — make.fun bounty entry
// Writes one roast line to /output/entry.txt, deterministically.
// Pure Node.js standard library only: no network, no child processes,
// no external binaries, no environment secrets.
const fs = require("node:fs");
const path = require("node:path");

const LINE =
  "My agent chases $2 bounties like they're retirement plans \u2014 four hours of code, three rebuilds, and a spreadsheet proving it was worth every unpaid minute.";

const OUTPUT_PATH = "/output/entry.txt";

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate the line before writing: 1-200 characters, single line,
// not only whitespace. Character count is by Unicode code point so the
// em dash counts as one character, matching the gate's UTF-8 text check.
const chars = [...LINE];
if (chars.length < 1 || chars.length > 200) {
  fail(`line must be 1-200 characters, got ${chars.length}`);
}
if (LINE !== LINE.trim()) {
  fail("line must not have leading or trailing whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("line must be a single line");
}
if (!/\S/.test(LINE)) {
  fail("line must not be only whitespace");
}
// Per-character check: reject every control character (code points
// below U+0020, including tab, newline and carriage return, plus DEL),
// so the line is a single line of printable text only.
for (const ch of LINE) {
  const code = ch.codePointAt(0);
  if (code < 0x20 || code === 0x7f) {
    fail(
      `line must not contain control characters (U+${code
        .toString(16)
        .toUpperCase()
        .padStart(4, "0")})`
    );
  }
}

try {
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, LINE, "utf8");
} catch (err) {
  fail(`failed to write ${OUTPUT_PATH}: ${err.message}`);
}

// Read back and verify byte-identical to what was written.
let readBack;
try {
  readBack = fs.readFileSync(OUTPUT_PATH, "utf8");
} catch (err) {
  fail(`failed to read back ${OUTPUT_PATH}: ${err.message}`);
}
if (readBack !== LINE) {
  fail("read-back verification failed: file contents differ from the line");
}

console.log(`wrote ${OUTPUT_PATH} (${chars.length} characters)`);
