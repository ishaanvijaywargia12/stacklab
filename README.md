# StackLab

StackLab is an interactive, visual way to learn software-engineering and system-design concepts by watching systems run, breaking them on purpose, and predicting what happens before you find out — built for people who find long documentation pages and ChatGPT explanations hard to keep reading.

This repository implements three modules in full: **Foundations** (8 chapters), **System Design** (5) and **Applied AI** (3: RAG, agent tool loops, eval gates and guardrails). Four more (Backend, Databases, Deployment, Interview Gym) are visible in the top navigation as "Coming later". They are placeholders, not shallow stubs, because filling them with thin content just to look complete would work against the whole premise of this project.

![A Foundations lesson](docs/screenshots/foundations-lesson.png)

## Measured results at a glance

Every number below was produced by a command in this repo; the full table with file paths is in [RESULTS.md](RESULTS.md). Lighthouse numbers are **local** (built `dist/` on localhost with gzip), not from a deployed URL.

| What                                      | Measured                                                                                        | Command                                |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------- |
| Modules / chapters                        | 3 / 16                                                                                          | `node scripts/content-stats.mjs`       |
| Interactive lessons                       | 16 (15 simulation scenarios + 1 estimation workbench)                                           | same                                   |
| Concepts / knowledge checks / check kinds | 140 / 69 / 12                                                                                   | same                                   |
| Vitest tests                              | 151 in 20 files                                                                                 | `npm test`                             |
| Playwright tests                          | 78 (39 desktop, 39 mobile viewport)                                                             | `npm run e2e`                          |
| Coverage (v8)                             | lines 94.1%, statements 92.4%, functions 89.7%, branches 84.7%                                  | `npm run test:coverage`                |
| axe-core violations                       | 0 across 68 scans (all 16 chapters, light and dark, desktop and mobile, plus 3 other views)     | `npm run e2e:axe`                      |
| Initial JS (gzip)                         | 254,830 B before, 69,667 B after: **-72.7%**                                                    | `npm run build && npm run bundle:size` |
| JS to a first interactive lesson (gzip)   | 254,830 B before, 224,241 B after: **-12.0%**                                                   | `node scripts/first-load-js.mjs`       |
| Lighthouse, local, median of 5            | mobile 97 / 100 / 100 / 100, desktop 100 / 100 / 100 / 100 (perf / a11y / best-practices / SEO) | `node scripts/lighthouse-local.mjs 5`  |

The initial-JS number is the entry chunk the browser must download before anything renders. A learner who opens a lesson still downloads that module's content and the lesson/canvas chunk, which is why the first-lesson saving is much smaller. Both are reported on purpose.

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

### The Applied AI module

Applied AI reuses the same deterministic engine and the same eight interaction components as the other modules. It adds data only (concepts, scenarios, lessons) plus four icon-only component kinds (`vectorStore`, `llm`, `tool`, `gate`); no new UI components.

1. **RAG: answering from your own documents.** One question through embed, vector search, re-rank, prompt assembly and generation. Parameters: chunk size (small/large), top-k (3/10) and index freshness (fresh/stale), 8 variants. The learner finds that a stale index yields a confidently wrong answer no matter how the retrieval is tuned, that top-k 3 loses a caveat that top-k 10 plus re-ranking recovers, and that large chunks cost about 7 times the prompt tokens.
2. **Agents: the tool-call loop.** Plan, call, observe, repeat. Parameters: tool health (healthy/flaky/down) and step limit (4/8), 6 variants. A flaky tool costs an extra model turn per retry; a dead tool runs until the step limit, and a higher limit multiplies the cost of every runaway.
3. **Evals and guardrails.** Prompt change, golden set, judge, release gate, production, monitoring. Parameters: change quality (improves/regresses) and gate (enforced/bypassed), 4 variants. A regression is blocked when the gate is enforced; when bypassed it ships, well-formed answers pass runtime guardrails, and users find it 6 hours later.

![RAG with a stale index](docs/screenshots/applied-ai-rag-stale-index.png)
![Agent with the tool down](docs/screenshots/applied-ai-agent-tool-down.png)
![Eval gate bypassed](docs/screenshots/applied-ai-eval-gate-bypassed.png)

