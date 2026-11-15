import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadAllActiveModules } from "@/content/registry";
import { useProgressStore } from "@/progress/store";

import { InterviewReadinessView } from "./InterviewReadinessView";
import { ReviewWeakAreasView } from "./ReviewWeakAreasView";
import { SessionSummaryView } from "./SessionSummaryView";

beforeAll(async () => {
  await loadAllActiveModules();
});
beforeEach(() => {
  localStorage.clear();
  useProgressStore.getState().resetProgress();
});

function answer(conceptId: string, correct: boolean, level = 1) {
  for (let i = 0; i < level; i += 1) {
    useProgressStore.getState().recordInteractionResult({
      knowledgeCheckId: `k-${conceptId}-${i}`,
      chapterId: "chapter-1",
      kind: "predict",
      correct,
      conceptIds: [conceptId],
    });
  }
}

describe("InterviewReadinessView", () => {
  it("lists every interview concept from every module as Not started at first", () => {
    render(<InterviewReadinessView />);
    expect(
      screen.getByText(/Retrieval-augmented generation/),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Not started").length).toBeGreaterThan(10);
  });

  it("moves concepts between readiness categories as the learner progresses", () => {
    act(() => {
      useProgressStore.getState().encounterConcept("rag");
      answer("capTheorem", false);
      answer("quorum", true, 3);
    });
    render(<InterviewReadinessView />);
    expect(screen.getAllByText("Seen").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Needs review").length).toBeGreaterThan(0);
  });
});

describe("ReviewWeakAreasView", () => {
  it("says nothing is flagged when there are no weak concepts", () => {
    render(<ReviewWeakAreasView onOpenLesson={vi.fn()} />);
    expect(screen.getByText(/Nothing flagged right now/)).toBeInTheDocument();
  });

  it("suggests lessons for weak concepts, including from the Applied AI module, and opens one", async () => {
    act(() => answer("regressionGate", false));
    const onOpenLesson = vi.fn();
    const user = userEvent.setup();
    render(<ReviewWeakAreasView onOpenLesson={onOpenLesson} />);
    expect(screen.getByText("Eval gate")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Review" })[0]);
    expect(onOpenLesson).toHaveBeenCalledTimes(1);
    expect(onOpenLesson.mock.calls[0][0].id).toBe("ai-chapter-3");
  });
});

describe("SessionSummaryView", () => {
  it("copies the Markdown summary to the clipboard and shows confirmation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<SessionSummaryView />);
    await user.click(screen.getByRole("button", { name: /Copy for Notion/ }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText.mock.calls[0][0]).toMatch(/StackLab/i);
    expect(
      await screen.findByRole("button", { name: /Copied/ }),
    ).toBeInTheDocument();
  });

  it("survives a denied clipboard", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
      configurable: true,
    });
    render(<SessionSummaryView />);
    await user.click(screen.getByRole("button", { name: /Copy for Notion/ }));
    expect(
      screen.getByRole("button", { name: /Copy for Notion/ }),
    ).toBeInTheDocument();
  });

  it("downloads a dated .md file", async () => {
    const create = vi.fn(() => "blob:x");
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SessionSummaryView />);
    await user.click(screen.getByRole("button", { name: /Download Markdown/ }));
    expect(create).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith("blob:x");
  });
});
