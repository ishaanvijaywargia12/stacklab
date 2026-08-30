import { Award, FileDown, Map, Moon, PanelRight, Sun } from "lucide-react";

import { usePreferencesStore } from "@/hooks/usePreferencesStore";
import { cn } from "@/lib/cn";
import type { LearningModule } from "@/types/content";

export function TopNav({
  modules,
  activeModuleId,
  onSelectModule,
  onOpenRoadmap,
  onOpenInspector,
  onOpenSummary,
  onOpenInterviewReadiness,
  isMobile,
}: {
  modules: LearningModule[];
  activeModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onOpenRoadmap: () => void;
  onOpenInspector: () => void;
  onOpenSummary: () => void;
  onOpenInterviewReadiness: () => void;
  isMobile: boolean;
}) {
  const theme = usePreferencesStore((state) => state.theme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-3 sm:px-4">
      {isMobile && (
        <button
          type="button"
          onClick={onOpenRoadmap}
          aria-label="Open roadmap"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border"
        >
          <Map size={16} aria-hidden="true" />
        </button>
      )}

      <span className="shrink-0 text-sm font-bold tracking-tight text-ink">
        StackLab
      </span>

      <nav
        aria-label="Learning modules"
        className="scrollbar-none flex flex-1 items-center gap-1 overflow-x-auto"
      >
        {modules.map((module) => {
          const isActive = module.id === activeModuleId;
          const isDisabled = module.status !== "active";
          return (
            <button
              key={module.id}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectModule(module.id)}
              aria-current={isActive ? "true" : undefined}
              title={isDisabled ? "Coming later" : module.tagline}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                isActive && "bg-canvas text-ink",
                !isActive && !isDisabled && "text-muted hover:text-ink",
                isDisabled && "cursor-default text-muted/50",
              )}
            >
              {module.title}
              {isDisabled && (
                <span className="rounded-full bg-canvas px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide">
                  Later
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenInterviewReadiness}
          aria-label="Interview readiness"
          title="Interview readiness"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-ink"
        >
          <Award size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenSummary}
          aria-label="Session summary and Notion export"
          title="Session summary"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-ink"
        >
          <FileDown size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted hover:text-ink"
        >
          {theme === "dark" ? (
            <Sun size={16} aria-hidden="true" />
          ) : (
            <Moon size={16} aria-hidden="true" />
          )}
        </button>
        {isMobile && (
          <button
            type="button"
            onClick={onOpenInspector}
            aria-label="Open inspector"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border"
          >
            <PanelRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