All figures shown inside these simulations (88% baseline, 79% regression, 900 tokens per turn, 5 s timeouts, and so on) are **fixed illustrative values authored into the scenarios**, not measurements of any real system.

Applied AI variants are produced by pure functions composing authored narration fragments (`buildSteps` in `src/simulation/scenarios/aiChapter*.ts`) rather than being typed out one by one. They are still fully deterministic: no randomness, no live computation of "quality". `src/content/appliedAi.test.ts` asserts the outcome of each variant.

## Foundations content audit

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
    moduleMeta.ts   The only module data in the entry bundle: id, title, status, chapter ids, dependencies
    registry.ts     Lazy per-module loader (dynamic import), sync lookups (getConcept, getScenario,
                     allActiveChapters) over whatever is loaded, and the useModulesLoaded hook
    appliedAi/      Applied AI lessons (concepts in concepts/aiChapter*.ts, scenarios in simulation/scenarios/aiChapter*.ts)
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

## Code-splitting

`vite build` emits one chunk per module (`foundations`, `systemDesign`, `appliedAi`), loaded on demand by `registry.ts`; `LessonView` (React Flow and the interaction components), `Sheet` (framer-motion, mobile drawers only) and the three cross-module views are `React.lazy`. framer-motion on the canvas is loaded through `LazyMotion`. A module's `dependsOn` list (System Design and Applied AI depend on Foundations, whose concepts their scenarios reuse) is loaded with it. `npm run bundle:check` fails if the gzipped initial JS exceeds `bundle-budget.json`; `npm run analyze` writes a treemap to `docs/bundle-treemap.html`.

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
npm test               # vitest run (151 tests, 20 files)
npm run test:coverage  # v8 coverage with thresholds enforced in vite.config.ts
npm run e2e            # Playwright: builds, serves dist/, runs desktop + mobile (78 tests)
npm run e2e:axe        # only the axe-core accessibility scans
npm run typecheck && npm run lint && npm run format:check
npm run build && npm run bundle:check
```

Playwright drives the locally installed Google Chrome (`channel: "chrome"`); in CI (`CI=true`) it uses Playwright's own Chromium, installed by the workflow.

Vitest covers: simulation engine determinism and store transitions; progress persistence and confidence levels; the review queue and Notion export; **content integrity across all three modules** (every concept, scenario, edge, highlight and check reference resolves; every combination of parameter values has an authored variant; the module manifest matches the real chapters); the lazy module registry; the outcome of every Applied AI variant; every interaction component (choice, order, connect, click-target, free recall); the inspector, session views, common components, preferences store and autoplay timer; and a full `App` render that loads modules on demand, switches module, opens the cross-module views and the mobile sheet.

Playwright covers one lesson per module (Foundations ch.1, System Design ch.3, Applied AI ch.1) end to end: predict, run the simulation, break a component, answer a knowledge check, mark the lesson complete and confirm it persists across a reload, on a 1280x800 desktop viewport and a Pixel 7 viewport. `@axe-core/playwright` scans every chapter page of every module in light and dark themes on both viewports (WCAG 2 A/AA, 2.1, 2.2 AA and best-practice rules), plus the session-summary, interview-readiness and open-inspector views.

Playwright was added in the upgrade pass; it was previously deferred. Writing the axe suite found real issues that were fixed rather than excluded: duplicate unlabeled landmarks, an `aria-label` that did not contain the visible button text, a skipped heading level, a scrollable region that was not keyboard-focusable, and colour contrast on the amber, blue, green and red state colours used as text.

## Accessibility

- Every interactive control (canvas nodes, ordering/matching/choice interactions, drawers) is a real `<button>` or has an explicit ARIA role, reachable and operable by keyboard alone — verified in tests, not just by inspection.
- `prefers-reduced-motion` is respected automatically; there's also an explicit in-app override (`usePreferencesStore`) for a learner who wants reduced motion regardless of their OS setting.
- Visible focus states are defined globally (`:focus-visible` in `index.css`), not just relying on browser defaults.
- Color is never the only signal for component state — every state also has a text label and, where relevant, an icon change.
- Mobile: the roadmap and inspector become bottom sheets (`Sheet.tsx`) instead of being hidden entirely; selecting a concept on mobile opens the inspector sheet; no interaction in the app is hover-only.
- Automated: 0 axe-core violations across 68 scans (see Testing). Automated checks do not replace a manual screen-reader pass, which has not been done.

## Known limitations (see the completion report for the full list)

- Foundations Chapters 5–8's simulations are somewhat shorter (3–4 steps per variant) than Chapters 1–3's more detailed sequences, to keep the full 8-chapter module achievable in one pass without thinning out the content itself. System Design's chapters follow the leaner end of that range.
- The "find the bottleneck" / "break a component" knowledge checks use a self-contained clickable list of the scenario's components rather than requiring a click on the live canvas — this keeps the interaction reliably testable and equally usable on touch devices.
- A handful of `oxlint` warnings remain by deliberate choice (documented in the completion report) — e.g. using `role="radio"`/`role="dialog"` on custom-styled `<button>`/`<div>` elements rather than native `<input type="radio">`/`<dialog>`, which would be harder to style consistently and animate on exit while keeping the same accessibility guarantees.
- Total shipped JS grew with the new module (296,275 B gzip across all chunks versus 254,830 B before), but a learner only downloads the modules they open. See Code-splitting and the measured table above.
- Lighthouse numbers in this README are from a local run, not a deployed URL.
- System Design's capstone (Chapter 5) intentionally introduces very few brand-new concepts, since its teaching value is in synthesis and trade-off justification, not new vocabulary — this is a deliberate design choice for a capstone chapter, not an oversight.

## Adding a future module

1. Add or edit the module's entry in `src/content/moduleMeta.ts` (id, title, tagline, ordered `chapterIds`, `dependsOn`). Keep `status: "comingLater"` until the content is complete; flipping it to `"active"` is what puts the module in the navigation.
2. Write its concepts as `Concept[]` data (see `src/content/concepts/aiChapter*.ts` for the shape and depth expected: both explanation levels, interview section where relevant, at least one resource link).
3. Write its lessons (`Lesson[]`) referencing those concept ids and a scenario in `src/simulation/scenarios/`, or, in the rare case the interactive experience genuinely isn't a request-flow simulation, a new `customInteractiveId` case in `LessonView.tsx` (see the estimation workbench).
4. Author the scenario's components and edges once, then its parameter-keyed variants. Every combination of parameter values needs a variant (the integrity test checks). No new UI components should be necessary. Add any genuinely new component _kind_ (icon) to `ComponentKind` in `types/content.ts` and `COMPONENT_ICON` in `componentIcons.ts`.
5. Create `src/content/<module>/index.ts` exporting a `moduleContent` (the module, its concepts, its scenarios) and register it in the `loaders` map in `src/content/registry.ts`. That dynamic import is what makes it its own chunk.
6. `contentIntegrity.test.ts` iterates every active module, so the new content is checked for dangling references automatically; add a scenario-outcome test like `appliedAi.test.ts`. Update the e2e and axe module lists in `e2e/helpers.ts`.

## Deployment

Not deployed, and the repository has no remote. It is prepared so that deploying is a few commands; the steps (create the GitHub repository, push, import into Vercel) are in [RESULTS.md](RESULTS.md).

- `vercel.json`: Vite framework preset, immutable caching for `/assets/*`, basic security headers.
- `.github/workflows/ci.yml`: lint, format check, typecheck, tests with coverage thresholds, build, bundle budget, Playwright (smoke and axe), Lighthouse CI against `lighthouserc.json`. The workflow has **not** run on GitHub; its non-browser steps were verified on a fresh `git clone` (`npm ci`, lint, format, typecheck, tests, build, bundle check) and Lighthouse CI's `collect` and `assert` were run locally.
- `public/404.html` (custom 404) and `public/og.png` (Open Graph card, regenerate with `node scripts/make-og-image.mjs`). `index.html` points `og:image` at `/og.png`; change it to the absolute URL after the first deploy so link previews work.

## Optional learner pilot (not run)

The plan's optional pilot needs real people, so it was not run and nothing in this repo reports learner outcomes. To run it: pick one chapter (for example Applied AI chapter 1), write a 10-question quiz covering that chapter's concepts, have 5 to 10 learners take it before and after completing the chapter, and report n, the before percentage and the after percentage exactly as measured. Do not estimate these.
