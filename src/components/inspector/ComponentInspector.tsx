import { ExternalLink } from "lucide-react";

import { PanelHeader } from "@/components/common/Panel";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { usePreferencesStore } from "@/hooks/usePreferencesStore";
import type { Concept } from "@/types/content";

import { InterviewQuestion } from "./InterviewQuestion";

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <div className="mt-1 text-sm text-ink">{children}</div>
    </div>
  );
}

export function ComponentInspector({
  concept,
  onClose,
}: {
  concept: Concept | null;
  onClose?: () => void;
}) {
  const explanationLevel = usePreferencesStore(
    (state) => state.explanationLevel,
  );
  const setExplanationLevel = usePreferencesStore(
    (state) => state.setExplanationLevel,
  );

  if (!concept) {
    return (
      <div className="flex h-full flex-col">
        <PanelHeader
          title="Inspector"
          subtitle="Select a component on the canvas"
        />
        <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted">
          Click any component in the system map to see what it does, why it’s
          there, and how it can fail.
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <PanelHeader
        title={concept.name}
        subtitle={concept.category}
        action={
          onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-muted hover:text-ink sm:hidden"
            >
              Close
            </button>
          )
        }
      />
      <div className="space-y-4 p-4">
        <p className="text-sm font-medium text-ink">{concept.oneLiner}</p>

        <SegmentedControl
          ariaLabel="Explanation level"
          value={explanationLevel}
          onChange={setExplanationLevel}
          options={[
            { value: "simple", label: "Simple" },
            { value: "technical", label: "Technical" },
          ]}
        />

        {explanationLevel === "simple" ? (
          <div className="space-y-3">
            <Section label="In plain language">
              {concept.simple.explanation}
            </Section>
            {concept.simple.analogy && (
              <Section label="A useful analogy">
                {concept.simple.analogy}
              </Section>
            )}
            <Section label="Example">{concept.simple.example}</Section>
          </div>
        ) : (
          <div className="space-y-3">
            <Section label="Technical explanation">
              {concept.technical.explanation}
            </Section>
            {concept.technical.dataFlow && (
              <Section label="Data flow">{concept.technical.dataFlow}</Section>
            )}
            {concept.technical.tradeoffs && (
              <Section label="Key trade-offs">
                <ul className="list-inside list-disc space-y-1">
                  {concept.technical.tradeoffs.map((tradeoff) => (
                    <li key={tradeoff}>{tradeoff}</li>
                  ))}
                </ul>
              </Section>
            )}
            {concept.technical.failureBehavior && (
              <Section label="Failure behavior">
                {concept.technical.failureBehavior}
              </Section>
            )}
            {concept.technical.exampleConfig && (
              <Section
                label={`Example (${concept.technical.exampleConfig.language})`}
              >
                <pre className="overflow-x-auto rounded-lg bg-canvas p-2 font-mono text-xs text-ink">
                  {concept.technical.exampleConfig.code}
                </pre>
              </Section>
            )}
          </div>
        )}

        {concept.responsibility && (
          <Section label="Responsibility">{concept.responsibility}</Section>
        )}
        {concept.whyIntroduced && (
          <Section label="Why it was introduced">
            {concept.whyIntroduced}
          </Section>
        )}
        {(concept.input || concept.output) && (
          <div className="grid grid-cols-2 gap-3">
            {concept.input && <Section label="Input">{concept.input}</Section>}
            {concept.output && (
              <Section label="Output">{concept.output}</Section>
            )}
          </div>
        )}
        {concept.whereItRuns && (
          <Section label="Where it runs">{concept.whereItRuns}</Section>
        )}

        {concept.toolExamples && concept.toolExamples.length > 0 && (
          <Section label="A realistic example tool">
            {concept.toolExamples.map((tool) => (
              <div
                key={tool.name}
                className="mb-2 rounded-lg border border-border bg-canvas p-2.5 last:mb-0"
              >
                <p className="text-sm font-semibold text-ink">
                  {tool.name}{" "}
                  <span className="font-normal text-muted">
                    — {tool.category}
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted">
                  Solves: {tool.problemSolved}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Alternative: {tool.alternative}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Not automatically required because:{" "}
                  {tool.whyNotAlwaysRequired}
                </p>
              </div>
            ))}
          </Section>
        )}

        {concept.commonlyConfusedWith &&
          concept.commonlyConfusedWith.length > 0 && (
            <Section label="Commonly confused with">
              <ul className="list-inside list-disc space-y-1">
                {concept.commonlyConfusedWith.map((item) => (
                  <li key={item.conceptId}>{item.distinction}</li>
                ))}
              </ul>
            </Section>
          )}

        {concept.whenUnnecessary && (
          <Section label="When it’s unnecessary">
            {concept.whenUnnecessary}
          </Section>
        )}
        {concept.commonFailure && (
          <Section label="Common failure">{concept.commonFailure}</Section>
        )}

        {concept.interview && (
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              How this appears in interviews
            </p>
            <InterviewQuestion interview={concept.interview} />
          </div>
        )}

        {concept.resources.length > 0 && (
          <Section label="Resources">
            <ul className="space-y-1.5">
              {concept.resources.map((resource) => (
                <li key={resource.url}>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-state-active hover:underline"
                  >
                    {resource.label}{" "}
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
}
