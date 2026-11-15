import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { getConcept, loadModuleContent } from "@/content/registry";
import { usePreferencesStore } from "@/hooks/usePreferencesStore";

import { ComponentInspector } from "./ComponentInspector";

beforeAll(async () => {
  await loadModuleContent("applied-ai");
});
beforeEach(() => {
  usePreferencesStore.setState({ explanationLevel: "simple" });
});

describe("ComponentInspector", () => {
  it("shows an empty-state prompt with no concept", () => {
    render(<ComponentInspector concept={null} />);
    expect(screen.getByText(/Click any component/)).toBeInTheDocument();
  });

  it("switches between the Simple and Technical explanation for a concept", async () => {
    const user = userEvent.setup();
    const concept = getConcept("rag")!;
    render(<ComponentInspector concept={concept} />);
    expect(screen.getByText(concept.simple.explanation)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Technical" }));
    expect(screen.getByText(concept.technical.explanation)).toBeInTheDocument();
    expect(
      screen.queryByText(concept.simple.explanation),
    ).not.toBeInTheDocument();
  });

  it("hides the strong interview answer until it is revealed", async () => {
    const user = userEvent.setup();
    const concept = getConcept("regressionGate")!;
    render(<ComponentInspector concept={concept} />);
    const point = concept.interview!.strongAnswerPoints[0];
    expect(screen.queryByText(point)).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: /Reveal what a strong answer covers/,
      }),
    );
    expect(screen.getByText(point)).toBeInTheDocument();
  });

  it("offers a close action for the mobile sheet", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <ComponentInspector concept={getConcept("agent")!} onClose={onClose} />,
    );
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
  });
});
