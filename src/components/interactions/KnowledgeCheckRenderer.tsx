import { useProgressStore } from "@/progress/store";
import type { KnowledgeCheck } from "@/types/content";
import type { SimulationScenario } from "@/types/simulation";

import { ChoiceCheck } from "./ChoiceCheck";
import { ClickTargetCheck } from "./ClickTargetCheck";
import { ConnectCheck } from "./ConnectCheck";
import { FreeRecallCheck } from "./FreeRecallCheck";
import { OrderCheck } from "./OrderCheck";

export function KnowledgeCheckRenderer({
  check,
  chapterId,
  scenario,
}: {
  check: KnowledgeCheck;
  chapterId: string;
  scenario?: SimulationScenario;
}) {
  const recordInteractionResult = useProgressStore(
    (state) => state.recordInteractionResult,
  );

  function complete(correct: boolean) {
    recordInteractionResult({
      knowledgeCheckId: check.id,
      chapterId,
      kind: check.kind,
      correct,
      conceptIds: check.conceptIds,
    });
  }

  switch (check.kind) {
    case "predict":
    case "compare":
    case "selectRecovery":
    case "correct":
      return (
        <ChoiceCheck
          check={check}
          onComplete={(result) => complete(result.correct)}
        />
      );
    case "order":
    case "trace":
    case "reconstruct":
      return <OrderCheck check={check} onComplete={complete} />;
    case "connect":
    case "label":
      return <ConnectCheck check={check} onComplete={complete} />;
    case "findBottleneck":
    case "break":
      return scenario ? (
        <ClickTargetCheck
          check={check}
          scenario={scenario}
          onComplete={complete}
        />
      ) : null;
    case "explain":
      return <FreeRecallCheck check={check} onComplete={complete} />;
    default:
      return null;
  }
}
