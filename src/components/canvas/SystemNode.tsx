import { Handle, Position, type NodeProps } from "@xyflow/react";

import { cn } from "@/lib/cn";
import type { ComponentState } from "@/types/simulation";

import { COMPONENT_ICON } from "./componentIcons";

export interface SystemNodeData extends Record<string, unknown> {
  label: string;
  kind: keyof typeof COMPONENT_ICON;
  state: ComponentState;
  broken: boolean;
  selected: boolean;
}

const STATE_RING: Record<ComponentState, string> = {
  idle: "border-border",
  waiting: "border-state-waiting",
  active: "border-state-active",
  success: "border-state-success",
  warning: "border-state-warning",
  failed: "border-state-failed",
  bypassed: "border-state-bypassed border-dashed",
  recovering: "border-state-recovering",
};

const STATE_DOT: Record<ComponentState, string> = {
  idle: "bg-state-idle",
  waiting: "bg-state-waiting",
  active: "bg-state-active",
  success: "bg-state-success",
  warning: "bg-state-warning",
  failed: "bg-state-failed",
  bypassed: "bg-state-bypassed",
  recovering: "bg-state-recovering",
};

export function SystemNode({ data }: NodeProps & { data: SystemNodeData }) {
  const Icon = COMPONENT_ICON[data.kind];
  return (
    <button
      type="button"
      className={cn(
        "group flex w-[136px] flex-col items-center gap-1.5 rounded-xl border-2 bg-surface px-3 py-3 text-center shadow-sm transition-[border-color,transform]",
        STATE_RING[data.state],
        data.state === "active" && "scale-[1.03]",
        data.selected &&
          "ring-2 ring-state-active ring-offset-2 ring-offset-canvas",
      )}
      aria-pressed={data.selected}
      aria-label={`${data.label}, state: ${data.state}${data.broken ? ", broken" : ""}. View details.`}
    >
      <Handle type="target" position={Position.Left} className="!bg-border" />
      <Handle type="source" position={Position.Right} className="!bg-border" />
      <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-canvas text-ink">
        <Icon size={18} aria-hidden="true" />
        <span
          className={cn(
            "absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface",
            STATE_DOT[data.state],
          )}
          aria-hidden="true"
        />
      </span>
      <span className="text-xs font-medium leading-tight text-ink">
        {data.label}
      </span>
      {data.broken && (
        <span className="text-[10px] font-semibold uppercase tracking-wide text-state-failed">
          Broken
        </span>
      )}
    </button>
  );
}

export const nodeTypes = { systemNode: SystemNode };
