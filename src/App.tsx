import { useEffect, useMemo, useState } from "react";

import { Sheet } from "@/components/common/Sheet";
import { ComponentInspector } from "@/components/inspector/ComponentInspector";
import { LessonView } from "@/components/lessons/LessonView";
import { RoadmapSidebar } from "@/components/layout/RoadmapSidebar";
import { TopNav } from "@/components/layout/TopNav";
import { InterviewReadinessView } from "@/components/session/InterviewReadinessView";
import { ReviewWeakAreasView } from "@/components/session/ReviewWeakAreasView";
import { SessionSummaryView } from "@/components/session/SessionSummaryView";
import {
  allModules,
  foundationsModule,
  getModuleById,
  moduleIdForChapter,
} from "@/content/modules";
import { getConcept } from "@/content/concepts";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { usePreferencesStore } from "@/hooks/usePreferencesStore";
import { isReviewQueueEmpty } from "@/progress/reviewQueue";
import { useProgressStore } from "@/progress/store";
import type { Chapter, Lesson } from "@/types/content";

type MainView = "lesson" | "summary" | "interview" | "review";

function App() {
  const isMobile = useIsMobile();
  const theme = usePreferencesStore((state) => state.theme);

  const progress = useProgressStore();
  const [activeModuleId, setActiveModuleId] = useState(() =>
    moduleIdForChapter(
      progress.currentChapterId || foundationsModule.chapters[0].id,
    ),
  );
  const activeModule = useMemo(
    () => getModuleById(activeModuleId) ?? foundationsModule,
    [activeModuleId],
  );
  const [activeChapterId, setActiveChapterId] = useState(
    () => progress.currentChapterId || foundationsModule.chapters[0].id,
  );
  const [activeLessonId, setActiveLessonId] = useState(
    () =>
      foundationsModule.chapters.find((c) => c.id === activeChapterId)
        ?.lessons[0]?.id ?? foundationsModule.chapters[0].lessons[0].id,
  );
  const [inspectedConceptId, setInspectedConceptId] = useState<string | null>(
    null,
  );
  const [mainView, setMainView] = useState<MainView>("lesson");
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const activeChapter = useMemo<Chapter>(
    () =>
      activeModule.chapters.find((chapter) => chapter.id === activeChapterId) ??
      activeModule.chapters[0],
    [activeModule, activeChapterId],
  );
  const activeLesson = useMemo<Lesson>(
    () =>
      activeChapter.lessons.find((lesson) => lesson.id === activeLessonId) ??
      activeChapter.lessons[0],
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
    const chapter = activeModule.chapters.find(
      (candidate) => candidate.id === chapterId,
    );
    if (!chapter) return;
    openLesson(chapter, chapter.lessons[0]);
  }

  const inspectedConcept = inspectedConceptId
    ? (getConcept(inspectedConceptId) ?? null)
    : null;

  const mainContent = (() => {
    switch (mainView) {
      case "summary":
        return <SessionSummaryView />;
      case "interview":
        return <InterviewReadinessView />;
      case "review":
        return <ReviewWeakAreasView onOpenLesson={openLesson} />;
      default:
        return (
          <LessonView
            chapter={activeChapter}
            lesson={activeLesson}
            onInspectConcept={setInspectedConceptId}
          />
        );
    }
  })();

  const inspectorPanel = (
    <ComponentInspector
      concept={inspectedConcept}
      onClose={() => setInspectorOpen(false)}
    />
  );
  const roadmapPanel = (
    <RoadmapSidebar
      chapters={activeModule.chapters}
      moduleTitle={activeModule.title}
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
        modules={allModules}
        activeModuleId={activeModuleId}
        onSelectModule={(moduleId) => {
          const module = getModuleById(moduleId);
          if (module?.status === "active") {
            setActiveModuleId(moduleId);
            setActiveChapterId(module.chapters[0].id);
            setActiveLessonId(module.chapters[0].lessons[0].id);
            setMainView("lesson");
          }
        }}
        onOpenRoadmap={() => setRoadmapOpen(true)}
        onOpenInspector={() => setInspectorOpen(true)}
        onOpenSummary={() => setMainView("summary")}
        onOpenInterviewReadiness={() => setMainView("interview")}
        isMobile={isMobile}
      />

      {isMobile ? (
        <>
          <main className="flex-1 overflow-y-auto">{mainContent}</main>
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
        </>
      ) : (
        <div className="grid flex-1 grid-cols-[240px_1fr_340px] overflow-hidden">
          <aside className="overflow-y-auto border-r border-border bg-surface">
            {roadmapPanel}
          </aside>
          <main className="overflow-y-auto">{mainContent}</main>
          <aside className="overflow-y-auto border-l border-border bg-surface">
            {inspectorPanel}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
