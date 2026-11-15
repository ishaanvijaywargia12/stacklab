import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { gotoApp, MODULES, openChapter, openModule } from "./helpers";

// Every chapter page of every module, in both themes. WCAG 2.x A/AA + best practices.
const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

for (const theme of ["light", "dark"] as const) {
  for (const mod of MODULES) {
    for (let chapter = 1; chapter <= mod.chapters; chapter += 1) {
      test(`axe: ${mod.id} chapter ${chapter} (${theme})`, async ({ page }) => {
        await page.addInitScript((t) => {
          localStorage.setItem(
            "stacklab-preferences-v1",
            JSON.stringify({
              state: { theme: t, motion: "system", explanationLevel: "simple" },
              version: 0,
            }),
          );
        }, theme);
        await gotoApp(page);
        await openModule(page, mod.button);
        if (chapter > 1) await openChapter(page, chapter);
        // Let the canvas, if any, render before scanning.
        await page.waitForLoadState("networkidle");
        // Scan the settled page: contrast is meaningless mid fade-in.
        await page.waitForFunction(
          () =>
            document.getAnimations().length === 0 ||
            document
              .getAnimations()
              .every((a) => a.effect?.getTiming().iterations === Infinity),
        );
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        const summary = results.violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes.length} node(s), e.g. ${v.nodes[0]?.target.join(" ")}`,
        );
        expect(summary, summary.join("\n")).toEqual([]);
      });
    }
  }
}

// Non-chapter views and open overlays, light theme.
test("axe: session summary and interview readiness views", async ({ page }) => {
  await gotoApp(page);
  for (const label of [
    "Session summary and Notion export",
    "Interview readiness",
  ]) {
    await page
      .getByRole("button", { name: new RegExp(label, "i") })
      .first()
      .click();
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.waitForTimeout(500);
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const summary = results.violations.map(
      (v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`,
    );
    expect(summary, `${label}\n${summary.join("\n")}`).toEqual([]);
  }
});

test("axe: inspector with a concept open", async ({ page }) => {
  await gotoApp(page);
  await openModule(page, "Applied AI");
  await page.getByRole("button", { name: "Embeddings", exact: true }).click();
  await page.waitForTimeout(600);
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`,
  );
  expect(summary, summary.join("\n")).toEqual([]);
});
