# StackLab

StackLab is an interactive, visual way to learn software-engineering and system-design concepts by watching systems run, breaking them on purpose, and predicting what happens before you find out — built for people who find long documentation pages and ChatGPT explanations hard to keep reading.

This repository currently implements two modules in full: **Foundations** and **System Design**. Four more modules (Backend, Databases, Deployment, Applied AI, Interview Gym) are visible in the top navigation as "Coming later" — they are placeholders, not shallow stubs, because filling them with thin content just to look complete would work against the whole premise of this project.

## Product purpose

Most technical learning material follows: _read an explanation → answer a definition question → read another explanation._ StackLab follows a different loop:

**See → Predict → Interact → Observe → Explain → Recall**

A concept is introduced because the running example just hit a problem that concept solves — not because it's next alphabetically. Every lesson in Foundations teaches through one continuously evolving example: a small notes app that grows, step by step, from `User → Browser` all the way to a system with DNS, a backend, a database, a cache, a load balancer, a queue and worker, object storage, a CDN, and monitoring — because each of those components got introduced by a real, observable problem the app ran into.

## Learning philosophy in practice

Each Foundations lesson is structured around the six-step loop directly:

1. **See** — a short, concrete statement of what just happened in the running example (not a wall of theory).
2. **Predict** — before running anything, the learner commits to a prediction about what a specific condition will do (DNS failing, a server going down, a cache going stale, etc.) and gets immediate, specific feedback either way.
3. **Interact & Observe** — a live, step-through system diagram the learner drives with real controls (start / pause / resume / step forward / step backward / restart / change scenario / break a component / reset), watching meaningful moving objects — a DNS lookup, an HTTP request, a database query, a queued message — travel across the diagram exactly one at a time.
4. **Explain & Recall** — a knowledge check, deliberately rotated across a dozen different interaction types (see below) so lessons never repeat the same multiple-choice format back to back.

Every concept a learner clicks into offers two genuinely different explanations — **Simple** (plain language, one small example, an analogy only when it earns its place) and **Technical** (data flow, trade-offs, failure behavior, and example config/code) — not the same paragraph made longer.

## The System Design module

System Design assumes Foundations' building blocks are already known and teaches how to _combine and justify_ them, through five chapters:

1. **Requirements and estimation** — functional vs. non-functional requirements, back-of-envelope QPS/storage/bandwidth math, read-heavy vs. write-heavy trade-offs.
2. **API design and rate limiting** — rate limiting, throttling, pagination, API versioning, using a token-bucket-style simulation of normal traffic, an over-limit caller, and an abusive burst.
3. **Consistency and the CAP theorem** — network partitions, the CP/AP trade-off, quorum, simulated by watching a leader/replica pair choose consistency or availability when a partition actually happens.
4. **Partitioning and sharding** — data partitioning, sharding, hot partitions, consistent hashing, simulated by comparing a hash-balanced shard layout against a range-based one that creates a hot shard.
5. **Designing a real system end to end** — a capstone that reuses Foundations' entire component vocabulary (CDN, cache, sharded DB, queue) to compare a naive URL-shortener design against one that can actually justify each of its components against a stated requirement.

One deliberate architectural exception: **Chapter 1's interactive experience is a live estimation calculator (`EstimationWorkbench.tsx`), not a `SystemCanvas` scenario.** Capacity estimation is fundamentally "change assumptions, watch derived numbers update," not a request traveling through components — forcing it into the request-flow simulation abstraction would have been dishonest to what it actually teaches. The `Lesson` type has one narrow escape hatch for this (`customInteractiveId: "estimation-workbench"`), not a general plugin system, since this is the one concrete case that needs it. Every other System Design lesson uses the same `SystemCanvas`/`ScenarioPlayer`/knowledge-check machinery as Foundations, including two new component kinds added for it (`rateLimiter`, `router`).

### Foundations content audit

Before building System Design, the existing Foundations content was checked against what it should cover, beyond the literal original brief. Three real gaps were found and filled with full concept entries (both explanation levels, interview section, resources, and a linked knowledge check) rather than one-line mentions:

- **CORS** (Chapter 2) — the frontend/backend split in the running example makes this a genuinely encountered problem, not an arbitrary addition.
- **Connection pooling** (Chapter 3) — directly relevant once Chapter 4's horizontal scaling means multiple server instances are each opening their own database connections.
- **SLA, SLO, and error budgets** (Chapter 8) — the standard vocabulary for turning "reliability" from a vague goal into an operational decision-making tool, and a natural fit for the reliability/observability chapter.

Rate limiting was deliberately placed in System Design rather than retrofitted into Foundations — it's more of an applied design pattern for a system under real traffic than a foundational request-flow building block, and it's now taught properly with its own simulation.

## Architecture

Entirely client-side. No backend, no database, no authentication, no paid or AI APIs, no cloud credentials, nothing that requires an account. Progress, preferences, and lesson history live in `localStorage` only.

