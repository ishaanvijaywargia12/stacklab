import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EstimationWorkbench } from "./EstimationWorkbench";

describe("EstimationWorkbench", () => {
  it("renders derived numbers from the default assumptions", () => {
    render(<EstimationWorkbench />);
    expect(screen.getByText("Your assumptions")).toBeInTheDocument();
    expect(screen.getAllByText(/QPS|req\/s|\/s/i).length).toBeGreaterThan(0);
  });

  it("recomputes when an assumption changes", () => {
    const { container } = render(<EstimationWorkbench />);
    const before = container.textContent;
    const input = screen.getAllByRole("spinbutton")[0];
    fireEvent.change(input, { target: { value: "9000000" } });
    expect(container.textContent).not.toBe(before);
  });

  it("lets a learner commit a prediction and then tells them how close it was", () => {
    render(<EstimationWorkbench />);
    // Bucket buttons are the only buttons before a prediction is made.
    const buckets = screen.getAllByRole("button");
    expect(buckets.length).toBeGreaterThan(1);
    fireEvent.click(buckets[0]);
    expect(
      screen.getByText(/right order of magnitude|off by more than one bucket/),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("clears a committed prediction when an assumption changes", () => {
    render(<EstimationWorkbench />);
    fireEvent.click(screen.getAllByRole("button")[0]);
    fireEvent.change(screen.getAllByRole("spinbutton")[0], {
      target: { value: "123456" },
    });
    expect(screen.getAllByRole("button").length).toBeGreaterThan(1);
  });
});
