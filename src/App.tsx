import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import { ComponentInspector } from "@/components/inspector/ComponentInspector";
import { RoadmapSidebar } from "@/components/layout/RoadmapSidebar";
import { TopNav } from "@/components/layout/TopNav";
import { moduleMetaById, moduleMetas } from "@/content/moduleMeta";
import {
  activeModuleIds,
  getConcept,
  getLoadedModule,
  moduleIdForChapter,
  useModulesLoaded,
} from "@/content/registry";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { usePreferencesStore } from "@/hooks/usePreferencesStore";
import { isReviewQueueEmpty } from "@/progress/reviewQueue";
import { useProgressStore } from "@/progress/store";
import type { Chapter, Lesson } from "@/types/content";

// Heavy, below-the-first-paint pieces are split into their own chunks. The
// lesson view carries React Flow and the interaction components; the sheet
// carries framer-motion and only matters on mobile once a drawer is opened.
const LessonView = lazy(() =>
  import("@/components/lessons/LessonView").then((m) => ({
    default: m.LessonView,
  })),
);
const Sheet = lazy(() =>
  import("@/components/common/Sheet").then((m) => ({ default: m.Sheet })),
);
const SessionSummaryView = lazy(() =>
  import("@/components/session/SessionSummaryView").then((m) => ({
    default: m.SessionSummaryView,
  })),
);
const InterviewReadinessView = lazy(() =>
  import("@/components/session/InterviewReadinessView").then((m) => ({
    default: m.InterviewReadinessView,
  })),
);
const ReviewWeakAreasView = lazy(() =>
  import("@/components/session/ReviewWeakAreasView").then((m) => ({
    default: m.ReviewWeakAreasView,
  })),
);

function LoadingPanel({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="flex h-full min-h-48 items-center justify-center text-sm text-muted"
    >
      {label}
    </div>
  );
}

type MainView = "lesson" | "summary" | "interview" | "review";

