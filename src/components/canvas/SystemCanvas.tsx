import {
  Background,
  BackgroundVariant,
  type Edge,
  EdgeLabelRenderer,
  getBezierPath,
  ReactFlow,
  type EdgeProps,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { LazyMotion, m } from "framer-motion";
import { useMemo } from "react";

import { useEffectiveReducedMotion } from "@/hooks/useEffectiveReducedMotion";
import type {
  ComponentState,
  RequestEvent,
  SimulationScenario,
} from "@/types/simulation";

import { nodeTypes, type SystemNodeData } from "./SystemNode";

const EVENT_COLOR: Record<RequestEvent["kind"], string> = {
  dns: "bg-state-active text-white",
  tcp: "bg-state-waiting text-white",
  "http-request": "bg-state-active text-white",
  "http-response": "bg-state-success text-white",
  "db-query": "bg-state-recovering text-white",
  "cache-lookup": "bg-state-waiting text-white",
  "queue-message": "bg-state-recovering text-white",
  "file-transfer": "bg-state-active text-white",
};

function EventEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const event = (data as { event?: RequestEvent } | undefined)?.event;
  const isActive = Boolean(event);
  const reducedMotion = useEffectiveReducedMotion();

  return (
    <>
      <path
        id={id}
        d={edgePath}
        fill="none"
        strokeWidth={isActive ? 2.5 : 1.5}
        className={isActive ? "stroke-state-active" : "stroke-border"}
        strokeDasharray={isActive && !reducedMotion ? "6 4" : undefined}
        style={
          isActive && !reducedMotion
            ? { animation: "stacklab-dash 0.6s linear infinite" }
            : undefined
        }
      />
      {event && (
        <EdgeLabelRenderer>
          <m.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "none",
            }}
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shadow ${EVENT_COLOR[event.kind]}`}
          >
            {event.label}
          </m.div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const edgeTypes = { event: EventEdge };

const loadMotionFeatures = () =>
  import("./motionFeatures").then((module) => module.default);

export function SystemCanvas({
  scenario,
  componentStates,
  activeEvents,
  selectedComponentId,
  onSelectComponent,
}: {
  scenario: SimulationScenario;
  componentStates: Record<string, ComponentState>;
  activeEvents: RequestEvent[];
  selectedComponentId: string | null;
  onSelectComponent: (componentId: string) => void;
}) {
  const nodes: Node[] = useMemo(
    () =>
      scenario.components.map((component) => ({
        id: component.id,
        type: "systemNode",
        position: component.position,
        draggable: false,
        selectable: false,
        data: {
          label: component.label,
          kind: component.kind,
          state: componentStates[component.id] ?? "idle",
          broken: componentStates[component.id] === "failed",
          selected: selectedComponentId === component.id,
        } satisfies SystemNodeData,
      })),
    [scenario.components, componentStates, selectedComponentId],
  );

  const edges: Edge[] = useMemo(
    () =>
      scenario.edges.map((edge) => ({
        id: edge.id,
        source: edge.from,
        target: edge.to,
        type: "event",
        data: { event: activeEvents.find((event) => event.edgeId === edge.id) },
      })),
    [scenario.edges, activeEvents],
  );

  return (
    <div
      className="h-full w-full"
      role="application"
      aria-label="System architecture canvas. Use tab to move between components; press enter to inspect one."
    >
      <style>
        {"@keyframes stacklab-dash { to { stroke-dashoffset: -20; } }"}
      </style>
      <LazyMotion features={loadMotionFeatures}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={(_event, node) => onSelectComponent(node.id)}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
          panOnScroll
          zoomOnScroll={false}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            className="opacity-40"
          />
        </ReactFlow>
      </LazyMotion>
    </div>
  );
}