```
src/
  types/            Shared types: LearningModule, Chapter, Lesson, Concept, SystemComponent,
                     RequestEvent, Scenario, FailureScenario, Prediction, KnowledgeCheck,
                     ToolExample, ProgressRecord, SessionSummary — see src/types/{content,simulation,progress}.ts
  content/          All educational content, as plain typed data — no UI code
    concepts/       One file per Foundations chapter (chapter1..8.ts) plus one per System Design
                     chapter (sdChapter1..5.ts): every taught concept, both explanation levels,
                     interview Qs, resources
    foundations/    One file per chapter: lessons, motivations, knowledge checks, scenario references
    systemDesign/   Same shape, for the System Design module
    modules.ts      The top-level module registry — active modules, "coming later" placeholders,
                     and allActiveChapters()/moduleIdForChapter() helpers cross-module views use
  simulation/       The deterministic state machine — no React, no randomness affecting outcomes
    engine.ts       Pure functions: cumulative state at a step, variant key derivation, boundary checks
    useSimulationStore.ts   Zustand store wrapping the engine with play/pause/step/break/reset actions
    scenarios/      One file per chapter (chapter*.ts, sdChapter*.ts): components, edges, step sequences
  progress/         Progress tracking, review-queue selection, and Notion export — all pure + a zustand store
  components/
    canvas/         The System Map, built on @xyflow/react (React Flow)
    controls/       Simulation controls and scenario parameter selectors
    inspector/      The component inspector panel (Simple/Technical, interview questions, resources)
    interactions/   One component per knowledge-check family (choice, ordering, matching, click-target, free recall)
    layout/         App shell pieces: top nav, roadmap sidebar, request/log timeline
    lessons/        LessonView (composes the six-step loop), ScenarioPlayer (wires engine + canvas +
                     controls), and EstimationWorkbench (the one non-scenario interactive exception)
    session/        Session summary (Notion export), Interview Readiness, Review Weak Areas
    common/         Design-system primitives: Button, Panel, SegmentedControl, Sheet (mobile drawer)
  hooks/            useMediaQuery/useIsMobile, usePreferencesStore (theme/motion/explanation level),
                    useEffectiveReducedMotion (OS preference OR explicit in-app opt-in)
```

Educational content, simulation logic, progress logic, and UI are deliberately kept in separate layers: a new chapter is authored primarily as data (a concepts file + a scenario file + a lessons file), not by writing new UI components.

## Simulation model

The simulation is a **deterministic state machine**, not a live physics/network simulation:

- **Component states**: `idle | waiting | active | success | warning | failed | bypassed | recovering`
- **Simulation states**: `ready | predicting | running | paused | failed | completed | reviewing`
- A **scenario** defines a fixed set of components/edges and a set of **parameters** (e.g. "traffic: light/heavy", "storage: memory/database"). Each combination of parameter values maps to one **fully hand-authored, fixed sequence of steps** (`buildVariantKey` in `engine.ts` derives that mapping deterministically).
- Stepping through a scenario never touches `Math.random()`. The only thing that can vary between runs is which pre-authored variant is selected — and that variant, once selected, always plays back identically. This is what lets the accompanying explanations stay accurate for exactly what the learner sees, every time.
- "Break a component" overlays a forced `failed` state on top of whatever the current step computed (`applyBrokenOverrides`), independent of which variant is playing — so a learner can break something mid-scenario and see the diagram reflect it immediately.

## Content model

A `Concept` is the atomic teaching unit (e.g. "DNS", "Cache invalidation"). A `Chapter` groups `Lesson`s; a `Lesson` references the concepts it teaches, an optional `Scenario` (which points at a `SimulationScenario` by id), and a rotating set of `KnowledgeCheck`s. Twelve knowledge-check _kinds_ are modeled in the type system (predict, trace, order, connect, findBottleneck, break, selectRecovery, compare, label, correct, explain, reconstruct); they render through eight concrete interaction components, since several kinds share an identical, appropriate UI mechanic (e.g. `trace`/`order`/`reconstruct` are all "put these in the right order").

Every `Concept` that has real interview relevance carries an `InterviewSection`: a foundational question, a scenario question, a common weak answer, and what a strong answer covers — the strong-answer points stay hidden until the learner explicitly reveals them, so it can't be skimmed past.

`Lesson.customInteractiveId` is a single, narrow escape hatch (currently one value: `"estimation-workbench"`) for the rare lesson whose interactive experience genuinely isn't a request-flow simulation — see System Design Chapter 1 above. It is deliberately not a generic plugin system.

## Local setup

Requires Node 18+ (developed against Node 24) and npm (pnpm/yarn also work, no npm-specific config is used).

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

## Testing

```bash
npm test          # run once (vitest run)
npm run test:watch
npm run test:ui   # Vitest's browser UI
npm run typecheck
npm run lint
npm run format:check
npm run build      # production build (tsc -b && vite build)
```

76 tests currently cover:

