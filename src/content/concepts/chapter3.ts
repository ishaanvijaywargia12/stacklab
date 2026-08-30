import type { Concept } from "@/types/content";

export const chapter3Concepts: Concept[] = [
  {
    id: "inMemoryVsPersistent",
    name: "In-memory versus persistent data",
    category: "Databases",
    oneLiner:
      "In-memory data disappears when the process restarts; persistent data survives it.",
    simple: {
      explanation:
        "If you keep notes in a plain JavaScript array in the server's memory, restarting the server wipes them out — nothing was actually saved anywhere durable.",
      analogy:
        "In-memory is like writing on a whiteboard; persistent storage is like writing in a notebook you can close and reopen.",
      example:
        "A note stored only in a variable disappears the moment the server process restarts.",
    },
    technical: {
      explanation:
        "In-memory storage lives in RAM and is scoped to a running process. Persistent storage is written to disk (or a durable managed service) and survives process restarts, crashes, and deploys.",
      failureBehavior:
        "A server that only holds state in memory loses all of it on crash, restart, or redeploy — and cannot share that state across multiple server instances.",
    },
    relatedConceptIds: ["database"],
    resources: [
      {
        label: "PostgreSQL: Durability (WAL)",
        url: "https://www.postgresql.org/docs/current/wal-intro.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "database",
    name: "Database",
    category: "Databases",
    oneLiner:
      "A database is a dedicated system for storing data durably and letting you query it reliably.",
    simple: {
      explanation:
        "A database is where an app actually keeps its data long-term, in a way built specifically for storing, finding, and updating it safely.",
      example:
        "Every note you create gets written into a database instead of just a server's memory.",
    },
    technical: {
      explanation:
        'A database provides durable storage plus a query interface, and typically guarantees like atomicity and consistency for writes. Choosing a database is choosing a set of guarantees and access patterns, not just "a place to put data."',
    },
    componentKind: "database",
    responsibility: "Durably store data and answer queries about it.",
    whyIntroduced:
      "The app needs notes to survive a server restart and be shared across multiple server instances — memory alone can't do either.",
    input: "Queries (reads) and writes (creates/updates/deletes)",
    output: "Query results, or confirmation/rejection of a write",
    whereItRuns:
      "A separate process, often on separate infrastructure from the application server.",
    toolExamples: [
      {
        name: "PostgreSQL",
        category: "Relational database",
        problemSolved:
          "General-purpose durable, transactional, queryable storage.",
        alternative: "MySQL, SQLite for small/local use.",
        whyNotAlwaysRequired:
          "A read-only static site or a purely client-side tool may need no database at all.",
      },
    ],
    commonFailure:
      "Treating the database as infinitely fast — every query still costs real I/O and network time.",
    relatedConceptIds: ["relationalDatabase", "table", "query"],
    resources: [
      {
        label: "PostgreSQL Documentation",
        url: "https://www.postgresql.org/docs/current/index.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "relationalDatabase",
    name: "Relational database",
    category: "Databases",
    oneLiner:
      "A relational database organizes data into tables with rows and columns, and lets you define relationships between them.",
    simple: {
      explanation:
        "Think of a relational database as a set of well-structured spreadsheets that can reference each other, with strict rules about what data is allowed in each column.",
      example:
        'A "notes" table and a "users" table, where each note references which user owns it.',
    },
    technical: {
      explanation:
        "Relational databases enforce a schema, support SQL for querying, and provide ACID transactions. Relationships between tables are expressed with foreign keys, enabling joins across related data.",
      tradeoffs: [
        "A strict schema catches data-shape mistakes early, but changing that schema later requires an explicit migration.",
      ],
    },
    relatedConceptIds: ["table", "sqlVsNoSql", "foreignKey"],
    resources: [
      {
        label: "PostgreSQL: Concepts",
        url: "https://www.postgresql.org/docs/current/tutorial-concepts.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "table",
    name: "Table",
    category: "Databases",
    oneLiner:
      "A table holds a collection of records that share the same structure.",
    simple: {
      explanation:
        "A table is like one spreadsheet: every row in it has the same set of columns.",
      example:
        'A "notes" table where every row has id, title, content, and created_at.',
    },
    technical: {
      explanation:
        "A table defines a fixed schema (column names and types) that every row must conform to in a relational database.",
    },
    relatedConceptIds: ["row", "column", "relationalDatabase"],
    resources: [
      {
        label: "PostgreSQL: CREATE TABLE",
        url: "https://www.postgresql.org/docs/current/sql-createtable.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "row",
    name: "Row",
    category: "Databases",
    oneLiner: "A row is one single record in a table.",
    simple: {
      explanation:
        "One row is one note, one user, one thing — a single entry in the table.",
      example: 'The row {id: 1, title: "Groceries", content: "Milk, eggs"}.',
    },
    technical: {
      explanation:
        "A row is a tuple of values, one per column, uniquely identifiable (usually via a primary key).",
    },
    relatedConceptIds: ["table", "column", "primaryKey"],
    resources: [
      {
        label: "PostgreSQL: Concepts",
        url: "https://www.postgresql.org/docs/current/tutorial-concepts.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "column",
    name: "Column",
    category: "Databases",
    oneLiner:
      "A column is one named, typed field shared by every row in a table.",
    simple: {
      explanation:
        'A column is one piece of information every row has, like "title" or "created_at."',
      example: 'The "title" column holds text for every note.',
    },
    technical: {
      explanation:
        "A column has a defined data type (e.g. TEXT, INTEGER, TIMESTAMP) and constraints (NOT NULL, UNIQUE, etc.) enforced by the database on every write.",
    },
    relatedConceptIds: ["table", "row"],
    resources: [
      {
        label: "PostgreSQL: Data types",
        url: "https://www.postgresql.org/docs/current/datatype.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "primaryKey",
    name: "Primary key",
    category: "Databases",
    oneLiner:
      "A primary key is the column (or columns) that uniquely identifies each row.",
    simple: {
      explanation:
        "It's the ID that makes sure no two rows are mixed up — every row's primary key value is unique.",
      example: 'Every note has a unique "id" column as its primary key.',
    },
    technical: {
      explanation:
        "The database enforces uniqueness and non-null-ness of the primary key automatically, and typically builds an index on it for fast lookups by that key.",
      failureBehavior:
        "Inserting a duplicate primary key value is rejected by the database, not silently allowed.",
    },
    relatedConceptIds: ["row", "foreignKey", "index"],
    resources: [
      {
        label: "PostgreSQL: Constraints",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "foreignKey",
    name: "Foreign key",
    category: "Databases",
    oneLiner:
      "A foreign key is a column that references another table's primary key, linking related records.",
    simple: {
      explanation:
        "A foreign key is how one table points to a row in another table — like a note pointing to the user who owns it.",
      example:
        'A note\'s "user_id" column references a row in the "users" table.',
    },
    technical: {
      explanation:
        "A foreign key constraint prevents inserting a reference to a row that doesn't exist, and controls what happens when the referenced row is deleted (restrict, cascade, set null).",
      failureBehavior:
        "Without foreign key constraints, orphaned references (pointing to deleted rows) can silently accumulate.",
    },
    relatedConceptIds: ["primaryKey", "relationalDatabase"],
    resources: [
      {
        label: "PostgreSQL: Foreign keys",
        url: "https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "index",
    name: "Index",
    category: "Databases",
    oneLiner:
      "An index is a separate structure that lets the database find matching rows without scanning the whole table.",
    simple: {
      explanation:
        "An index is like a book's index page: instead of reading every page to find a topic, you look it up and jump straight there.",
      analogy:
        'A phone book sorted by last name lets you find "Smith" instantly instead of reading every entry.',
      example:
        'An index on the "title" column lets the database find a note by title without checking every row.',
    },
    technical: {
      explanation:
        "An index (commonly a B-tree) trades write cost and storage space for read speed: writes must also update the index, and the index itself takes disk space, but matching reads can skip most of the table.",
      tradeoffs: [
        'Indexing every column "just in case" slows down writes and wastes space — index the columns your real queries actually filter or sort by.',
      ],
      failureBehavior:
        'A query that filters on a non-indexed column falls back to scanning every row (a "full table scan"), which gets slower as the table grows.',
    },
    whenUnnecessary:
      "A tiny table, or a column that's rarely queried against, usually doesn't need its own index.",
    relatedConceptIds: ["query", "primaryKey"],
    resources: [
      {
        label: "PostgreSQL: Indexes",
        url: "https://www.postgresql.org/docs/current/indexes.html",
        source: "PostgreSQL Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "What is a database index, and what does it cost you?",
      scenarioQuestion:
        "A query that used to be fast has become slow as a table grew to millions of rows. What would you check first?",
      commonWeakAnswer:
        '"Add more indexes everywhere" without diagnosing which query and which column.',
      strongAnswerPoints: [
        "Check whether the slow query's filter/sort columns are indexed",
        "Use the database's query planner (e.g. EXPLAIN) to confirm a full scan is happening",
        "Weigh the write-cost tradeoff before adding a new index",
      ],
    },
  },
  {
    id: "query",
    name: "Query",
    category: "Databases",
    oneLiner:
      "A query is a request to the database to read or change data matching some condition.",
    simple: {
      explanation:
        'A query is how you ask the database a question, like "give me all notes created today."',
      example: "SELECT * FROM notes WHERE created_at > '2026-01-01';",
    },
    technical: {
      explanation:
        "Queries are typically written in SQL for relational databases. The database's query planner decides how to execute a query (e.g. index lookup vs. full scan) based on statistics about the data.",
    },
    relatedConceptIds: ["index", "database"],
    resources: [
      {
        label: "PostgreSQL: Queries",
        url: "https://www.postgresql.org/docs/current/queries.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "transaction",
    name: "Transaction",
    category: "Databases",
    oneLiner:
      "A transaction groups multiple database operations so they all succeed together or all fail together.",
    simple: {
      explanation:
        "If saving a note involves two steps, a transaction makes sure both happen, or neither does — never a half-finished state.",
      analogy:
        "Like transferring money between two bank accounts: you never want the money removed from one without arriving in the other.",
      example:
        'Creating a note and updating a "note count" together, atomically.',
    },
    technical: {
      explanation:
        "Transactions provide ACID guarantees: Atomicity (all-or-nothing), Consistency (valid state to valid state), Isolation (concurrent transactions don't corrupt each other's view), Durability (once committed, it survives a crash).",
      failureBehavior:
        "Without a transaction, a crash partway through a multi-step write can leave data in an inconsistent, half-applied state.",
    },
    relatedConceptIds: ["database"],
    resources: [
      {
        label: "PostgreSQL: Transactions",
        url: "https://www.postgresql.org/docs/current/tutorial-transactions.html",
        source: "PostgreSQL Docs",
      },
    ],
  },
  {
    id: "sqlVsNoSql",
    name: "SQL versus NoSQL",
    category: "Databases",
    oneLiner:
      "SQL databases enforce a fixed schema and relationships; NoSQL databases trade some of that structure for flexibility or a specific access pattern.",
    simple: {
      explanation:
        "SQL databases want your data pre-organized into consistent tables. NoSQL databases are more flexible about shape, often at the cost of some of the guarantees SQL databases give you.",
      example:
        "A relational database stores notes in a strict table; a document database could store each note as a flexible JSON-like document.",
    },
    technical: {
      explanation:
        '"NoSQL" is an umbrella covering document stores, key-value stores, wide-column stores, and graph databases — each optimized for different access patterns, not a single alternative to SQL. The right choice depends on your query patterns and consistency needs, not on which is newer.',
      tradeoffs: [
        "Relational databases give strong consistency and rich querying by default; many NoSQL databases trade some of that for horizontal write scalability or schema flexibility.",
      ],
    },
    whenUnnecessary:
      "Most ordinary applications are well served by a relational database and never need a specialized NoSQL store.",
    relatedConceptIds: ["relationalDatabase"],
    resources: [
      {
        label: "PostgreSQL: JSON support (structured flexibility in SQL)",
        url: "https://www.postgresql.org/docs/current/datatype-json.html",
        source: "PostgreSQL Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "When might you choose a NoSQL database over a relational one?",
      scenarioQuestion:
        'A teammate suggests switching to a NoSQL database "because it\'s more scalable." How would you respond?',
      commonWeakAnswer:
        '"NoSQL is always more scalable" as an unqualified fact.',
      strongAnswerPoints: [
        "Scalability depends on the actual access pattern and data shape, not the SQL/NoSQL label",
        "Relational databases can scale a long way for most applications",
        "The decision should follow from concrete query and consistency requirements, not a general reputation",
      ],
    },
  },
  {
    id: "connectionPooling",
    name: "Connection pooling",
    category: "Databases",
    oneLiner:
      "A connection pool keeps a small set of database connections open and reused, instead of opening and closing a new one for every request.",
    simple: {
      explanation:
        "Opening a fresh database connection is surprisingly slow and expensive to do for every single request. A connection pool keeps a handful of connections open ahead of time and hands them out and takes them back as requests need them.",
      analogy:
        "Like a shared pool of taxis waiting at a stand, instead of building a brand-new car from scratch every time someone needs a ride.",
      example:
        "The backend keeps 10 open connections to the database and borrows one for each incoming request, returning it when done.",
    },
    technical: {
      explanation:
        "Establishing a new database connection involves a TCP handshake, authentication, and session setup on the database side — real, measurable overhead if repeated per request. A connection pool amortizes that cost by maintaining a fixed (or bounded, elastically-sized) set of live connections that requests borrow and return.",
      dataFlow:
        "Request arrives → application borrows an idle connection from the pool (or waits/queues if none are free) → query runs on that connection → connection is returned to the pool, not closed.",
      tradeoffs: [
        "A pool sized too small causes requests to queue waiting for a free connection under load; sized too large, it can overwhelm the database, which itself has a maximum connection limit.",
      ],
      failureBehavior:
        "If the pool is exhausted (every connection is busy) and the wait queue is also full, new requests fail or time out even though the database itself may have spare capacity — the bottleneck is the pool's size, not the database.",
    },
    whenUnnecessary:
      "A short-lived script or a serverless function that makes one query and exits gets little benefit from maintaining a pool across invocations it won't reuse.",
    commonFailure:
      "Forgetting to return a borrowed connection to the pool (a connection leak), which slowly exhausts the pool until the application can no longer serve any database-backed request.",
    relatedConceptIds: ["database", "backend", "horizontalScaling"],
    resources: [
      {
        label: "PostgreSQL: Connection pooling",
        url: "https://www.postgresql.org/docs/current/runtime-config-connection.html",
        source: "PostgreSQL Docs",
      },
    ],
    interview: {
      foundationalQuestion:
        "Why is opening a new database connection per request considered expensive?",
      scenarioQuestion:
        "After scaling from 3 to 15 backend instances, the database starts rejecting connections with 'too many clients.' What's the likely cause?",
      commonWeakAnswer:
        '"The database needs more resources" without considering connection limits.',
      strongAnswerPoints: [
        "Each instance likely opens its own connection pool, and 15 instances × a pool size per instance can exceed the database's max connection limit",
        "The fix is usually reducing per-instance pool size, or introducing a shared external connection pooler in front of the database",
        "This is a direct consequence of horizontal scaling that's easy to overlook until it's hit in production",
      ],
    },
  },
];
