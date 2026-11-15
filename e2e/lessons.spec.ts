import { expect, test } from "@playwright/test";

import { gotoApp, openModule } from "./helpers";

/**
 * One lesson per module, end to end: predict -> run -> break -> knowledge check.
 * Each case names a real prediction, scenario control and check from the content.
 */
const CASES = [
  {
    module: "Foundations",
    chapterHeading: /Chapter 1/,
    predictionOption: /connection is refused almost immediately/,
    checkPrompt: /feels slow, even though your server has spare CPU/,
    correctOption: /Serve content from a location physically closer/,
    expectFeedback: /propagation delay/,
  },
  {
    module: "System Design",
    chapterHeading: /Chapter 1/,
    // Chapter 1 is the estimation workbench (no canvas); use chapter 3's CAP lesson instead.
    chapter: 3,
    predictionOption: /It refuses requests until the partition heals/,
    checkPrompt: /Our system is CP and AP at the same time/,
    correctOption: /only true outside of an actual partition/,
    expectFeedback: /CAP is specifically about partition behavior/,
  },
  {
    module: "Applied AI",
    chapterHeading: /Chapter 1/,
    predictionOption: /Incomplete: it states 30 days but misses the exception/,
    checkPrompt: /The bot cited the refund policy page/,
    correctOption: /the cited chunk may be stale/,
    expectFeedback: /Faithfulness/,
  },
] as const;

for (const c of CASES) {
  test(`${c.module}: predict, run, break, knowledge check`, async ({
    page,
  }) => {
    await gotoApp(page);
    await openModule(page, c.module);
    if ("chapter" in c) {
      const mobile = (page.viewportSize()?.width ?? 1280) < 768;
      if (mobile) {
        await page.getByRole("button", { name: "Open roadmap" }).click();
        await page
          .getByRole("dialog", { name: "Roadmap" })
          .getByRole("listitem")
          .nth(c.chapter - 1)
          .getByRole("button")
          .click();
      } else {
        await page
          .getByRole("navigation", { name: /roadmap$/ })
          .getByRole("listitem")
          .nth(c.chapter - 1)
          .getByRole("button")
          .click();
      }
      await expect(
        page.getByText(new RegExp(`Chapter ${c.chapter} · Lesson`)),
      ).toBeVisible();
    }

    // PREDICT: commit to an answer before running anything.
    const prediction = page.getByRole("button", { name: c.predictionOption });
    await prediction.scrollIntoViewIfNeeded();
    await prediction.click();
    await expect(
      page
        .getByText(/./)
        .filter({ hasText: /Correct|correct|Not quite|exactly|Right/ })
        .first(),
    ).toBeVisible();

    // RUN: start the simulation and step it to the end.
    const start = page.getByRole("button", { name: "Start request" });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await page.getByRole("button", { name: "Pause" }).click();
    const forward = page.getByRole("button", { name: "Forward one step" });
    for (let i = 0; i < 12 && (await forward.isEnabled()); i += 1)
      await forward.click();
    await expect(page.getByText("Sequence complete")).toBeVisible();
    await expect(page.getByText("Request timeline")).toBeVisible();

    // BREAK: break the first component via the overlay; it must read as broken.
    const breakRow = page.getByText("Break a component:").locator("..");
    const firstBreak = breakRow.getByRole("button").first();
    await firstBreak.click();
    await expect(firstBreak).toHaveClass(/state-failed/);
    await firstBreak.click();
    await expect(firstBreak).not.toHaveClass(/state-failed/);

    // KNOWLEDGE CHECK: answer correctly and see specific feedback.
    const card = page
      .locator("div.rounded-xl", { hasText: c.checkPrompt })
      .last();
    await card.scrollIntoViewIfNeeded();
    await card.getByRole("button", { name: c.correctOption }).click();
    await expect(card.getByText(c.expectFeedback)).toBeVisible();

    // Mark complete persists across a reload.
    await page.getByRole("button", { name: "Mark lesson complete" }).click();
    await expect(
      page.getByRole("button", { name: "Lesson complete" }),
    ).toBeDisabled();
    await page.reload();
    await page.getByRole("heading", { level: 1 }).waitFor();
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("stacklab-progress-v1") ?? "{}"),
    );
    expect(stored.state.completedLessonIds.length).toBeGreaterThan(0);
  });
}

test("changing a scenario parameter selects a different authored variant", async ({
  page,
}) => {
  await gotoApp(page);
  await openModule(page, "Applied AI");
  await page
    .getByRole("radio", { name: "Stale (docs edited)" })
    .scrollIntoViewIfNeeded();
  await page.getByRole("radio", { name: "Stale (docs edited)" }).click();
  await page.getByRole("button", { name: "Start request" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Forward one step" }).click();
  await expect(page.getByText(/edited \(14 days became 30\)/)).toBeVisible();
});

test("the inspector explains a component when its pill is clicked", async ({
  page,
}) => {
  await gotoApp(page);
  await openModule(page, "Applied AI");
  const isMobile = (page.viewportSize()?.width ?? 1280) < 768;
  const pill = page.getByRole("button", { name: "Embeddings", exact: true });
  await pill.scrollIntoViewIfNeeded();
  await pill.click();
  if (isMobile) {
    await expect(
      page
        .getByRole("dialog", { name: "Inspector" })
        .getByText("Embeddings")
        .first(),
    ).toBeVisible();
  } else {
    await expect(
      page.getByRole("heading", { name: "Embeddings" }),
    ).toBeVisible();
    await page.getByRole("radio", { name: "Technical" }).click();
    await expect(
      page.getByText(/An embedding is a fixed-length vector/),
    ).toBeVisible();
  }
});
