import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Frontend form",
    position: { x: 20, y: 160 },
    conceptId: "frontend",
  },
  {
    id: "controller",
    kind: "controller",
    label: "Controller",
    position: { x: 260, y: 160 },
    conceptId: "controller",
  },
  {
    id: "service",
    kind: "service",
    label: "Service",
    position: { x: 480, y: 160 },
    conceptId: "service",
  },
  {
    id: "repository",
    kind: "repository",
    label: "Repository",
    position: { x: 700, y: 160 },
    conceptId: "repository",
  },
  {
    id: "database",
    kind: "database",
    label: "Database",
    position: { x: 920, y: 160 },
    conceptId: "database",
  },
];

const edges: SimulationScenario["edges"] = [
  {
    id: "client-controller",
    from: "client",
    to: "controller",
    label: "POST /api/notes",
  },
  {
    id: "controller-service",
    from: "controller",
    to: "service",
    label: "create(note)",
  },
  {
    id: "service-repository",
    from: "service",
    to: "repository",
    label: "save(note)",
  },
  {
    id: "repository-database",
    from: "repository",
    to: "database",
    label: "INSERT",
  },
  {
    id: "database-repository",
    from: "database",
    to: "repository",
    label: "row",
  },
  {
    id: "repository-service",
    from: "repository",
    to: "service",
    label: "saved note",
  },
  {
    id: "service-controller",
    from: "service",
    to: "controller",
    label: "result",
  },
  {
    id: "controller-client",
    from: "controller",
    to: "client",
    label: "201 Created",
  },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

const validSteps: SimulationStep[] = [
  s(
    {
      narration:
        "The learner submits the note form with a title and content filled in.",
      componentStates: { client: "active" },
      activeEvents: [],
      logLine: 'Form submitted: { title: "Groceries", content: "Milk, eggs" }',
    },
    0,
  ),
  s(
    {
      narration:
        "The frontend sends a POST request with the note data as a JSON body.",
      componentStates: { client: "waiting", controller: "waiting" },
      activeEvents: [
        {
          id: "e1",
          label: "POST /api/notes",
          kind: "http-request",
          edgeId: "client-controller",
          detail: { title: "Groceries", content: "Milk, eggs" },
        },
      ],
      logLine:
        'POST /api/notes { "title": "Groceries", "content": "Milk, eggs" }',
      highlightConceptId: "json",
    },
    1,
  ),
  s(
    {
      narration:
        "The controller validates the shape of the request and hands off to the service.",
      componentStates: { controller: "success", service: "waiting" },
      activeEvents: [
        {
          id: "e2",
          label: "create(note)",
          kind: "http-request",
          edgeId: "controller-service",
          detail: { title: "Groceries" },
        },
      ],
      logLine:
        "Controller: validated request shape, calling NoteService.create()",
      highlightConceptId: "validation",
    },
    2,
  ),
  s(
    {
      narration:
        "The service applies business rules (e.g. title must not be empty) and asks the repository to persist the note.",
      componentStates: { service: "success", repository: "waiting" },
      activeEvents: [
        {
          id: "e3",
          label: "save(note)",
          kind: "http-request",
          edgeId: "service-repository",
          detail: { title: "Groceries" },
        },
      ],
      logLine: "Service: business rules passed, calling NoteRepository.save()",
    },
    3,
  ),
  s(
    {
      narration: "The repository issues an INSERT to the database.",
      componentStates: { repository: "success", database: "waiting" },
      activeEvents: [
        {
          id: "e4",
          label: "INSERT INTO notes",
          kind: "db-query",
          edgeId: "repository-database",
          detail: { sql: "INSERT INTO notes (title, content) VALUES (?, ?)" },
        },
      ],
      logLine: "INSERT INTO notes (title, content) VALUES ($1, $2)",
      highlightConceptId: "query",
    },
    4,
  ),
  s(
    {
      narration:
        "The database confirms the insert and returns the new row, including its generated id.",
      componentStates: { database: "success", repository: "success" },
      activeEvents: [
        {
          id: "e5",
          label: "row { id: 42 }",
          kind: "db-query",
          edgeId: "database-repository",
          detail: { id: 42 },
        },
      ],
      logLine:
        'Row created: { id: 42, title: "Groceries", content: "Milk, eggs" }',
    },
    5,
  ),
  s(
    {
      narration:
        "The saved note travels back up through the service and controller.",
      componentStates: {
        repository: "success",
        service: "success",
        controller: "success",
      },
      activeEvents: [
        {
          id: "e6",
          label: "saved note",
          kind: "http-response",
          edgeId: "repository-service",
          detail: { id: 42 },
        },
      ],
      logLine: "Repository → Service: note saved",
    },
    6,
  ),
  s(
    {
      narration:
        "The controller responds with 201 Created and the new note as JSON.",
      componentStates: { controller: "success", client: "success" },
      activeEvents: [
        {
          id: "e7",
          label: "201 Created",
          kind: "http-response",
          edgeId: "controller-client",
          detail: { status: 201, id: 42 },
        },
      ],
      logLine:
        'HTTP/1.1 201 Created { "id": 42, "title": "Groceries", "content": "Milk, eggs" }',
      highlightConceptId: "statusCodes",
    },
    7,
  ),
];

const invalidSteps: SimulationStep[] = [
  s(
    {
      narration: "The learner submits the note form with an empty title.",
      componentStates: { client: "active" },
      activeEvents: [],
      logLine: 'Form submitted: { title: "", content: "Milk, eggs" }',
    },
    0,
  ),
  s(
    {
      narration:
        "The frontend sends the request anyway — client-side validation can always be bypassed, so the server must decide for itself.",
      componentStates: { client: "waiting", controller: "waiting" },
      activeEvents: [
        {
          id: "e1i",
          label: "POST /api/notes",
          kind: "http-request",
          edgeId: "client-controller",
          detail: { title: "", content: "Milk, eggs" },
        },
      ],
      logLine: 'POST /api/notes { "title": "", "content": "Milk, eggs" }',
    },
    1,
  ),
  s(
    {
      narration:
        "The controller (or service) validates the data and rejects it — an empty title is not allowed. The request never reaches the repository or database.",
      componentStates: {
        controller: "warning",
        service: "bypassed",
        repository: "bypassed",
        database: "bypassed",
      },
      activeEvents: [],
      logLine: "Validation failed: title must not be empty",
      highlightConceptId: "validation",
    },
    2,
  ),
  s(
    {
      narration:
        "The controller responds with 400 Bad Request instead of creating anything.",
      componentStates: { controller: "warning", client: "warning" },
      activeEvents: [
        {
          id: "e2i",
          label: "400 Bad Request",
          kind: "http-response",
          edgeId: "controller-client",
          detail: { status: 400, error: "title is required" },
        },
      ],
      logLine: 'HTTP/1.1 400 Bad Request { "error": "title is required" }',
      highlightConceptId: "statusCodes",
    },
    3,
  ),
];

export const chapter2Scenario: SimulationScenario = {
  id: "chapter2-create-note",
  title: "Creating a note through the layers",
  components,
  edges,
  parameters: [
    {
      id: "title",
      label: "Note title",
      kind: "toggle",
      defaultValue: "valid",
      options: [
        { value: "valid", label: "Filled in" },
        { value: "empty", label: "Left empty" },
      ],
    },
  ],
  defaultVariantKey: "valid",
  variants: {
    valid: {
      id: "valid",
      label: "Valid title",
      description:
        "A well-formed note flows through every layer to the database.",
      steps: validSteps,
    },
    empty: {
      id: "empty",
      label: "Empty title",
      description:
        "Server-side validation rejects the request before it reaches the database.",
      steps: invalidSteps,
    },
  },
};
