import type { Chapter } from "@/types/content";

export const chapter2: Chapter = {
  id: "chapter-2",
  number: 2,
  title: "Frontend, backend, and APIs",
  summary:
    "The notes app needs to actually save a note somewhere real. This chapter follows one note-creation request all the way from a form to a database and back.",
  introducesComponents: ["controller", "service", "repository"],
  lessons: [
    {
      id: "ch2-lesson-1",
      title: "Follow a note from the form to the database",
      motivation:
        "Typing a note into a form does nothing on its own — something has to receive it, decide it's valid, and store it. What are those somethings?",
      conceptIds: [
        "frontend",
        "backend",
        "api",
        "endpoint",
        "json",
        "httpMethods",
        "controller",
        "service",
        "repository",
        "validation",
        "authNvsAuthZ",
        "cors",
      ],
      scenario: {
        id: "ch2-scenario-1",
        title: "Creating a note through the layers",
        description:
          "Toggle whether the note title is filled in, and watch how far the request gets.",
        simulationId: "chapter2-create-note",
      },
      knowledgeChecks: [
        {
          id: "ch2-kc-trace",
          kind: "trace",
          prompt:
            "Trace this request: order the stages a valid note-creation request actually passes through.",
          conceptIds: ["controller", "service", "repository", "database"],
          items: [
            { id: "a", label: "Frontend form" },
            { id: "b", label: "Controller" },
            { id: "c", label: "Service" },
            { id: "d", label: "Repository" },
            { id: "e", label: "Database" },
          ],
        },
        {
          id: "ch2-kc-connect",
          kind: "connect",
          prompt: "Match each layer to its actual responsibility.",
          conceptIds: ["controller", "service", "repository"],
          left: [
            { id: "controller", label: "Controller" },
            { id: "service", label: "Service" },
            { id: "repository", label: "Repository" },
          ],
          right: [
            {
              id: "r1",
              label: 'Applies business rules like "title cannot be empty"',
            },
            {
              id: "r2",
              label:
                "Translates HTTP requests into calls, and results back into HTTP responses",
            },
            {
              id: "r3",
              label: "Knows how to actually read and write the database",
            },
          ],
          answer: { controller: "r2", service: "r1", repository: "r3" },
        },
        {
          id: "ch2-kc-correct",
          kind: "correct",
          prompt:
            "A teammate says: \"We validate the title on the frontend, so the backend doesn't need to check it too.\" What's wrong with this?",
          conceptIds: ["validation"],
          flawedStatement:
            "Frontend validation alone is enough to guarantee valid data reaches the database.",
          options: [
            {
              id: "a",
              label: "Nothing — frontend validation is sufficient",
              correct: false,
              feedback:
                "Any client-side check can be bypassed by calling the API directly, so this leaves the database unprotected.",
            },
            {
              id: "b",
              label:
                "The backend must also validate, since it can't trust the client",
              correct: true,
              feedback:
                "Correct. The server is the real trust boundary — client-side validation is a UX nicety, not a guarantee.",
            },
          ],
        },
        {
          id: "ch2-kc-cors",
          kind: "correct",
          prompt:
            'A request from the notes frontend to a separately-hosted API fails in the browser console with a CORS error, but the team\'s server logs show the request was received and answered with a 200. A teammate says: "the backend must be broken."',
          conceptIds: ["cors"],
          flawedStatement:
            "A CORS error in the browser means the server failed to handle the request.",
          options: [
            {
              id: "a",
              label:
                "The backend is broken — a 200 in the logs must be a different request",
              correct: false,
              feedback:
                "CORS is enforced by the browser after the server has already responded — the server can log a completely normal success while the browser still withholds that response from the page's own JavaScript.",
            },
            {
              id: "b",
              label:
                "The server responded fine; the browser is blocking the frontend's JavaScript from reading that response",
              correct: true,
              feedback:
                "Correct. The fix is adding the right Access-Control-Allow-Origin (and related) headers to the server's response, not debugging the backend logic itself.",
            },
          ],
        },
        {
          id: "ch2-kc-explain",
          kind: "explain",
          prompt:
            "In your own words, explain why controllers, services, and repositories are usually kept as separate layers instead of one big function.",
          conceptIds: ["controller", "service", "repository"],
          guidance:
            "Think about testing and about what happens if the storage technology changes.",
          modelAnswerPoints: [
            "Each layer can be tested independently of the others (e.g. testing business logic without a real HTTP server or database)",
            "Storage details (SQL, a specific database) stay isolated in the repository, so switching databases doesn't touch business logic",
            "HTTP-specific concerns stay isolated in the controller, so the service can be reused from non-HTTP callers (a job, a queue consumer)",
          ],
        },
      ],
    },
  ],
};
