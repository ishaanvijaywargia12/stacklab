import type { Page } from "@playwright/test";

export const MODULES = [
  { id: "foundations", button: "Foundations", chapters: 8 },
  { id: "system-design", button: "System Design", chapters: 5 },
  { id: "applied-ai", button: "Applied AI", chapters: 3 },
] as const;

export async function gotoApp(page: Page) {
  await page.goto("/");
  await page.getByRole("heading", { level: 1 }).waitFor();
}

export async function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1280) < 768;
}

export async function openModule(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Learning modules" })
    .getByRole("button", { name })
    .click();
  await page.getByRole("heading", { level: 1 }).waitFor();
}

/** Opens chapter N (1-based) via the roadmap, using the sheet on mobile. */
export async function openChapter(page: Page, n: number) {
  if (await isMobile(page)) {
    await page.getByRole("button", { name: "Open roadmap" }).click();
    const dialog = page.getByRole("dialog", { name: "Roadmap" });
    await dialog
      .getByRole("navigation")
      .getByRole("listitem")
      .nth(n - 1)
      .getByRole("button")
      .click();
  } else {
    await page
      .getByRole("navigation", { name: /roadmap$/ })
      .getByRole("listitem")
      .nth(n - 1)
      .getByRole("button")
      .click();
  }
  await page.getByText(new RegExp(`Chapter ${n} · Lesson`)).waitFor();
}
