import type { Chapter } from "@/types/content";

export const chapter3: Chapter = {
  id: "chapter-3",
  number: 3,
  title: "Persistent data",
  summary:
    "The notes app can accept and store notes now — but does that storage actually survive? This chapter puts memory-only storage next to a real database.",
  introducesComponents: ["database"],
  lessons: [
    {
      id: "ch3-lesson-1",
      title: "Memory disappears; a database doesn't",
      motivation:
        "A note was created, and it showed up right away. But will it still be there after the server restarts?",
      conceptIds: [
        "inMemoryVsPersistent",
        "database",
        "relationalDatabase",
        "table",
        "row",
        "column",
        "primaryKey",
        "foreignKey",
        "index",
        "query",
        "transaction",
        "sqlVsNoSql",
        "connectionPooling",
      ],
      scenario: {
        id: "ch3-scenario-1",
        title: "Persisting notes",
        description:
          'Toggle between in-memory storage and a real database, then restart the server. Toggle indexing to see the difference in a simplified "rows scanned" estimate.',
        simulationId: "chapter3-persistence",
      },
      knowledgeChecks: [
        {
          id: "ch3-kc-predict",
          kind: "predict",
          prompt:
            "You create three notes, then the server restarts. Storage is in-memory only. What do you see afterward?",
          conceptIds: ["inMemoryVsPersistent"],
          options: [
            {
              id: "a",
              label: "All three notes are gone",
              correct: true,
              feedback:
                "Correct. In-memory data lives only inside the running process — restarting the process discards it entirely.",
            },
            {
              id: "b",
              label: "The notes are still there, just slower to load",
              correct: false,
              feedback:
                "Restarting doesn't just slow memory down — it clears it. There's no partial survival.",
            },
            {
              id: "c",
              label: "Only the most recent note survives",
              correct: false,
              feedback:
                'Memory doesn\'t selectively keep "recent" data across a restart — the whole process, and everything in it, is gone.',
            },
          ],
        },
        {
          id: "ch3-kc-label",
          kind: "label",
          prompt: "Label each part of this table structure.",
          conceptIds: ["table", "row", "column", "primaryKey"],
          left: [
            { id: "l1", label: 'The whole "notes" structure' },
            { id: "l2", label: "One single note entry" },
            { id: "l3", label: 'The "title" field shared by every note' },
            { id: "l4", label: 'The unique "id" identifying each note' },
          ],
          right: [
            { id: "table", label: "Table" },
            { id: "row", label: "Row" },
            { id: "column", label: "Column" },
            { id: "primaryKey", label: "Primary key" },
          ],
          answer: { l1: "table", l2: "row", l3: "column", l4: "primaryKey" },
        },
        {
          id: "ch3-kc-compare",
          kind: "compare",
          prompt:
            "A table has 50,000 notes and users frequently search by title. Which change most directly speeds that search up?",
          conceptIds: ["index"],
          options: [
            {
              id: "a",
              label: "Adding an index on the title column",
              correct: true,
              feedback:
                "Correct. An index lets the database jump close to matching rows instead of scanning all 50,000.",
            },
            {
              id: "b",
              label: "Adding more columns to the table",
              correct: false,
              feedback:
                "More columns don't speed up a search on an existing column — they're unrelated to how title lookups are found.",
            },
          ],
        },
        {
          id: "ch3-kc-pooling",
          kind: "selectRecovery",
          prompt:
            "The backend scales from 3 to 15 instances, and the database starts rejecting new connections with a 'too many clients' error even though its CPU is nearly idle. What's the appropriate fix?",
          conceptIds: ["connectionPooling"],
          options: [
            {
              id: "a",
              label: "Give the database more CPU and memory",
              correct: false,
              feedback:
                "The database isn't struggling to do work — it's out of available connection slots. More compute doesn't create more connection capacity by itself.",
            },
            {
              id: "b",
              label:
                "Reduce each instance's connection pool size, or add a shared external connection pooler",
              correct: true,
              feedback:
                "Correct. 15 instances each opening their own pool can multiply out past the database's max-connections limit — the fix targets connection count, not raw compute.",
            },
          ],
        },
        {
          id: "ch3-kc-explain",
          kind: "explain",
          prompt:
            "In your own words, explain the cost of adding a database index — it isn't free.",
          conceptIds: ["index"],
          guidance:
            "Think about what has to happen on every write, not just reads.",
          modelAnswerPoints: [
            "Every write (insert/update/delete) on an indexed column must also update the index, not just the table",
            "The index itself takes additional disk space",
            "Indexing columns that are rarely queried adds this cost without a matching read benefit",
          ],
        },
      ],
    },
  ],
};
