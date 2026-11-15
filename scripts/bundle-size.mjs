#!/usr/bin/env node
// Measures the *initial* JS a browser must download for the first screen:
// every <script src> and <link rel="modulepreload"> referenced by dist/index.html,
// gzipped (zlib level 9). Lazy chunks loaded on demand are reported separately.
//
// Usage: node scripts/bundle-size.mjs [--check] [--json out.json]
//   --check   exit 1 if the initial gzipped JS exceeds the budget in bundle-budget.json
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const dist = "dist";
const html = readFileSync(join(dist, "index.html"), "utf8");
const initial = new Set();
for (const m of html.matchAll(/<script[^>]+src="([^"]+\.js)"/g))
  initial.add(m[1]);
for (const m of html.matchAll(
  /<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g,
))
  initial.add(m[1]);

const gz = (file) => gzipSync(readFileSync(file), { level: 9 }).length;
const rel = (p) => p.replace(/^\//, "");
const initialFiles = [...initial].map((p) => ({
  file: rel(p),
  gzip: gz(join(dist, rel(p))),
  raw: readFileSync(join(dist, rel(p))).length,
}));
const assetDir = join(dist, "assets");
const allJs = readdirSync(assetDir)
  .filter((f) => f.endsWith(".js"))
  .map((f) => `assets/${f}`);
const lazyFiles = allJs
  .filter((f) => !initialFiles.some((i) => i.file === f))
  .map((file) => ({
    file,
    gzip: gz(join(dist, file)),
    raw: readFileSync(join(dist, file)).length,
  }));

const sum = (xs, k) => xs.reduce((a, x) => a + x[k], 0);
const result = {
  initialGzipBytes: sum(initialFiles, "gzip"),
  initialRawBytes: sum(initialFiles, "raw"),
  totalGzipBytes: sum(initialFiles, "gzip") + sum(lazyFiles, "gzip"),
  initialFiles,
  lazyFiles,
};
const kb = (n) => (n / 1000).toFixed(2) + " kB";
console.log(
  `Initial JS: ${kb(result.initialGzipBytes)} gzip (${kb(result.initialRawBytes)} raw) in ${initialFiles.length} file(s)`,
);
for (const f of initialFiles)
  console.log(`  [initial] ${f.file}  ${kb(f.gzip)} gzip`);
for (const f of lazyFiles)
  console.log(`  [lazy]    ${f.file}  ${kb(f.gzip)} gzip`);
console.log(`All JS (initial + lazy): ${kb(result.totalGzipBytes)} gzip`);

const jsonIdx = process.argv.indexOf("--json");
if (jsonIdx > -1)
  writeFileSync(
    process.argv[jsonIdx + 1],
    JSON.stringify(result, null, 2) + "\n",
  );

if (process.argv.includes("--check")) {
  const budget = JSON.parse(readFileSync("bundle-budget.json", "utf8"));
  const limit = budget.initialJsGzipBytes;
  if (result.initialGzipBytes > limit) {
    console.error(
      `FAIL: initial JS ${result.initialGzipBytes} B gzip exceeds budget ${limit} B`,
    );
    process.exit(1);
  }
  console.log(
    `OK: initial JS ${result.initialGzipBytes} B gzip <= budget ${limit} B`,
  );
}
