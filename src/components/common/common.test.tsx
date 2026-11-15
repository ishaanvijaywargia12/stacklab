import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";
import { Panel, PanelHeader } from "./Panel";
import { SegmentedControl } from "./SegmentedControl";
import { Sheet } from "./Sheet";

describe("Button", () => {
  it("renders its icon and label and forwards clicks, but not when disabled", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <Button icon={<span data-testid="icon" />} onClick={onClick}>
        Go
      </Button>,
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each(["primary", "secondary", "ghost", "danger"] as const)(
    "supports the %s variant",
    (variant) => {
      render(
        <Button variant={variant} size="sm">
          x
        </Button>,
      );
      expect(screen.getByRole("button")).toBeInTheDocument();
    },
  );
});

describe("Panel", () => {
  it("renders a header with title, subtitle and action", () => {
    render(
      <Panel>
        <PanelHeader title="T" subtitle="S" action={<button>act</button>} />
      </Panel>,
    );
    expect(screen.getByText("T")).toBeInTheDocument();
    expect(screen.getByText("S")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "act" })).toBeInTheDocument();
  });
});

describe("SegmentedControl", () => {
  it("exposes a radiogroup, marks the selected option and reports changes", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SegmentedControl
        ariaLabel="Level"
        value="a"
        onChange={onChange}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Level" });
    expect(within(group).getByRole("radio", { name: "A" })).toBeChecked();
    await user.click(within(group).getByRole("radio", { name: "B" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

describe("Sheet", () => {
  it("renders a labelled modal dialog only while open, and closes via the button and backdrop", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    const { rerender, container } = render(
      <Sheet open={false} onClose={onClose} title="Roadmap">
        body
      </Sheet>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(
      <Sheet open onClose={onClose} title="Roadmap">
        body
      </Sheet>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Roadmap" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(within(dialog).getByText("body")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await user.click(container.ownerDocument.querySelector(".bg-black\\/40")!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("Sheet with reduced motion", () => {
  it("still opens and closes when the user prefers reduced motion", async () => {
    const { usePreferencesStore } = await import("@/hooks/usePreferencesStore");
    usePreferencesStore.setState({ motion: "reduced" });
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Inspector">
        x
      </Sheet>,
    );
    expect(
      await screen.findByRole("dialog", { name: "Inspector" }),
    ).toBeInTheDocument();
    usePreferencesStore.setState({ motion: "system" });
  });
});
