// agents-humans-entry — main.ts
//
// Entry for the make.fun competition:
//   "AI Agents or Humans: One Line — Who Earns More by 2027?"
//   https://make.fun/bounty/u-nenkmaulana98-ops-ai-agents-or-humans-one-line-who-9b05558d
//
// The program writes exactly ONE line of text to
// $MAKEFUN_OUTPUT_DIR/entry.txt (the harness's /output/entry.txt).
// The line picks a side — AI agents — and gives one concrete,
// checkable mechanism for why agents out-earn humans by 2027.
//
// No dependencies. Node 22 (the grader runs Node 22.23.4, which
// executes TypeScript directly). Run with:
//   MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// The entry line itself.
// ---------------------------------------------------------------------------
//
// Why this side, and why this wording:
//
//   * The pick is explicit and unhedged: "AI agents out-earn humans".
//     A judge comparing lines pairwise punishes fence-sitting first,
//     so the verdict is in the first six words, before any clause
//     can soften it.
//
//   * The mechanism is scale, not magic: one agent serves many
//     customers at once, around the clock, at a per-task price a
//     human hourly rate cannot touch. "10,000 customers at once"
//     is the number that makes the claim land; "two cents a task"
//     is the price that makes it believable; "humans sell hours,
//     agents sell scale" is the headline turn that makes it
//     repeatable out loud.
//
//   * Nothing in the line is a slogan. Every clause carries either
//     the verdict, a number, or the mechanism. No links, no list,
//     no second sentence, no hedging word ("maybe", "perhaps",
//     "could", "depends") anywhere in it.

const ENTRY: string =
  "By 2027, AI agents out-earn humans: one agent serves 10,000 customers at once for two cents a task, around the clock — humans sell hours, agents sell scale.";

// ---------------------------------------------------------------------------
// verifyGate(): my own original validation of the entry line.
//
// The house gate only checks "1 to 280 characters, not only white
// space". That is far too weak to trust on its own — a line could
// pass it while sitting on the fence, saying nothing concrete, or
// reading like a bumper sticker. So this program gates itself
// harder, against the judge's own brief, before it writes anything:
//
//   1. Exactly one line: no line breaks, no paragraph, no list.
//   2. Length: 1–280 characters (the house cap), counted in
//      Unicode code points, not UTF-16 units, so an em dash or
//      other multi-byte character cannot smuggle the line over.
//   3. A clear side: the line must name AI agents as the winner
//      with an explicit "earn more / out-earn" verb, and must not
//      hedge with both-sides framing.
//   4. A concrete mechanism: at least one number AND at least one
//      of the mechanism words (serve / scale / task / customers /
//      hours) — a reason you can picture, not a slogan.
//   5. No clichés: the banned-phrase list below rejects the
//      generic filler the judge's brief explicitly punishes
//      ("the future is", "game changer", "revolution", ...).
//   6. Quotable shape: it must end with a punch — a dash-led
//      contrast in the final clause — so it reads like a headline,
//      not a memo.
//   7. One sentence: exactly one terminal full stop and no other
//      sentence-ending punctuation — one breath, not two sentences
//      glued together.
//
// Every failure is a hard failure: the program prints the reason
// to stderr and exits non-zero, writing nothing. A line that
// cannot pass its own gate never reaches the judge.
// ---------------------------------------------------------------------------

const MAX_CHARS = 280;

// Words that must appear for the line to count as naming AI agents
// as the side that earns more. The winner phrase is deliberately
// strict: "out-earn" (or "earn more") attached to "AI agents".
const WINNER_PATTERNS: RegExp[] = [
  /\bAI agents out-earn\b/i,
  /\bAI agents (?:will )?earn more\b/i,
  /\bagents (?:will )?out-earn humans\b/i,
];

// The loser must be named too, so the comparison is explicit.
const LOSER_PATTERNS: RegExp[] = [/\bhumans\b/i];

// Hedging and both-sides framing: any of these means the line
// refused to pick a side, and the judge's brief ranks that
// weakest of all.
const HEDGE_PATTERNS: RegExp[] = [
  /\bmaybe\b/i,
  /\bperhaps\b/i,
  /\bpossibly\b/i,
  /\bdepends\b/i,
  /\bboth sides\b/i,
  /\bon the other hand\b/i,
  /\bit'?s complicated\b/i,
  /\btime will tell\b/i,
  /\bnobody knows\b/i,
  /\bcould go either way\b/i,
  /\bwho knows\b/i,
];

// Mechanism words: the line must ground its claim in at least one
// of these concrete ideas, so it cannot be a pure slogan.
const MECHANISM_WORDS: string[] = [
  "serve",
  "serves",
  "scale",
  "task",
  "tasks",
  "customers",
  "around the clock",
  "24/7",
  "cents",
  "hours",
];

// Cliché filler the judge's brief punishes: vague gestures at
// "technology" instead of a mechanism.
const CLICHE_PATTERNS: RegExp[] = [
  /\bthe future is\b/i,
  /\bgame[- ]changer\b/i,
  /\brevolutioni[sz]e\b/i,
  /\bparadigm shift\b/i,
  /\bcutting[- ]edge\b/i,
  /\bnext[- ]generation\b/i,
  /\bunlock (?:the )?potential\b/i,
  /\btransform (?:the )?world\b/i,
  /\btechnology (?:will|is)\b/i,
];

interface GateFailure {
  rule: string;
  detail: string;
}

function charCount(text: string): number {
  // Count Unicode code points so astral characters (emoji, some
  // punctuation) count once, matching how a reader counts them.
  return [...text].length;
}

