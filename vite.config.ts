import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // `ANALYZE=1 npm run build` writes an interactive treemap to docs/bundle-treemap.html
    process.env.ANALYZE
      ? visualizer({
          filename: "docs/bundle-treemap.html",
          gzipSize: true,
          template: "treemap",
        })
      : null,
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    css: true,
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/main.tsx",
        "src/types/**",
        "src/vite-env.d.ts",
      ],
      reporter: ["text", "text-summary", "json-summary", "html"],
      reportsDirectory: "coverage",
      thresholds: { statements: 90, lines: 90, functions: 85, branches: 80 },
    },
  },
});
