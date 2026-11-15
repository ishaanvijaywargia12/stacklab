import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Zap,
} from "lucide-react";

import { Button } from "@/components/common/Button";
import type { SimulationStatus } from "@/types/simulation";

export function SimulationControls({
  status,
  onPlay,
  onPause,
  onResume,
  onStepForward,
  onStepBackward,
  onRestart,
  canStepBack,
  canStepForward,
}: {
  status: SimulationStatus;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onRestart: () => void;
  canStepBack: boolean;
  canStepForward: boolean;
}) {
  const isRunning = status === "running";
  const isPaused = status === "paused";

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label="Simulation controls"
    >
      {!isRunning && !isPaused ? (
        <Button
          variant="primary"
          onClick={onPlay}
          icon={<Play size={15} aria-hidden="true" />}
        >
          Start request
        </Button>
      ) : isRunning ? (
        <Button
          variant="secondary"
          onClick={onPause}
          icon={<Pause size={15} aria-hidden="true" />}
        >
          Pause
        </Button>
      ) : (
        <Button
          variant="primary"
          onClick={onResume}
          icon={<Play size={15} aria-hidden="true" />}
        >
          Resume
        </Button>
      )}
      <Button
        variant="ghost"
        onClick={onStepBackward}
        disabled={!canStepBack}
        icon={<ChevronLeft size={15} aria-hidden="true" />}
        aria-label="Back one step"
      >
        Back
      </Button>
      <Button
        variant="ghost"
        onClick={onStepForward}
        disabled={!canStepForward}
        icon={<ChevronRight size={15} aria-hidden="true" />}
        aria-label="Forward one step"
      >
        Forward
      </Button>
      <Button
        variant="ghost"
        onClick={onRestart}
        icon={<RotateCcw size={15} aria-hidden="true" />}
      >
        Restart
      </Button>
      {status === "completed" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-state-success/10 px-2.5 py-1 text-xs font-medium text-state-success">
          <Zap size={12} aria-hidden="true" /> Sequence complete
        </span>
      )}
    </div>
  );
}
