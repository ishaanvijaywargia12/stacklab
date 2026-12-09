# StackLab

An interactive app for learning software engineering and system design. You watch a system run, predict
what will happen, break a component on purpose and see the result, all driven by a deterministic
simulation engine instead of long documentation pages.

[![CI](https://github.com/ishaanvijaywargia12/stacklab/actions/workflows/ci.yml/badge.svg)](https://github.com/ishaanvijaywargia12/stacklab/actions/workflows/ci.yml)
![React 19](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-6-blue)
![Tests](<https://img.shields.io/badge/tests-151%20Vitest%20%2B%2078%20Playwright%20(local)-informational>)

![A Foundations lesson](docs/screenshots/foundations-lesson.png)

## Highlights

- **16 interactive lessons across 3 modules** (Foundations, System Design, Applied AI): 15 simulation scenarios plus 1 estimation workbench, covering 140 concepts and 69 knowledge checks of 12 types.
- **Applied AI module** that simulates RAG retrieval, agent tool-call loops and LLM eval gates step by step. It runs on the same engine with no new UI components.
- **229 tests** (151 Vitest + 78 Playwright), **94% line coverage**, and **0 axe-core violations across 68 scans**.
- **Lighthouse (local build): performance 97 mobile / 100 desktop**; accessibility, best practices and SEO 100.
- **Per-module code-splitting cut the initial JS (entry chunk) by 72.7%**, from 254,830 B to 69,667 B gzip, and a bundle budget check keeps it there.

## What it does

Each lesson follows one loop: **See, Predict, Interact, Observe, Explain, Recall**.

- **See**: a short statement of what just happened in the running example. In Foundations this is a small notes app that grows from `User → Browser` to DNS, a backend, a database, a cache, a load balancer, a queue and worker, object storage, a CDN and monitoring. Each component appears only when the app hits a problem that it solves.
- **Predict**: before running anything, the learner commits to a prediction (DNS fails, a server goes down, a cache goes stale) and gets specific feedback.
- **Interact and Observe**: a live system diagram with start, pause, step forward and back, restart, change-parameters and break-a-component controls. Requests, DNS lookups, queries and queued messages move across it one at a time.
- **Explain and Recall**: knowledge checks that rotate across 12 kinds (predict, trace, order, connect, find the bottleneck, break, select recovery, compare, label, correct, explain, reconstruct) so the format does not repeat.

Every concept has a **Simple** and a **Technical** explanation, and many also carry an interview section (a question, a common weak answer, and what a strong answer covers). Progress is saved in `localStorage`. A session summary can be copied as Markdown.

**Modules**

| Module        | Chapters | Covers                                                                                                             |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| Foundations   | 8        | Request flow end to end, from URL and DNS to caching, scaling, queues, CDN and observability                       |
| System Design | 5        | Requirements and estimation, API design and rate limiting, consistency and CAP, sharding, a URL-shortener capstone |
| Applied AI    | 3        | RAG (chunk size, top-k, stale index), agent tool loop (flaky or dead tool, step limit), evals and release gates    |

Four more modules (Backend, Databases, Deployment, Interview Gym) are shown as "Coming later". They have no content yet, on purpose.

![RAG with a stale index](docs/screenshots/applied-ai-rag-stale-index.png)

## Architecture

Everything runs in the browser. There is no backend, database, login or paid API.

```mermaid
flowchart LR
  subgraph content ["Content layer, typed data only"]
    M["moduleMeta.ts<br/>ids, titles, status"]
    C["Concepts, lessons,<br/>knowledge checks"]
    S["Scenarios<br/>components, edges, step variants"]
  end
  R["registry.ts<br/>lazy per-module loader"]
  E["engine.ts<br/>pure, deterministic state machine"]
  Z["Zustand stores<br/>simulation, progress, preferences"]
  subgraph ui ["React UI"]
    L["LessonView<br/>six-step loop"]
    P["ScenarioPlayer"]
    F["SystemCanvas<br/>React Flow"]
    K["Knowledge-check components"]
  end
  LS["localStorage"]
  M --> R
  C --> R
  S --> R
  R -->|"dynamic import per module"| L
  E --> Z
  Z --> P
  L --> P
  P --> F
  L --> K
  Z --> LS
```

Key design decisions:

- **The simulation is deterministic.** Each combination of scenario parameters (for example traffic light or heavy) maps to one fixed, authored sequence of steps. The engine never calls `Math.random()`, so the explanation always matches what the learner sees. "Break a component" overlays a `failed` state on the current step, whichever variant is playing.
- **Content is data, not UI.** A new chapter is a concepts file, a scenario file and a lessons file. The Applied AI module added only four icon-only component kinds (`vectorStore`, `llm`, `tool`, `gate`) and no new UI components. Its variants are composed by pure functions from authored narration fragments.
- **One escape hatch, not a plugin system.** Capacity estimation is "change assumptions, watch numbers update", not a request moving through components. So System Design chapter 1 uses an `EstimationWorkbench` through a single `customInteractiveId`.
- **Code-split by module.** Each module is its own chunk, loaded on demand by `registry.ts`. The lesson view (React Flow), the mobile sheet (framer-motion) and the cross-module views are `React.lazy`. `npm run bundle:check` fails if the gzipped initial JS goes over the budget in `bundle-budget.json` (80,000 B).
- **Accessibility is part of the design.** Every control works by keyboard, `prefers-reduced-motion` is respected and there is also an in-app override, state is never shown by colour alone, and on mobile the panels become bottom sheets instead of disappearing.

## Results

All measured locally on 2026-11-15 (macOS, Node 24, Google Chrome). Raw outputs are committed under `docs/`.

| Metric                                        | Value                                                                                                                                                 | How it was measured                                                                 | Evidence                                                                           |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Content                                       | 3 modules, 16 chapters, 16 interactive lessons (15 scenarios + 1 workbench), 140 concepts, 69 knowledge checks, 12 kinds                              | `node scripts/content-stats.mjs` loads the real content registry and counts         | [docs/metrics-content.json](docs/metrics-content.json)                             |
| Vitest                                        | 151 tests in 20 files, all passing                                                                                                                    | `npm test`                                                                          | [RESULTS.md](RESULTS.md)                                                           |
| Playwright                                    | 78 tests (10 lesson flows + 68 axe scans), 0 failed, 0 flaky                                                                                          | `npx playwright test`, desktop 1280x800 and Pixel 7 viewports, Chrome only          | [docs/metrics-playwright.json](docs/metrics-playwright.json)                       |
| Coverage (v8, Vitest only)                    | lines 94.1%, statements 92.4%, functions 89.7%, branches 84.7%                                                                                        | `npm run test:coverage`                                                             | [docs/metrics-coverage-summary.json](docs/metrics-coverage-summary.json)           |
| Accessibility                                 | 0 axe-core violations in 68 scans: 16 chapters × light/dark × desktop/mobile, plus 4 other views. WCAG 2.0/2.1/2.2 A and AA rules plus best practices | `npm run e2e:axe`                                                                   | [e2e/axe.spec.ts](e2e/axe.spec.ts)                                                 |
| Initial JS (entry chunk, gzip)                | 254,830 B → 69,667 B, **−72.7%**                                                                                                                      | `npm run build && npm run bundle:size`, before at commit `ef0a2b0`                  | [before](docs/metrics-bundle-before.json), [after](docs/metrics-bundle-after.json) |
| JS until a first lesson is interactive (gzip) | 254,830 B → 224,241 B, **−12.0%**                                                                                                                     | `node scripts/first-load-js.mjs` in real Chrome                                     | [docs/metrics-first-lesson-js.json](docs/metrics-first-lesson-js.json)             |
| Lighthouse, median of 5                       | mobile 97 / 100 / 100 / 100, desktop 100 / 100 / 100 / 100 (performance / accessibility / best practices / SEO)                                       | `node scripts/lighthouse-local.mjs 5` on the built `dist/` served locally with gzip | [docs/metrics-lighthouse-local.json](docs/metrics-lighthouse-local.json)           |

Notes on these numbers:

- **The 72.7% is for the entry chunk only.** A learner who opens a lesson still downloads that module and the lesson/canvas chunk, so the saving to a first interactive lesson is 12%. Total JS across all chunks grew to 296,275 B gzip because there is one more module.
- **The axe suite found real problems, and they were fixed rather than excluded.** On the first run, 62 of the 64 chapter scans failed. The issues were duplicate unlabeled landmarks, an `aria-label` that did not contain the visible text, a skipped heading level, a scroll region that keyboard users could not focus, and state colours with too little contrast.
- **Lighthouse ran on localhost, not on a deployed URL.**
- Before/after details and the full metric table are in [RESULTS.md](RESULTS.md).

## Quickstart

Node 24 (see `.nvmrc`) and npm.

```bash
npm install
npm run dev            # Vite dev server, usually http://localhost:5173
```

Production build and bundle checks:

```bash
npm run build && npm run bundle:check
npm run analyze        # writes a bundle treemap to docs/bundle-treemap.html
```

No environment variables are needed.

## Tests

```bash
npm test               # Vitest: 151 tests, 20 files (about 4 s)
npm run test:coverage  # v8 coverage, thresholds enforced in vite.config.ts
npm run e2e            # Playwright: builds, serves dist/, desktop + mobile (78 tests)
npm run e2e:axe        # only the axe-core scans
npm run typecheck && npm run lint && npm run format:check
```

Vitest covers engine determinism, store transitions, progress and the review queue, the lazy module registry and every interaction component. It also checks the outcome of every Applied AI variant and runs a full `App` render. A content-integrity test checks all three modules: every concept, scenario, edge and check reference resolves, and every parameter combination has an authored variant.
Playwright runs one lesson per module end to end (predict, run, break, answer a check, complete, reload). Locally it uses the installed Google Chrome; with `CI=true` it uses Playwright's Chromium.

## Tech stack

| Area                          | Tools                                                                                           |
| ----------------------------- | ----------------------------------------------------------------------------------------------- |
| UI                            | React 19, TypeScript, Tailwind CSS 4, React Flow (`@xyflow/react`), framer-motion, lucide-react |
| State                         | Zustand                                                                                         |
| Build                         | Vite, rollup-plugin-visualizer                                                                  |
| Testing                       | Vitest, Testing Library, v8 coverage, Playwright, `@axe-core/playwright`, Lighthouse            |
| Quality                       | oxlint, Prettier, `tsc` typecheck                                                               |
| Deploy config (unused so far) | `vercel.json`, GitHub Actions workflow, Lighthouse CI (`lighthouserc.json`)                     |

## Limitations

- **Not deployed.** There is no live URL.
- **CI passes, but the reported numbers are local.** [.github/workflows/ci.yml](.github/workflows/ci.yml) runs lint, format, typecheck, coverage, build, bundle budget, Playwright with axe, and Lighthouse CI budgets, and all of them pass on GitHub Actions. The Lighthouse scores and test counts above were measured locally.
- **The AI numbers are illustrative.** Figures inside the Applied AI simulations (accuracy percentages, token counts, timeouts) are fixed values written into the content, not measurements of a real RAG, agent or eval system.
- **The accessibility checks are automated only.** No manual screen-reader audit has been done. Playwright ran only in Chrome, not Firefox or WebKit.
- **Branch coverage is 84.7%,** lower than line coverage.
- Later Foundations chapters and the System Design chapters use shorter simulations (3–4 steps per variant) than chapters 1–3.
- **No learner pilot has been run,** so the repo makes no claim about learning outcomes.

## Repository layout

```
src/content/        modules, concepts, lessons and knowledge checks as typed data; lazy registry
src/simulation/     engine.ts (pure state machine), Zustand store, scenarios/ per chapter
src/progress/       progress tracking, review queue, Markdown session summary
src/components/     canvas (React Flow), controls, inspector, interactions, lessons, layout, session
e2e/                Playwright lesson flows and axe scans
scripts/            content stats, bundle size, first-lesson JS, local Lighthouse, screenshots
docs/               committed metric outputs and screenshots
```

To add a module: put its metadata in `src/content/moduleMeta.ts`, write its concepts, lessons and scenarios as
data, and register a loader in `src/content/registry.ts`. The content-integrity test then checks it automatically.