- Simulation engine determinism (`engine.test.ts`) — cumulative state computation, variant-key derivation, boundary clamping
- Simulation store transitions (`useSimulationStore.test.ts`) — play/pause/resume, step forward/backward, restart, parameter changes, break/fix, reset
- Progress persistence and confidence leveling (`store.test.ts`) — including that a wrong answer can never leave a concept marked as independently mastered, and that state actually round-trips through `localStorage`
- Review-queue selection (`reviewQueue.test.ts`) — weak-concept ordering and which lessons get suggested
- Notion Markdown export (`notionExport.test.ts`) — required sections present, incorrect-prediction list bounded (not a full transcript), review-date logic
- Content integrity (`contentIntegrity.test.ts`) — every concept/scenario/knowledge-check cross-reference across **both** active modules (13 chapters total) actually resolves to something real; no dangling ids, no duplicate concept/chapter/lesson ids, every lesson has an actual interactive experience, every click-target check's targets exist in its own scenario
- Reduced-motion behavior (`useEffectiveReducedMotion.test.tsx`) — OS preference and the explicit in-app override each independently force reduced motion
- Keyboard accessibility (`ChoiceCheck.test.tsx`, `OrderCheck.test.tsx`) — every interactive control is a real, focusable, Enter-activatable `<button>`, not a click-only `<div>`

**Playwright was intentionally not added.** The task allowed it "only if it can be introduced cleanly," and given the scope already covered here, adding a second, heavier test runner (browser downloads, a separate config, CI implications) for a first pass didn't meet that bar. Vitest + React Testing Library already exercise real DOM interaction (focus, keyboard events, ARIA roles) for every custom control. Playwright is a reasonable next addition once there's a second module to smoke-test end-to-end across.

## Accessibility

- Every interactive control (canvas nodes, ordering/matching/choice interactions, drawers) is a real `<button>` or has an explicit ARIA role, reachable and operable by keyboard alone — verified in tests, not just by inspection.
- `prefers-reduced-motion` is respected automatically; there's also an explicit in-app override (`usePreferencesStore`) for a learner who wants reduced motion regardless of their OS setting.
- Visible focus states are defined globally (`:focus-visible` in `index.css`), not just relying on browser defaults.
- Color is never the only signal for component state — every state also has a text label and, where relevant, an icon change.
- Mobile: the roadmap and inspector become bottom sheets (`Sheet.tsx`) instead of being hidden entirely; no interaction in the app is hover-only.

## Known limitations (see the completion report for the full list)

- Foundations Chapters 5–8's simulations are somewhat shorter (3–4 steps per variant) than Chapters 1–3's more detailed sequences, to keep the full 8-chapter module achievable in one pass without thinning out the content itself. System Design's chapters follow the leaner end of that range.
- The "find the bottleneck" / "break a component" knowledge checks use a self-contained clickable list of the scenario's components rather than requiring a click on the live canvas — this keeps the interaction reliably testable and equally usable on touch devices.
- A handful of `oxlint` warnings remain by deliberate choice (documented in the completion report) — e.g. using `role="radio"`/`role="dialog"` on custom-styled `<button>`/`<div>` elements rather than native `<input type="radio">`/`<dialog>`, which would be harder to style consistently and animate on exit while keeping the same accessibility guarantees.
- The production bundle is ~830 KB (258 KB gzipped) before minification warnings kick in, mostly `@xyflow/react` and `framer-motion`. Code-splitting by module (`React.lazy` per `LearningModule`) would address this — now that a second module exists, this is the natural next infrastructure improvement rather than a hypothetical one.
- System Design's capstone (Chapter 5) intentionally introduces very few brand-new concepts, since its teaching value is in synthesis and trade-off justification, not new vocabulary — this is a deliberate design choice for a capstone chapter, not an oversight.

## Adding a future module

1. Add the module to `futureModules` in `src/content/modules.ts`, then move it into `activeModules` (and give it `status: 'active'`) once it's actually ready — don't flip the flag before the content exists.
2. Write its concepts as `Concept[]` data (see `src/content/concepts/chapter*.ts` and `sdChapter*.ts` for the shape and depth expected — both explanation levels, interview section, at least one resource link).
3. Write its lessons (`Lesson[]`) referencing those concept ids and a `Scenario` pointing at a new entry in `src/simulation/scenarios/` — or, in the rare case the interactive experience genuinely isn't a request-flow simulation, a new `customInteractiveId` case in `LessonView.tsx` (see the estimation workbench for the precedent).
4. Author the scenario's components/edges once, then its parameter-keyed variants as fixed step sequences — no new UI components should be necessary; `SystemCanvas`, `ScenarioPlayer`, and all eight interaction components are already generic over any scenario/knowledge-check shape. Add any genuinely new component _kind_ (icon) to `ComponentKind` in `types/content.ts` and `COMPONENT_ICON` in `componentIcons.ts`.
5. `src/content/contentIntegrity.test.ts` already iterates `allActiveChapters()`, so adding the module to `activeModules` automatically brings its content under the same dangling-reference checks — no test changes needed.

## Deployment options

Not deployed. This is a static, fully client-side Vite build (`npm run build` → `dist/`), so it's deployable to any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, or a plain S3/object-storage bucket) with zero backend — but no such deployment, GitHub connection, or hosting account has been set up, per the constraint that this pass stops short of deployment or a GitHub push.
