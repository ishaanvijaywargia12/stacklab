#!/usr/bin/env node
// Which JS files does a real browser fetch (a) before the app shell shows and
// (b) until the first lesson is interactive? Gzip sizes of the built files.
// Requires `npm run build` first. Uses the locally installed Google Chrome.
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const port = 4199;
const server = spawn(
  "npx",
  ["vite", "preview", "--port", String(port), "--strictPort"],
  { stdio: "ignore" },
);
await new Promise((r) => setTimeout(r, 2500));

const scenarios = [
  { name: "desktop (1280x800)", viewport: { width: 1280, height: 800 } },
  { name: "mobile (390x844)", viewport: { width: 390, height: 844 } },
];
const out = {};
try {
  const browser = await chromium.launch({ channel: "chrome" });
  for (const sc of scenarios) {
    const ctx = await browser.newContext({ viewport: sc.viewport });
    const page = await ctx.newPage();
    const files = new Set();
    page.on("response", (res) => {
      const u = new URL(res.url());
      if (u.pathname.endsWith(".js")) files.add(u.pathname.replace(/^\//, ""));
    });
    await page.goto(`http://localhost:${port}/`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.locator(".react-flow__node").first().waitFor();
    await page.waitForLoadState("networkidle");
    const gz = (f) => gzipSync(readFileSync(`dist/${f}`), { level: 9 }).length;
    const list = [...files].map((f) => ({ file: f, gzip: gz(f) }));
    out[sc.name] = {
      totalGzipBytes: list.reduce((a, x) => a + x.gzip, 0),
      files: list,
    };
    console.log(
      `${sc.name}: ${(out[sc.name].totalGzipBytes / 1000).toFixed(2)} kB gzip JS to first interactive lesson`,
    );
    for (const f of list)
      console.log(`   ${f.file} ${(f.gzip / 1000).toFixed(2)} kB`);
    await ctx.close();
  }
  await browser.close();
} finally {
  server.kill();
}
writeFileSync(
  "docs/metrics-first-lesson-js.json",
  JSON.stringify(out, null, 2) + "\n",
);
