import { Check, Copy, Download } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/common/Button";
import { allConcepts } from "@/content/concepts";
import { foundationsModule } from "@/content/modules";
import { buildSessionSummary, toMarkdown } from "@/progress/notionExport";
import { useProgressStore } from "@/progress/store";

export function SessionSummaryView() {
  const progress = useProgressStore();
  const [copied, setCopied] = useState(false);

  const summary = useMemo(
    () =>
      buildSessionSummary(foundationsModule.chapters, allConcepts, progress),
    [progress],
  );
  const markdown = useMemo(() => toMarkdown(summary), [summary]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard access can be denied by the browser; the Download action below always works as a fallback.
    }
  }

  function handleDownload() {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stacklab-session-${summary.date}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-bold text-ink">Session summary</h1>
        <p className="text-sm text-muted">
          A concise digest for Notion — not a full transcript.
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={handleCopy}
          icon={
            copied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )
          }
        >
          {copied ? "Copied" : "Copy for Notion"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleDownload}
          icon={<Download size={14} aria-hidden="true" />}
        >
          Download Markdown
        </Button>
      </div>
      <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-surface p-4 font-mono text-xs text-ink">
        {markdown}
      </pre>
    </div>
  );
}