function App() {
  const isMobile = useIsMobile();
  const theme = usePreferencesStore((state) => state.theme);

  const progress = useProgressStore();
  const [activeModuleId, setActiveModuleId] = useState(() =>
    moduleIdForChapter(
      progress.currentChapterId || moduleMetaById.foundations.chapterIds[0],
    ),
  );
  const [activeChapterId, setActiveChapterId] = useState(
    () => progress.currentChapterId || moduleMetaById.foundations.chapterIds[0],
  );
  // Empty = "first lesson of the active chapter"; resolved once content has loaded.
  const [activeLessonId, setActiveLessonId] = useState("");
  const [mainView, setMainView] = useState<MainView>("lesson");
  const moduleReady = useModulesLoaded([activeModuleId]);
  // Cross-module views (summary, review, interview readiness) need every module;
  // the lesson view only needs the one being studied.
  const allReady = useModulesLoaded(
    mainView === "lesson" ? [] : activeModuleIds(),
  );
  const activeModule = getLoadedModule(activeModuleId);
  const [sheetsEverOpened, setSheetsEverOpened] = useState(false);
  const [inspectedConceptId, setInspectedConceptId] = useState<string | null>(
    null,
  );
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const activeChapter = useMemo<Chapter | undefined>(
    () =>
      activeModule?.chapters.find(
        (chapter) => chapter.id === activeChapterId,
      ) ?? activeModule?.chapters[0],
    [activeModule, activeChapterId],
  );
  const activeLesson = useMemo<Lesson | undefined>(
    () =>
      activeChapter?.lessons.find((lesson) => lesson.id === activeLessonId) ??
      activeChapter?.lessons[0],
    [activeChapter, activeLessonId],
  );

  function openLesson(chapter: Chapter, lesson: Lesson) {
    setActiveModuleId(moduleIdForChapter(chapter.id));
    setActiveChapterId(chapter.id);
    setActiveLessonId(lesson.id);
    progress.setCurrentChapter(chapter.id);
    setMainView("lesson");
    setRoadmapOpen(false);
  }

  function handleSelectChapter(chapterId: string) {
    const chapter = activeModule?.chapters.find(
      (candidate) => candidate.id === chapterId,
    );
    if (!chapter) return;
    openLesson(chapter, chapter.lessons[0]);
  }

  const inspectedConcept = inspectedConceptId
    ? (getConcept(inspectedConceptId) ?? null)
    : null;

  const mainContent = (() => {
    if (mainView !== "lesson") {
      if (!allReady) return <LoadingPanel label="Loading content…" />;
      return (
        <Suspense fallback={<LoadingPanel label="Loading…" />}>
          {mainView === "summary" && <SessionSummaryView />}
          {mainView === "interview" && <InterviewReadinessView />}
          {mainView === "review" && (
            <ReviewWeakAreasView onOpenLesson={openLesson} />
          )}
        </Suspense>
      );
    }
    if (!moduleReady || !activeChapter || !activeLesson) {
      return <LoadingPanel label="Loading module…" />;
    }
    return (
      <Suspense fallback={<LoadingPanel label="Loading lesson…" />}>
        <LessonView
          chapter={activeChapter}
          lesson={activeLesson}
          onInspectConcept={(conceptId) => {
            setInspectedConceptId(conceptId);
            // On mobile the inspector is a sheet; opening a concept should show it.
            if (isMobile) {
              setSheetsEverOpened(true);
              setInspectorOpen(true);
            }
          }}
        />
      </Suspense>
    );
  })();

  const inspectorPanel = (
    <ComponentInspector
      concept={inspectedConcept}
      onClose={() => setInspectorOpen(false)}
    />
  );
  const roadmapPanel = (
    <RoadmapSidebar
      chapters={activeModule?.chapters ?? []}
      moduleTitle={moduleMetaById[activeModuleId]?.title ?? ""}
      activeChapterId={activeChapterId}
      onSelectChapter={handleSelectChapter}
      onReviewWeakAreas={() => {
        setMainView("review");
        setRoadmapOpen(false);
      }}
      reviewAvailable={!isReviewQueueEmpty(progress)}
    />
  );

  return (
    <div className="flex h-svh flex-col bg-canvas text-ink">
      <TopNav
        modules={moduleMetas}
        activeModuleId={activeModuleId}
        onSelectModule={(moduleId) => {
          const meta = moduleMetaById[moduleId];
          if (meta?.status === "active") {
            setActiveModuleId(moduleId);
            setActiveChapterId(meta.chapterIds[0]);
            setActiveLessonId("");
            setMainView("lesson");
          }
        }}
        onOpenRoadmap={() => {
          setSheetsEverOpened(true);
          setRoadmapOpen(true);
        }}
        onOpenInspector={() => {
          setSheetsEverOpened(true);
          setInspectorOpen(true);
        }}
        onOpenSummary={() => setMainView("summary")}
        onOpenInterviewReadiness={() => setMainView("interview")}
        isMobile={isMobile}
      />

      {isMobile ? (
        <>
          <main
            className="flex-1 overflow-y-auto"
            tabIndex={0}
            aria-label="Lesson content"
          >
            {mainContent}
          </main>
          {sheetsEverOpened && (
            <Suspense fallback={null}>
              <Sheet
                open={roadmapOpen}
                onClose={() => setRoadmapOpen(false)}
                title="Roadmap"
              >
                {roadmapPanel}
              </Sheet>
              <Sheet
                open={inspectorOpen}
                onClose={() => setInspectorOpen(false)}
                title="Inspector"
              >
                {inspectorPanel}
              </Sheet>
            </Suspense>
          )}
        </>
      ) : (
        <div className="grid flex-1 grid-cols-[240px_1fr_340px] overflow-hidden">
          <aside
            aria-label="Roadmap"
            className="overflow-y-auto border-r border-border bg-surface"
          >
            {roadmapPanel}
          </aside>
          <main
            className="overflow-y-auto"
            tabIndex={0}
            aria-label="Lesson content"
          >
            {mainContent}
          </main>
          <aside
            aria-label="Inspector"
            className="overflow-y-auto border-l border-border bg-surface"
          >
            {inspectorPanel}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
