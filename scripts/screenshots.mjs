#!/usr/bin/env node
// Captures README screenshots from the built app (npm run build first).
import { chromium } from "@playwright/test";
import { start } from "./serve-dist.mjs";

const { server, port } = await start();
const base = `http://localhost:${port}/`;
const browser = await chromium.launch({ channel: "chrome" });

async function playToEnd(page) {
  await page.getByRole("button", { name: "Start request" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  const forward = page.getByRole("button", { name: "Forward one step" });
  while (await forward.isEnabled()) await forward.click();
}
async function canvasShot(page, path) {
  const panel = page.getByTestId("scenario-panel");
  await panel.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await panel.screenshot({ path });
}

const ctx = await browser.newContext({
  viewport: { width: 1280, height: 900 },
});
const page = await ctx.newPage();
await page.goto(base);
await page.getByRole("heading", { level: 1 }).waitFor();
await page.screenshot({ path: "docs/screenshots/foundations-lesson.png" });

await page
  .getByRole("navigation", { name: "Learning modules" })
  .getByRole("button", { name: "Applied AI" })
  .click();
await page.getByRole("heading", { level: 1 }).waitFor();
await page.getByRole("radio", { name: "Stale (docs edited)" }).click();
await playToEnd(page);
await canvasShot(page, "docs/screenshots/applied-ai-rag-stale-index.png");

const nav = page.getByRole("navigation", { name: /roadmap$/ });
await nav.getByRole("listitem").nth(1).getByRole("button").click();
await page.getByText(/Chapter 2 · Lesson/).waitFor();
await page.getByRole("radio", { name: /Down/ }).click();
await playToEnd(page);
await canvasShot(page, "docs/screenshots/applied-ai-agent-tool-down.png");

await nav.getByRole("listitem").nth(2).getByRole("button").click();
await page.getByText(/Chapter 3 · Lesson/).waitFor();
await page.getByRole("radio", { name: "Regresses quality" }).click();
await page.getByRole("radio", { name: "Bypassed" }).click();
await playToEnd(page);
await canvasShot(page, "docs/screenshots/applied-ai-eval-gate-bypassed.png");
await ctx.close();

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mp = await mobile.newPage();
await mp.goto(base);
await mp.getByRole("heading", { level: 1 }).waitFor();
await mp
  .getByRole("navigation", { name: "Learning modules" })
  .getByRole("button", { name: "Applied AI" })
  .click();
await mp.getByRole("heading", { level: 1 }).waitFor();
await mp.screenshot({ path: "docs/screenshots/mobile-applied-ai.png" });
await browser.close();
server.close();
console.log("screenshots written");
