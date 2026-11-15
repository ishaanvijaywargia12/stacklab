import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type {
  ClickTargetCheck as ClickTargetCheckType,
  ConnectCheck as ConnectCheckType,
  FreeRecallCheck as FreeRecallCheckType,
  KnowledgeCheck,
  PredictCheck,
} from "@/types/content";
import type { SimulationScenario } from "@/types/simulation";
import { useProgressStore } from "@/progress/store";

import { ClickTargetCheck } from "./ClickTargetCheck";
import { ConnectCheck } from "./ConnectCheck";
import { FreeRecallCheck } from "./FreeRecallCheck";
import { KnowledgeCheckRenderer } from "./KnowledgeCheckRenderer";

const scenario: SimulationScenario = {
  id: "s",
  title: "S",
  components: [
    {
      id: "a",
      kind: "server",
      label: "Alpha",
      position: { x: 0, y: 0 },
      conceptId: "x",
    },
    {
      id: "b",
      kind: "database",
      label: "Beta",
      position: { x: 1, y: 1 },
      conceptId: "x",
    },
  ],
  edges: [],
  parameters: [],
  variants: {},
  defaultVariantKey: "",
};

describe("ClickTargetCheck", () => {
  const check: ClickTargetCheckType = {
    id: "ct",
    kind: "break",
    prompt: "Pick the bottleneck",
    conceptIds: [],
    targetComponentIds: ["b"],
    feedbackCorrect: "Yes, Beta.",
    feedbackIncorrect: "No, look again.",
  };

  it("reports correct when the target is chosen and locks further clicks", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(
      <ClickTargetCheck
        check={check}
        scenario={scenario}
        onComplete={onComplete}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Beta/ }));
    expect(onComplete).toHaveBeenCalledWith(true);
    expect(screen.getByText(/Yes, Beta/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Alpha/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("reports incorrect and reveals feedback for a wrong pick", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(
      <ClickTargetCheck
        check={check}
        scenario={scenario}
        onComplete={onComplete}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Alpha/ }));
    expect(onComplete).toHaveBeenCalledWith(false);
    expect(screen.getByText(/No, look again/)).toBeInTheDocument();
  });
});

describe("ConnectCheck", () => {
  const check: ConnectCheckType = {
    id: "cc",
    kind: "connect",
    prompt: "Match them",
    conceptIds: [],
    left: [
      { id: "l1", label: "Left one" },
      { id: "l2", label: "Left two" },
    ],
    right: [
      { id: "r1", label: "Right one" },
      { id: "r2", label: "Right two" },
    ],
    answer: { l1: "r1", l2: "r2" },
  };

  it("keeps Check disabled until every left item is paired, then grades correct pairs", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<ConnectCheck check={check} onComplete={onComplete} />);
    const submit = screen.getByRole("button", { name: "Check matches" });
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Left one/ }));
    await user.click(screen.getByRole("button", { name: "Right one" }));
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Left two/ }));
    await user.click(screen.getByRole("button", { name: "Right two" }));
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(onComplete).toHaveBeenCalledWith(true);
  });

  it("grades crossed pairs as incorrect", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<ConnectCheck check={check} onComplete={onComplete} />);
    await user.click(screen.getByRole("button", { name: /Left one/ }));
    await user.click(screen.getByRole("button", { name: "Right two" }));
    await user.click(screen.getByRole("button", { name: /Left two/ }));
    await user.click(screen.getByRole("button", { name: "Right one" }));
    await user.click(screen.getByRole("button", { name: "Check matches" }));
    expect(onComplete).toHaveBeenCalledWith(false);
  });

  it("ignores a right-hand click when no left item is selected", async () => {
    const user = userEvent.setup();
    render(<ConnectCheck check={check} onComplete={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Right one" }));
    expect(
      screen.getByRole("button", { name: "Check matches" }),
    ).toBeDisabled();
  });
});

describe("FreeRecallCheck", () => {
  const check: FreeRecallCheckType = {
    id: "fr",
    kind: "explain",
    prompt: "Explain it",
    conceptIds: [],
    guidance: "Think hard",
    modelAnswerPoints: ["Point A", "Point B"],
  };

  it("requires a real attempt before revealing the model answer", async () => {
    const user = userEvent.setup();
    render(<FreeRecallCheck check={check} onComplete={vi.fn()} />);
    const reveal = screen.getByRole("button", {
      name: /Compare with the model answer/,
    });
    expect(reveal).toBeDisabled();
    await user.type(screen.getByLabelText("Your explanation"), "short");
    expect(reveal).toBeDisabled();
    await user.type(
      screen.getByLabelText("Your explanation"),
      " and a longer attempt",
    );
    expect(reveal).toBeEnabled();
  });

  it("records self-assessment either way, once", async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<FreeRecallCheck check={check} onComplete={onComplete} />);
    await user.type(
      screen.getByLabelText("Your explanation"),
      "a sufficiently long explanation",
    );
    await user.click(
      screen.getByRole("button", { name: /Compare with the model answer/ }),
    );
    expect(screen.getByText("Point A")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /I missed some/ }));
    expect(onComplete).toHaveBeenCalledWith(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

describe("KnowledgeCheckRenderer", () => {
  it("routes every check kind to a rendered interaction and records the result", async () => {
    useProgressStore.getState().resetProgress();
    const user = userEvent.setup();
    const predict: PredictCheck = {
      id: "p1",
      kind: "compare",
      prompt: "Which?",
      conceptIds: ["dns"],
      options: [
        { id: "a", label: "Wrong", correct: false, feedback: "no" },
        { id: "b", label: "Right", correct: true, feedback: "yes" },
      ],
    };
    render(<KnowledgeCheckRenderer check={predict} chapterId="chapter-1" />);
    await user.click(screen.getByRole("button", { name: "Right" }));
    expect(
      useProgressStore.getState().conceptProgress.dns.timesAppliedCorrectly,
    ).toBe(1);
  });

  it("renders nothing for a click-target check with no scenario", () => {
    const check: KnowledgeCheck = {
      id: "ct",
      kind: "findBottleneck",
      prompt: "x",
      conceptIds: [],
      targetComponentIds: ["a"],
      feedbackCorrect: "",
      feedbackIncorrect: "",
    };
    const { container } = render(
      <KnowledgeCheckRenderer check={check} chapterId="c" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders each non-choice kind", () => {
    const order: KnowledgeCheck = {
      id: "o",
      kind: "order",
      prompt: "Order me",
      conceptIds: [],
      items: [
        { id: "1", label: "One" },
        { id: "2", label: "Two" },
      ],
    };
    const connect: KnowledgeCheck = {
      id: "c",
      kind: "label",
      prompt: "Label me",
      conceptIds: [],
      left: [{ id: "l", label: "L" }],
      right: [{ id: "r", label: "R" }],
      answer: { l: "r" },
    };
    const explain: KnowledgeCheck = {
      id: "e",
      kind: "explain",
      prompt: "Explain me",
      conceptIds: [],
      guidance: "g",
      modelAnswerPoints: ["p"],
    };
    const click: KnowledgeCheck = {
      id: "k",
      kind: "break",
      prompt: "Click me",
      conceptIds: [],
      targetComponentIds: ["a"],
      feedbackCorrect: "",
      feedbackIncorrect: "",
    };
    for (const check of [order, connect, explain, click]) {
      const { unmount } = render(
        <KnowledgeCheckRenderer
          check={check}
          chapterId="c"
          scenario={scenario}
        />,
      );
      expect(screen.getByText(check.prompt)).toBeInTheDocument();
      unmount();
    }
  });
});
