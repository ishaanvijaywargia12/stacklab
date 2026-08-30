import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { PredictCheck } from "@/types/content";

import { ChoiceCheck } from "./ChoiceCheck";

const check: PredictCheck = {
  id: "test-choice",
  kind: "predict",
  prompt: "What happens if DNS fails?",
  conceptIds: [],
  options: [
    {
      id: "a",
      label: "Nothing happens",
      correct: false,
      feedback: "Incorrect: the browser reports an error.",
    },
    {
      id: "b",
      label: "The browser shows an error before contacting a server",
      correct: true,
      feedback: "Correct!",
    },
  ],
};

describe("ChoiceCheck", () => {
  it("renders every option as a real, keyboard-focusable button", () => {
    render(
      <ChoiceCheck
        check={check}
        onComplete={vi.fn<
          (result: {
            correct: boolean;
            chosenLabel: string;
            correctLabel: string;
          }) => void
        >()}
      />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
  });

  it("is operable via keyboard (Tab + Enter), not only mouse click", async () => {
    const onComplete =
      vi.fn<
        (result: {
          correct: boolean;
          chosenLabel: string;
          correctLabel: string;
        }) => void
      >();
    const user = userEvent.setup();
    render(<ChoiceCheck check={check} onComplete={onComplete} />);

    const correctButton = screen.getByRole("button", {
      name: /browser shows an error/i,
    });
    correctButton.focus();
    expect(correctButton).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onComplete).toHaveBeenCalledWith({
      correct: true,
      chosenLabel: correctButton.textContent,
      correctLabel: correctButton.textContent,
    });
  });

  it("reports correct: false and shows the wrong-answer feedback when an incorrect option is chosen", async () => {
    const onComplete =
      vi.fn<
        (result: {
          correct: boolean;
          chosenLabel: string;
          correctLabel: string;
        }) => void
      >();
    const user = userEvent.setup();
    render(<ChoiceCheck check={check} onComplete={onComplete} />);

    await user.click(screen.getByRole("button", { name: "Nothing happens" }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({ correct: false }),
    );
    expect(
      screen.getByText(/the browser reports an error/i),
    ).toBeInTheDocument();
  });

  it("disables all options after one is chosen, preventing changing the answer", async () => {
    const user = userEvent.setup();
    render(
      <ChoiceCheck
        check={check}
        onComplete={vi.fn<
          (result: {
            correct: boolean;
            chosenLabel: string;
            correctLabel: string;
          }) => void
        >()}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Nothing happens" }));
    for (const button of screen.getAllByRole("button")) {
      expect(button).toBeDisabled();
    }
  });
});
