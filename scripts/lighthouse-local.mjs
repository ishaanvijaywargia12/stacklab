#!/usr/bin/env node
// Local Lighthouse run against dist/ (served with gzip by scripts/serve-dist.mjs),
// mobile (default Lighthouse emulation + simulated 4G/4x CPU) and desktop preset.
// These are LOCAL numbers on this machine, not a deployed URL.
// Usage: npm run build && node scripts/lighthouse-local.mjs [runs=3]
import { writeFileSync } from "node:fs";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

import { start } from "./serve-dist.mjs";

const runs = Number(process.argv[2] ?? 3);
const { server, port } = await start();
const url = `http://localhost:${port}/`;
const chrome = await chromeLauncher.launch({
  chromePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  chromeFlags: ["--headless=new", "--no-sandbox"],
});
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const out = {
  note: "Local run against dist/ served with gzip on localhost; not a deployed URL.",
  url,
  runs,
  date: new Date().toISOString(),
};

for (const [name, config] of [
  ["mobile", undefined],
  ["desktop", desktopConfig],
]) {
  const scores = {
    performance: [],
    accessibility: [],
    "best-practices": [],
    seo: [],
  };
  const metrics = { fcp: [], lcp: [], tbt: [], cls: [], si: [] };
  for (let i = 0; i < runs; i += 1) {
    const r = await lighthouse(
      url,
      { port: chrome.port, output: "json", logLevel: "error" },
      config,
    );
    for (const k of Object.keys(scores))
      scores[k].push(Math.round(r.lhr.categories[k].score * 100));
    const a = r.lhr.audits;
    metrics.fcp.push(a["first-contentful-paint"].numericValue);
    metrics.lcp.push(a["largest-contentful-paint"].numericValue);
    metrics.tbt.push(a["total-blocking-time"].numericValue);
    metrics.cls.push(a["cumulative-layout-shift"].numericValue);
    metrics.si.push(a["speed-index"].numericValue);
  }
  out[name] = {
    scoresPerRun: scores,
    medianScores: Object.fromEntries(
      Object.entries(scores).map(([k, v]) => [k, median(v)]),
    ),
    medianMetrics: Object.fromEntries(
      Object.entries(metrics).map(([k, v]) => [
        k,
        Math.round(median(v) * (k === "cls" ? 1000 : 1)) /
          (k === "cls" ? 1000 : 1),
      ]),
    ),
  };
  console.log(
    name,
    JSON.stringify(out[name].medianScores),
    JSON.stringify(out[name].medianMetrics),
  );
}
writeFileSync(
  "docs/metrics-lighthouse-local.json",
  JSON.stringify(out, null, 2) + "\n",
);
await chrome.kill();
server.close();
