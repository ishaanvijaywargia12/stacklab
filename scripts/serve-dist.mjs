#!/usr/bin/env node
// Tiny static server for dist/ with gzip and long-lived caching for hashed
// assets, so local Lighthouse runs resemble a real static host (vite preview
// serves everything uncompressed, which would unfairly inflate transfer size).
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";

const root = "dist";
const port = Number(process.env.PORT ?? 4180);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
};
const cache = new Map();

export function start() {
  const server = createServer((req, res) => {
    let path = normalize(
      decodeURIComponent(new URL(req.url, "http://x").pathname),
    ).replace(/^(\.\.[/\\])+/, "");
    let file = join(root, path);
    if (!existsSync(file) || statSync(file).isDirectory())
      file = join(root, "index.html");
    const ext = extname(file);
    let body = readFileSync(file);
    const headers = {
      "Content-Type": types[ext] ?? "application/octet-stream",
      "Cache-Control": file.includes("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    };
    if (
      /\.(html|js|css|svg|json)$/.test(ext) &&
      /gzip/.test(req.headers["accept-encoding"] ?? "")
    ) {
      if (!cache.has(file)) cache.set(file, gzipSync(body, { level: 9 }));
      body = cache.get(file);
      headers["Content-Encoding"] = "gzip";
    }
    res.writeHead(200, headers);
    res.end(body);
  });
  return new Promise((resolve) =>
    server.listen(port, () => resolve({ server, port })),
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { port: p } = await start();
  console.log(`Serving dist/ with gzip on http://localhost:${p}`);
}
