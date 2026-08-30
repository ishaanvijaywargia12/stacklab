import type { Chapter } from "@/types/content";

export const chapter7: Chapter = {
  id: "chapter-7",
  number: 7,
  title: "Files and content delivery",
  summary:
    "Notes can now have image attachments. This chapter asks where those files should actually live, and why a user on the other side of the world experiences them so differently.",
  introducesComponents: ["objectStorage", "cdn"],
  lessons: [
    {
      id: "ch7-lesson-1",
      title: "Files don't belong in the database, and distance is real",
      motivation:
        "A user attaches an image to a note. Where should that actually be stored — and why does a viewer on another continent see it so much slower?",
      conceptIds: [
        "fileStorage",
        "objectStorage",
        "dbVsObjectStorage",
        "origin",
        "cdn",
        "edgeLocation",
        "cacheControl",
        "bandwidth",
        "uploadFlow",
        "downloadFlow",
      ],
      scenario: {
        id: "ch7-scenario-1",
        title: "Uploading and delivering an image",
        description:
          "Upload an image, then compare a distant viewer's experience with and without a CDN.",
        simulationId: "chapter7-cdn",
      },
      knowledgeChecks: [
        {
          id: "ch7-kc-correct",
          kind: "correct",
          prompt:
            "A teammate suggests storing uploaded images as binary data directly in the notes table. What's the issue?",
          conceptIds: ["dbVsObjectStorage", "objectStorage"],
          flawedStatement:
            "Storing large files directly in the database is just as good as using dedicated object storage.",
          options: [
            {
              id: "a",
              label:
                "Nothing — a database can technically store binary data too",
              correct: false,
              feedback:
                "It can technically work, but it bloats the database, slows backups, and isn't what relational databases are optimized for.",
            },
            {
              id: "b",
              label:
                "It bloats the database and isn't what it's optimized for — object storage is purpose-built for this",
              correct: true,
              feedback:
                "Correct. The database should hold a reference to the file; the file itself belongs in storage built for it.",
            },
          ],
        },
        {
          id: "ch7-kc-compare",
          kind: "compare",
          prompt:
            "A viewer on another continent sees a large image slowly. Which change addresses the actual cause?",
          conceptIds: ["cdn", "bandwidth"],
          options: [
            {
              id: "a",
              label: "Give the origin server more bandwidth",
              correct: false,
              feedback:
                "More origin bandwidth doesn't reduce the physical distance the data has to travel for this specific viewer.",
            },
            {
              id: "b",
              label:
                "Serve the image from a CDN edge location near that viewer",
              correct: true,
              feedback:
                "Correct. A CDN directly addresses distance-driven latency by serving from somewhere physically closer.",
            },
          ],
        },
        {
          id: "ch7-kc-explain",
          kind: "explain",
          prompt:
            "Explain what happens on a CDN's first request for an image versus every request after that.",
          conceptIds: ["origin", "cdn"],
          guidance: "Distinguish the miss path from the hit path.",
          modelAnswerPoints: [
            "The first request from a given region is a miss: the edge has nothing cached yet and fetches once from the origin",
            "The edge then caches that response according to its cache-control directives",
            "Every subsequent nearby request is served directly from the edge, without going back to origin at all",
          ],
        },
        {
          id: "ch7-kc-label",
          kind: "label",
          prompt: "Label the parts of this delivery path.",
          conceptIds: ["origin", "cdn", "edgeLocation"],
          left: [
            { id: "l1", label: "Where the file is authoritatively stored" },
            {
              id: "l2",
              label: "The network of points-of-presence caching it near users",
            },
            {
              id: "l3",
              label: "One specific point-of-presence close to a group of users",
            },
          ],
          right: [
            { id: "origin", label: "Origin" },
            { id: "cdn", label: "CDN" },
            { id: "edgeLocation", label: "Edge location" },
          ],
          answer: { l1: "origin", l2: "cdn", l3: "edgeLocation" },
        },
      ],
    },
  ],
};
