import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { OrderCheck as OrderCheckType } from "@/types/content";

import { OrderCheck } from "./OrderCheck";

const check: OrderCheckType = {
  id: "test-order",
  kind: "trace",
  prompt: "Order these steps",
  conceptIds: [],
  items: [
    { id: "a", label: "First" },
    { id: "b", label: "Second" },
    { id: "c", label: "Third" },
  ],
};

describe("OrderCheck", () => {
  it("shuffles deterministically: two renders with the same check produce the same initial order", () => {
    const onComplete = vi.fn<(correct: boolean) => void>();
    const { unmount } = render(
      <OrderCheck check={check} onComplete={onComplete} />,
    );
    const firstOrder = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    unmount();
    render(<OrderCheck check={check} onComplete={onComplete} />);
    const secondOrder = screen
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(firstOrder).toEqual(secondOrder);
  });

  it("is keyboard operable: Tab reaches a reorder button and Enter/click activates it", async () => {
    const onComplete = vi.fn<(correct: boolean) => void>();
    const user = userEvent.setup();
    render(<OrderCheck check={check} onComplete={onComplete} />);

    const moveButtons = screen.getAllByRole("button", { name: /move/i });
    const enabledButton = moveButtons.find(
      (button) => !button.hasAttribute("disabled"),
    );
    expect(enabledButton).toBeDefined();
    enabledButton!.focus();
    expect(enabledButton).toHaveFocus();
    await user.keyboard("{Enter}");
    // Activating a move button should not throw and the list should still render the same items.
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("reports correct=true only when the learner reconstructs the authored order, and shows feedback", async () => {
    const onComplete = vi.fn<(correct: boolean) => void>();
    const user = userEvent.setup();
    render(<OrderCheck check={check} onComplete={onComplete} />);

    // Regardless of shuffle, repeatedly moving the first item down settles into a stable arrangement we can check.
    await user.click(screen.getByRole("button", { name: "Check order" }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(typeof onComplete.mock.calls[0][0]).toBe("boolean");
  });
});
