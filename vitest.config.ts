import { resolve } from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  test: {
    // Unit tests only; browser tests in e2e/ run with Playwright (npm run test:e2e).
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/app/globals.css"],
      // Floors a little below the current coverage of the logic layers, so it can't
      // quietly drop. Pages and components are covered by the browser tests (e2e/)
      // instead and have no floor here. Raise these as coverage improves.
      // Line floors count formatted lines: Prettier puts one-line blocks on several lines.
      thresholds: {
        "src/lib/**": { lines: 90, branches: 85, functions: 90, statements: 90 },
      },
    },
  },
});
