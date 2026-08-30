import type { SimulationScenario, SimulationStep } from "@/types/simulation";

const components: SimulationScenario["components"] = [
  {
    id: "client",
    kind: "client",
    label: "Browser",
    position: { x: 60, y: 160 },
    conceptId: "clientServer",
  },
  {
    id: "server",
    kind: "server",
    label: "Backend",
    position: { x: 380, y: 160 },
    conceptId: "backend",
  },
  {
    id: "database",
    kind: "database",
    label: "Database",
    position: { x: 700, y: 160 },
    conceptId: "database",
  },
];

const edges: SimulationScenario["edges"] = [
  { id: "client-server", from: "client", to: "server", label: "create note" },
  { id: "server-database", from: "server", to: "database", label: "write" },
  { id: "database-server", from: "database", to: "server", label: "ack" },
];

function s(
  partial: Omit<SimulationStep, "index">,
  index: number,
): SimulationStep {
  return { index, ...partial };
}

function memorySteps(): SimulationStep[] {
  return [
    s(
      {
        narration:
          "The learner creates a note. The backend keeps it in a plain in-memory array.",
        componentStates: { client: "active", server: "active" },
        activeEvents: [],
        logLine: 'notes.push({ id: 1, title: "Groceries" }) — in memory',
      },
      0,
    ),
    s(
      {
        narration:
          "The note appears immediately — memory reads and writes are essentially instant.",
        componentStates: { server: "success", client: "success" },
        activeEvents: [],
        logLine: "Note visible in the running process's memory",
      },
      1,
    ),
    s(
      {
        narration:
          "The server process restarts (a deploy, a crash, anything that ends the process).",
        componentStates: { server: "recovering", database: "bypassed" },
        activeEvents: [],
        logLine: "Server process restarted",
        highlightConceptId: "inMemoryVsPersistent",
      },
      2,
    ),
    s(
      {
        narration:
          "The in-memory array is gone. The note the learner created no longer exists anywhere.",
        componentStates: { server: "warning" },
        activeEvents: [],
        logLine: "GET /notes → [] (empty — nothing survived the restart)",
        highlightConceptId: "inMemoryVsPersistent",
      },
      3,
    ),
  ];
}

function databaseSteps(indexOn: boolean): SimulationStep[] {
  const scanMetric = indexOn
    ? { rowsScanned: 1, tableSize: 50000 }
    : { rowsScanned: 50000, tableSize: 50000 };
  return [
    s(
      {
        narration:
          "The learner creates a note. The backend writes it to a real database instead of memory.",
        componentStates: { client: "active", server: "active" },
        activeEvents: [],
        logLine: "INSERT INTO notes (title) VALUES ('Groceries')",
      },
      0,
    ),
    s(
      {
        narration: "The database durably writes the row and confirms.",
        componentStates: { server: "waiting", database: "success" },
        activeEvents: [
          {
            id: "e1",
            label: "INSERT",
            kind: "db-query",
            edgeId: "server-database",
            detail: { title: "Groceries" },
          },
        ],
        logLine: "Row written and durably committed",
        highlightConceptId: "transaction",
      },
      1,
    ),
    s(
      {
        narration: "The server process restarts.",
        componentStates: { server: "recovering" },
        activeEvents: [],
        logLine: "Server process restarted",
      },
      2,
    ),
    s(
      {
        narration:
          "The note is still there — the database, not the server's memory, is what actually held onto it.",
        componentStates: { server: "success", database: "success" },
        activeEvents: [],
        logLine:
          'GET /notes → [{ id: 1, title: "Groceries" }] (survived the restart)',
        highlightConceptId: "database",
      },
      3,
    ),
    s(
      {
        narration: indexOn
          ? `Educational estimate: searching by title with an index touches roughly ${scanMetric.rowsScanned} row out of ${scanMetric.tableSize} — the index jumps almost straight to it.`
          : `Educational estimate: searching by title with no index means scanning roughly all ${scanMetric.rowsScanned.toLocaleString()} rows in the table to find matches.`,
        componentStates: { database: "active" },
        activeEvents: [
          {
            id: "e2",
            label: "SELECT … WHERE title = ?",
            kind: "db-query",
            edgeId: "server-database",
            detail: { indexed: indexOn },
          },
        ],
        logLine: `SELECT * FROM notes WHERE title = 'Groceries' — ~${scanMetric.rowsScanned.toLocaleString()} rows scanned (educational estimate, not a real benchmark)`,
        metrics: {
          rowsScanned: scanMetric.rowsScanned,
          tableSize: scanMetric.tableSize,
        },
        highlightConceptId: "index",
      },
      4,
    ),
  ];
}

const memory = memorySteps();

export const chapter3Scenario: SimulationScenario = {
  id: "chapter3-persistence",
  title: "Persisting notes",
  components,
  edges,
  parameters: [
    {
      id: "storage",
      label: "Storage",
      kind: "toggle",
      defaultValue: "database",
      options: [
        { value: "memory", label: "In-memory only" },
        { value: "database", label: "Real database" },
      ],
    },
    {
      id: "index",
      label: "Index on title",
      kind: "toggle",
      defaultValue: "on",
      options: [
        { value: "on", label: "Indexed" },
        { value: "off", label: "Not indexed" },
      ],
    },
  ],
  defaultVariantKey: "database|on",
  variants: {
    "memory|on": {
      id: "memory|on",
      label: "In-memory, restart",
      description: "Notes live only in server memory.",
      steps: memory,
    },
    "memory|off": {
      id: "memory|off",
      label: "In-memory, restart",
      description: "Notes live only in server memory.",
      steps: memory,
    },
    "database|on": {
      id: "database|on",
      label: "Database, indexed",
      description:
        "Notes persist through a restart; title lookups use an index.",
      steps: databaseSteps(true),
    },
    "database|off": {
      id: "database|off",
      label: "Database, not indexed",
      description:
        "Notes persist through a restart; title lookups scan the full table.",
      steps: databaseSteps(false),
    },
  },
};
