// Runs the quality checks for AI agents and prints only what they need to act on.
// Usage: pnpm check:ai [lint] [typecheck] [test] [build] (all by default)
import { spawnSync } from "node:child_process";
import { closeSync, mkdirSync, openSync, readFileSync } from "node:fs";
import { stripVTControlCharacters } from "node:util";

const CHECKS = ["lint", "typecheck", "test", "build"];
const LOG_FOLDER = "node_modules/.cache/checks";
const MAX_LINES = 60;
const MAX_CHARACTERS = 4000;

// Only lines known to be noise are removed. Anything new is shown, so an update of a tool can't hide an error.
const NOISE = [
  /^Generating route types/,
  /^✓ Types generated/,
  /^▲ Next\.js/,
  /^✓ Running next\.config/,
  /^- (Cache Components|Partial Prefetching) enabled/,
  /^\s*Creating an optimized production build/,
  /^✓ Compiled successfully/,
  /^\s*(Running|Finished) TypeScript/,
  /^\s*Collecting page data/,
  /^[✓\s]*Generating static pages/,
  /^\s*Finalizing page optimization/,
  /^\s+at .*node_modules/,
  // Vitest: the banner, passed files, totals and separators.
  /^\s*RUN {2}v/,
  /^\s*Coverage enabled with/,
  /^\s*✓ .*\(\d+ tests?\)/,
  /^\s*(Test Files|Tests|Start at|Duration) {2}/,
  /^⎯+(\[\d+\/\d+\]⎯+)?$/,
  /^=+( Coverage summary =+)?$/,
  /^(Statements|Branches|Functions|Lines) +: /,
];

function removeNoise(output) {
  return stripVTControlCharacters(output)
    .replaceAll(`${process.cwd()}/`, "")
    .split(/\r?\n/)
    .filter((line) => !NOISE.some((pattern) => pattern.test(line)))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Keeps the start, because the first error usually explains the ones after it.
function shorten(text, logFile) {
  let kept = text.split("\n").slice(0, MAX_LINES).join("\n");
  if (kept.length > MAX_CHARACTERS) {
    const lastLineEnd = kept.lastIndexOf("\n", MAX_CHARACTERS);
    kept = kept.slice(0, lastLineEnd > 0 ? lastLineEnd : MAX_CHARACTERS);
  }
  if (kept === text) return text;
  const hiddenLines = text.slice(kept.length).trimStart().split("\n").length;
  return `${kept}\n[${hiddenLines} more lines in ${logFile}]`;
}

// The final count of tests, such as "1 failed | 4 passed (5)". It goes on the last line, so it is never cut off.
function countTests(log) {
  const total = stripVTControlCharacters(log).match(/^\s*Tests {2}(.+)$/m);
  return total ? `: ${total[1].trim()}` : "";
}

function runCheck(check) {
  const logFile = `${LOG_FOLDER}/${check}.log`;
  const log = openSync(logFile, "w");
  const { status, error } = spawnSync("pnpm", ["--silent", check], {
    stdio: ["ignore", log, log],
    env: { ...process.env, NO_COLOR: "1" },
  });
  closeSync(log);

  const passed = status === 0;
  const logText = readFileSync(logFile, "utf8");
  const output = removeNoise(logText);
  if (!passed) {
    console.log(`${check}: FAILED\n${shorten(output || String(error ?? "(no output)"), logFile)}\n`);
  } else if (check === "lint" && output) {
    console.log(`lint: passed with warnings\n${shorten(output, logFile)}\n`);
  }
  return { passed, summary: (passed ? "ok" : "FAILED") + (check === "test" ? countTests(logText) : "") };
}

const requested = process.argv.slice(2);
const unknown = requested.filter((name) => !CHECKS.includes(name));
if (unknown.length > 0) {
  console.error(`Unknown check: ${unknown.join(", ")}. Use ${CHECKS.join(", ")}.`);
  process.exit(1);
}

mkdirSync(LOG_FOLDER, { recursive: true });
const results = {};
for (const check of CHECKS.filter((name) => requested.length === 0 || requested.includes(name))) {
  // The build would only repeat the same type errors.
  const skip = check === "build" && results.typecheck?.passed === false;
  results[check] = skip ? { passed: false, summary: "skipped (typecheck failed)" } : runCheck(check);
}
console.log(
  Object.entries(results)
    .map(([check, result]) => `${check} ${result.summary}`)
    .join(", "),
);
process.exitCode = Object.values(results).every((result) => result.passed) ? 0 : 1;
