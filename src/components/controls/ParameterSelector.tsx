import { SegmentedControl } from "@/components/common/SegmentedControl";
import type { ScenarioParameter } from "@/types/simulation";

export function ParameterSelector({
  parameters,
  values,
  onChange,
}: {
  parameters: ScenarioParameter[];
  values: Record<string, string>;
  onChange: (parameterId: string, value: string) => void;
}) {
  if (parameters.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-4">
      {parameters.map((parameter) => (
        <div key={parameter.id} className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted">
            {parameter.label}
          </span>
          <SegmentedControl
            ariaLabel={parameter.label}
            value={values[parameter.id] ?? parameter.defaultValue}
            onChange={(value) => onChange(parameter.id, value)}
            options={parameter.options}
          />
        </div>
      ))}
    </div>
  );
}
