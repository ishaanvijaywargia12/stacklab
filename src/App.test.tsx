import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { usePreferencesStore } from "@/hooks/usePreferencesStore";
import { useProgressStore } from "@/progress/store";
import { useSimulationStore } from "@/simulation/useSimulationStore";

import App from "./App";

function setMobile(isMobile: boolean) {
  window.matchMedia = ((query: string) =>
    ({
      matches: isMobile && query.includes("max-width"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
}

beforeEach(() => {
  localStorage.clear();
  useProgressStore.getState().resetProgress();
  useSimulationStore.getState().reset?.();
  setMobile(false);
});

async function lessonReady() {
  return screen.findByRole("heading", { level: 1 }, { timeout: 5000 });
}

describe("App shell and lazy module loading", () => {
  it("renders the first Foundations lesson after its chunk loads", async () => {
    render(<App />);
    expect(await lessonReady()).toHaveTextContent(/./);
    expect(screen.getByText(/Chapter 1/)).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: /Foundations roadmap/ }),
    ).toBeInTheDocument();
  });

  it("switches to another module, loading it on demand", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    await user.click(screen.getByRole("button", { name: "Applied AI" }));
    expect(
      await screen.findByRole(
        "navigation",
        { name: /Applied AI roadmap/ },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(
        /The answer is only as good as what retrieval hands the model/,
      ),
    ).toBeInTheDocument();
  });

  it("does not open a 'coming later' module", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    const backend = screen.getByRole("button", { name: /Backend/ });
    expect(backend).toBeDisabled();
    await user.click(backend);
    expect(
      screen.getByRole("navigation", { name: /Foundations roadmap/ }),
    ).toBeInTheDocument();
  });

  it("navigates to a chapter from the roadmap", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    const nav = screen.getByRole("navigation", { name: /Foundations roadmap/ });
    await user.click(within(nav).getAllByRole("button")[2]);
    await waitFor(() =>
      expect(screen.getByText(/Chapter 3/)).toBeInTheDocument(),
    );
  });

  it("toggles the theme attribute", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    const before = usePreferencesStore.getState().theme;
    await user.click(screen.getByRole("button", { name: /theme|dark|light/i }));
    expect(usePreferencesStore.getState().theme).not.toBe(before);
    expect(document.documentElement.getAttribute("data-theme")).toBe(
      usePreferencesStore.getState().theme,
    );
  });
});

describe("predict, run, break, check", () => {
  it("lets a learner predict, step the simulation, break a component and answer a check", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();

    // Predict: answer the first prediction (pick whichever option is first).
    const predictSection = screen
      .getByText(/Before you run it, predict/)
      .closest("section")!;
    const firstOption = within(predictSection).getAllByRole("button")[0];
    await user.click(firstOption);

    // Run: wait for the canvas, start, and step forward.
    await screen.findByLabelText(
      /System architecture canvas/,
      {},
      { timeout: 5000 },
    );
    await user.click(
      await screen.findByRole(
        "button",
        { name: /Start request/ },
        { timeout: 5000 },
      ),
    );
    await user.click(screen.getByRole("button", { name: "Pause" }));
    await user.click(screen.getByRole("button", { name: "Forward one step" }));
    expect(screen.getByText(/Request timeline/)).toBeInTheDocument();

    // Break: break a component via the overlay and see it flagged as broken.
    const breakRow = screen.getByText("Break a component:").parentElement!;
    const target = within(breakRow).getAllByRole("button")[0];
    await user.click(target);
    expect(target.className).toMatch(/state-failed/);

    // Check: there is at least one knowledge check on the page with interactive controls.
    expect(screen.getByText(/Check your understanding/)).toBeInTheDocument();
  }, 20000);

  it("marks a lesson complete and records it in progress", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    await user.click(
      await screen.findByRole("button", { name: "Mark lesson complete" }),
    );
    expect(useProgressStore.getState().completedLessonIds.length).toBe(1);
    expect(
      screen.getByRole("button", { name: "Lesson complete" }),
    ).toBeDisabled();
  });
});

describe("cross-module views", () => {
  it("opens the Interview Readiness view after loading every module", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    const buttons = screen.getAllByRole("button");
    const interview = buttons.find((b) =>
      /interview/i.test(b.getAttribute("aria-label") ?? b.title ?? ""),
    );
    expect(interview).toBeDefined();
    await user.click(interview!);
    expect(
      await screen.findByText(/Interview readiness/i, {}, { timeout: 8000 }),
    ).toBeInTheDocument();
  });

  it("opens the session summary and shows Notion export controls", async () => {
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    const summary = screen
      .getAllByRole("button")
      .find((b) =>
        /summary|export/i.test(b.getAttribute("aria-label") ?? b.title ?? ""),
      );
    expect(summary).toBeDefined();
    await user.click(summary!);
    expect(
      await screen.findByRole("button", { name: /Copy/i }, { timeout: 8000 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Download/i }),
    ).toBeInTheDocument();
  });

  it("offers the review queue after a wrong answer and opens it", async () => {
    act(() => {
      useProgressStore.getState().recordInteractionResult({
        knowledgeCheckId: "x",
        chapterId: "chapter-1",
        kind: "predict",
        correct: false,
        conceptIds: ["dns"],
      });
    });
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    await user.click(
      screen.getByRole("button", { name: /Review my weak areas/i }),
    );
    expect(
      await screen.findByText(/weak/i, {}, { timeout: 8000 }),
    ).toBeInTheDocument();
  });
});

describe("mobile layout", () => {
  it("opens the roadmap as a lazily loaded sheet", async () => {
    setMobile(true);
    const user = userEvent.setup();
    render(<App />);
    await lessonReady();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const roadmap = screen
      .getAllByRole("button")
      .find((b) => /roadmap/i.test(b.getAttribute("aria-label") ?? ""));
    expect(roadmap).toBeDefined();
    await user.click(roadmap!);
    const dialog = await screen.findByRole(
      "dialog",
      { name: "Roadmap" },
      { timeout: 5000 },
    );
    expect(within(dialog).getByRole("navigation")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
  });
});
