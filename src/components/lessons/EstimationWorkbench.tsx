import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";

import { Panel, PanelHeader } from "@/components/common/Panel";
import { cn } from "@/lib/cn";

interface Inputs {
  dau: number;
  writesPerUserPerDay: number;
  readToWriteRatio: number;
  avgPayloadBytes: number;
  peakMultiplier: number;
  retentionDays: number;
}

const DEFAULT_INPUTS: Inputs = {
  dau: 10_000_000,
  writesPerUserPerDay: 1,
  readToWriteRatio: 5,
  avgPayloadBytes: 500,
  peakMultiplier: 3,
  retentionDays: 365,
};

function formatNumber(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return Math.round(value).toLocaleString();
}

function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

function computeDerived(inputs: Inputs) {
  const avgWriteQps = (inputs.dau * inputs.writesPerUserPerDay) / 86_400;
  const peakWriteQps = avgWriteQps * inputs.peakMultiplier;
  const avgReadQps = avgWriteQps * inputs.readToWriteRatio;
  const peakReadQps = avgReadQps * inputs.peakMultiplier;
  const dailyWrites = inputs.dau * inputs.writesPerUserPerDay;
  const dailyStorageGrowthBytes = dailyWrites * inputs.avgPayloadBytes;
  const totalStorageBytes = dailyStorageGrowthBytes * inputs.retentionDays;
  const dailyReads = dailyWrites * inputs.readToWriteRatio;
  const dailyBandwidthBytes =
    (dailyWrites + dailyReads) * inputs.avgPayloadBytes;
  return {
    avgWriteQps,
    peakWriteQps,
    avgReadQps,
    peakReadQps,
    dailyStorageGrowthBytes,
    totalStorageBytes,
    dailyBandwidthBytes,
  };
}

const QPS_BUCKETS = [
  { id: "b1", label: "Under 10 QPS", max: 10 },
  { id: "b2", label: "10 – 100 QPS", max: 100 },
  { id: "b3", label: "100 – 1,000 QPS", max: 1_000 },
  { id: "b4", label: "1,000 – 10,000 QPS", max: 10_000 },
  { id: "b5", label: "Over 10,000 QPS", max: Infinity },
];

function bucketFor(value: number): string {
  return (
    QPS_BUCKETS.find((bucket) => value < bucket.max)?.id ??
    QPS_BUCKETS[QPS_BUCKETS.length - 1].id
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  step = 1,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  step?: number;
  suffix?: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label}
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          value={value}
          min={min}
          step={step}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          className="w-full rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-state-active"
        />
        {suffix && (
          <span className="shrink-0 text-xs text-muted">{suffix}</span>
        )}
      </div>
    </label>
  );
}

export function EstimationWorkbench() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [predictedBucket, setPredictedBucket] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const derived = useMemo(() => computeDerived(inputs), [inputs]);
  const actualBucket = bucketFor(derived.peakWriteQps);

  function update<K extends keyof Inputs>(key: K, value: number) {
    setInputs((current) => ({ ...current, [key]: value }));
    setRevealed(false);
    setPredictedBucket(null);
  }

  return (
    <div className="space-y-4">
      <Panel>
        <PanelHeader
          title="Your assumptions"
          subtitle="Change these and the estimate below updates live"
        />
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
          <NumberField
            label="Daily active users"
            value={inputs.dau}
            step={100_000}
            onChange={(v) => update("dau", v)}
          />
          <NumberField
            label="Writes per user / day"
            value={inputs.writesPerUserPerDay}
            step={1}
            onChange={(v) => update("writesPerUserPerDay", v)}
          />
          <NumberField
            label="Reads per write"
            value={inputs.readToWriteRatio}
            step={1}
            onChange={(v) => update("readToWriteRatio", v)}
          />
          <NumberField
            label="Avg. payload size"
            value={inputs.avgPayloadBytes}
            step={50}
            suffix="bytes"
            onChange={(v) => update("avgPayloadBytes", v)}
          />
          <NumberField
            label="Peak multiplier"
            value={inputs.peakMultiplier}
            step={0.5}
            onChange={(v) => update("peakMultiplier", v)}
          />
          <NumberField
            label="Retention"
            value={inputs.retentionDays}
            step={30}
            suffix="days"
            onChange={(v) => update("retentionDays", v)}
          />
        </div>
      </Panel>

      {!revealed ? (
        <Panel className="p-4">
          <p className="text-sm font-medium text-ink">
            Before calculating: what order of magnitude do you expect peak write
            QPS to be?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {QPS_BUCKETS.map((bucket) => (
              <button
                key={bucket.id}
                type="button"
                onClick={() => {
                  setPredictedBucket(bucket.id);
                  setRevealed(true);
                }}
                className="min-h-[40px] rounded-lg border border-border px-3 text-xs font-medium text-ink hover:bg-canvas"
              >
                {bucket.label}
              </button>
            ))}
          </div>
        </Panel>
      ) : (
        <Panel className="p-4">
          <p
            className={cn(
              "text-sm font-medium",
              predictedBucket === actualBucket
                ? "text-state-success"
                : "text-state-warning",
            )}
          >
            {predictedBucket === actualBucket
              ? "Your estimate landed in the right order of magnitude."
              : `Your guess was off by more than one bucket — the actual peak write QPS falls in "${QPS_BUCKETS.find((b) => b.id === actualBucket)?.label}."`}
          </p>
        </Panel>
      )}

      <Panel>
        <PanelHeader
          title="Educational estimate"
          subtitle="Order-of-magnitude sizing, not a real capacity benchmark"
          action={
            <Calculator size={16} className="text-muted" aria-hidden="true" />
          }
        />
        <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
          <Metric
            label="Avg. write QPS"
            value={formatNumber(derived.avgWriteQps)}
          />
          <Metric
            label="Peak write QPS"
            value={formatNumber(derived.peakWriteQps)}
            emphasize
          />
          <Metric
            label="Avg. read QPS"
            value={formatNumber(derived.avgReadQps)}
          />
          <Metric
            label="Peak read QPS"
            value={formatNumber(derived.peakReadQps)}
          />
          <Metric
            label="Storage growth / day"
            value={formatBytes(derived.dailyStorageGrowthBytes)}
          />
          <Metric
            label={`Storage over ${inputs.retentionDays}d`}
            value={formatBytes(derived.totalStorageBytes)}
          />
          <Metric
            label="Bandwidth / day"
            value={formatBytes(derived.dailyBandwidthBytes)}
          />
        </div>
        <p className="border-t border-border px-4 py-2.5 text-[11px] text-muted">
          These numbers come from your assumptions above using simple
          average-then-multiply math — they are a sanity-check tool for order of
          magnitude, not a precise capacity plan.
        </p>
      </Panel>
    </div>
  );
}

function Metric({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 font-mono text-lg",
          emphasize ? "text-state-active" : "text-ink",
        )}
      >
        {value}
      </p>
    </div>
  );
}