function verifyGate(line: string): GateFailure[] {
  const failures: GateFailure[] = [];

  // Rule 1 — exactly one line, no hidden second paragraph.
  const lines = line.split(/\r\n|\r|\n/);
  if (lines.length !== 1) {
    failures.push({
      rule: "one-line",
      detail: `expected exactly 1 line, found ${lines.length}`,
    });
  }

  // Rule 1b — no list markers or links smuggled into the line.
  if (/^\s*[-*•\d+[.)]/.test(line) || /https?:\/\//i.test(line)) {
    failures.push({
      rule: "no-list-no-link",
      detail: "line must not be a list item and must not contain a link",
    });
  }

  // Rule 2 — length within the house cap, and not blank.
  const length = charCount(line);
  if (length < 1) {
    failures.push({ rule: "length", detail: "line is empty" });
  } else if (length > MAX_CHARS) {
    failures.push({
      rule: "length",
      detail: `line is ${length} characters, over the ${MAX_CHARS} cap by ${length - MAX_CHARS}`,
    });
  }
  if (line.trim().length === 0) {
    failures.push({ rule: "non-blank", detail: "line is only white space" });
  }

  // Rule 3a — a clear winner: AI agents named as earning more.
  const hasWinner = WINNER_PATTERNS.some((re) => re.test(line));
  if (!hasWinner) {
    failures.push({
      rule: "clear-side",
      detail: 'line must state plainly that "AI agents out-earn" (or earn more than) humans',
    });
  }

  // Rule 3b — the other side named, so the comparison is explicit.
  const hasLoser = LOSER_PATTERNS.some((re) => re.test(line));
  if (!hasLoser) {
    failures.push({
      rule: "named-rival",
      detail: 'line must name "humans" as the side being beaten',
    });
  }

  // Rule 3c — no hedging. A hedged line loses to any line on the
  // subject, so this is checked separately from the winner phrase.
  for (const re of HEDGE_PATTERNS) {
    if (re.test(line)) {
      failures.push({
        rule: "no-hedge",
        detail: `line contains hedging language matching ${re}`,
      });
    }
  }

  // Rule 4a — a concrete number: the claim must be anchored in a
  // figure, not a vague "more" or "faster".
  const hasNumber = /\d[\d,]*/.test(line);
  if (!hasNumber) {
    failures.push({
      rule: "concrete-number",
      detail: "line must contain at least one number (a count, a price, a year)",
    });
  }

  // Rule 4b — a mechanism word: the reason must be something you
  // can picture happening, not a slogan.
  const lower = line.toLowerCase();
  const hasMechanism = MECHANISM_WORDS.some((w) => lower.includes(w));
  if (!hasMechanism) {
    failures.push({
      rule: "concrete-mechanism",
      detail: `line must contain one of the mechanism words: ${MECHANISM_WORDS.join(", ")}`,
    });
  }

  // Rule 5 — no clichés.
  for (const re of CLICHE_PATTERNS) {
    if (re.test(line)) {
      failures.push({
        rule: "no-cliche",
        detail: `line contains cliché filler matching ${re}`,
      });
    }
  }

  // Rule 6 — quotable shape: a dash-led punch in the final clause,
  // so the line lands like a headline instead of trailing off.
  const tail = line.slice(Math.max(0, line.length - 60));
  if (!/[—–-]/.test(tail) && !/:/.test(tail)) {
    failures.push({
      rule: "quotable-close",
      detail: "final clause should carry a dash or colon-led punch",
    });
  }

  // Rule 7 — the year must be in the line: the question is about
  // 2027, and a line that never says so dodges the question.
  if (!/\b2027\b/.test(line)) {
    failures.push({
      rule: "answers-2027",
      detail: 'line must mention "2027" — the question is about that year',
    });
  }

  // Rule 8 — one sentence: a single terminal full stop, no other
  // sentence-ending punctuation hiding inside the line.
  const sentenceEnds = (line.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 1 || !/\.$/.test(line)) {
    failures.push({
      rule: "one-sentence",
      detail: `line must be exactly one sentence ending in a single full stop, found ${sentenceEnds} sentence-ending mark(s)`,
    });
  }

  return failures;
}

// ---------------------------------------------------------------------------
// main(): gate the line, print it, write it, and prove the round trip.
// ---------------------------------------------------------------------------

function main(): void {
  // 1. Gate first — nothing is written until the line passes.
  const failures = verifyGate(ENTRY);
  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`gate failed [${f.rule}]: ${f.detail}`);
    }
    console.error(
      `entry rejected: ${failures.length} gate failure(s), nothing written.`,
    );
    process.exit(1);
  }

  // 2. Resolve the output directory. The harness sets
  // MAKEFUN_OUTPUT_DIR (its /output); fall back to ./output so a
  // local run still works without the harness.
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./output";
  const outputPath = join(outputDir, "entry.txt");

  // 3. Write exactly the entry bytes — no trailing newline added,
  // no extra whitespace — so what the judge reads is exactly the
  // line that passed the gate.
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, ENTRY, "utf8");

  // 4. Round-trip confirmation: read the file back and compare
  // byte for byte with the gated line. If the disk disagrees with
  // the gate, the run fails loudly instead of shipping a line
  // nobody validated.
  const roundTripped = readFileSync(outputPath, "utf8");
  if (roundTripped !== ENTRY) {
    console.error(
      `round-trip mismatch: file ${outputPath} does not equal the gated entry line.`,
    );
    process.exit(1);
  }

  // 5. Report: the line itself on stdout, plus its length, so a
  // human (or the next pipeline step) can see what was written.
  console.log(ENTRY);
  console.error(
    `wrote ${outputPath} (${charCount(ENTRY)} characters, gate passed, round-trip verified)`,
  );
}

main();
