import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Uploader",
    position: { x: 20, y: 60 },
    conceptId: "uploadFlow",
  },
  {
    id: "clientFar",
    kind: "client",
    label: "Distant viewer",
    position: { x: 20, y: 300 },
    conceptId: "downloadFlow",
  },
  {
    id: "backend",
    kind: "server",
    label: "Backend",
    position: { x: 280, y: 60 },
    conceptId: "backend",
  },
  {
    id: "storage",
    kind: "objectStorage",
    label: "Object storage",
    position: { x: 560, y: 180 },
    conceptId: "objectStorage",
  },
  {
    id: "cdn",
    kind: "cdn",
    label: "CDN edge",
    position: { x: 280, y: 300 },
    conceptId: "cdn",
  },
];

const edges: SimulationScenario["edges"] = [
  {
    id: "client-backend",
    from: "client",
    to: "backend",
    label: "upload image",
  },
  { id: "backend-storage", from: "backend", to: "storage", label: "store" },
  {
    id: "far-backend",
    from: "clientFar",
    to: "backend",
    label: "request image",
  },
  { id: "far-cdn", from: "clientFar", to: "cdn", label: "request image" },
  {
    id: "cdn-storage",
    from: "cdn",
    to: "storage",
    label: "origin fetch (miss)",
  },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const upload: SimulationStep[] = [
  s(
    {
      narration: "A user attaches an image to a note and uploads it.",
      componentStates: { client: "active", backend: "waiting" },
      activeEvents: [
        {
          id: "e1",
          label: "upload image",
          kind: "file-transfer",
          edgeId: "client-backend",
          detail: { sizeKb: 850 },
        },
      ],
      logLine: "POST /notes/42/image (850 KB)",
    },
    0,
  ),
  s(
    {
      narration:
        "The backend stores the file in object storage — not the database, and not its own local disk.",
      componentStates: { backend: "success", storage: "success" },
      activeEvents: [
        {
          id: "e2",
          label: "store",
          kind: "file-transfer",
          edgeId: "backend-storage",
          detail: {},
        },
      ],
      logLine: "Image stored at key notes/42/image.jpg",
      highlightConceptId: "objectStorage",
    },
    1,
  ),
];

const viewFarNoCdn: SimulationStep[] = [
  s(
    {
      narration:
        "A user on the other side of the world views the note and requests its image.",
      componentStates: { clientFar: "active" },
      activeEvents: [],
      logLine: "GET image, requested from a distant region",
    },
    0,
  ),
  s(
    {
      narration:
        "With no CDN, every request goes all the way back to wherever the backend/origin actually is — physical distance adds real, unavoidable latency.",
      componentStates: { backend: "waiting" },
      activeEvents: [
        {
          id: "e1n",
          label: "request image (long haul)",
          kind: "file-transfer",
          edgeId: "far-backend",
          detail: {},
        },
      ],
      logLine:
        "Image served directly by origin — 480ms (educational estimate for a long-distance round trip)",
      metrics: { latencyMs: 480 },
      highlightConceptId: "latency",
    },
    1,
  ),
];

const viewFarWithCdn: SimulationStep[] = [
  s(
    {
      narration:
        "The same distant user requests the image, but now there's a CDN edge location near them.",
      componentStates: { clientFar: "active" },
      activeEvents: [],
      logLine: "GET image, requested from a distant region",
    },
    0,
  ),
  s(
    {
      narration:
        "The first time, the edge doesn't have it yet (a miss) and fetches from origin once.",
      componentStates: { cdn: "warning", storage: "waiting" },
      activeEvents: [
        {
          id: "e1c",
          label: "origin fetch (miss)",
          kind: "file-transfer",
          edgeId: "cdn-storage",
          detail: {},
        },
      ],
      logLine: "CDN edge MISS — fetching from object storage once",
      highlightConceptId: "origin",
    },
    1,
  ),
  s(
    {
      narration:
        "Every subsequent request — from this user or anyone else nearby — is served straight from the nearby edge.",
      componentStates: { cdn: "success", storage: "success" },
      activeEvents: [
        {
          id: "e2c",
          label: "served from edge",
          kind: "file-transfer",
          edgeId: "far-cdn",
          detail: {},
        },
      ],
      logLine:
        "Image served from nearby edge — 35ms (educational estimate, not a universal number)",
      metrics: { latencyMs: 35 },
      highlightConceptId: "cdn",
    },
    2,
  ),
];

export const chapter7Scenario: SimulationScenario = {
  id: "chapter7-cdn",
  title: "Uploading and delivering an image",
  components,
  edges,
  parameters: [
    {
      id: "path",
      label: "Scenario",
      kind: "select",
      defaultValue: "upload",
      options: [
        { value: "upload", label: "Upload the image" },
        { value: "viewNoCdn", label: "View from far away (no CDN)" },
        { value: "viewWithCdn", label: "View from far away (with CDN)" },
      ],
    },
  ],
  defaultVariantKey: "upload",
  variants: {
    upload: {
      id: "upload",
      label: "Upload flow",
      description:
        "The image is stored in object storage, not the database or a single server's disk.",
      steps: upload,
    },
    viewNoCdn: {
      id: "viewNoCdn",
      label: "View, no CDN",
      description:
        "Every distant viewer pays the full round trip to the origin.",
      steps: viewFarNoCdn,
    },
    viewWithCdn: {
      id: "viewWithCdn",
      label: "View, with CDN",
      description:
        "A CDN edge caches the image close to distant viewers after the first fetch.",
      steps: viewFarWithCdn,
    },
  },
};
