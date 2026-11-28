import { defineConfig } from "@playwright/test";

// End-to-end checks run against the production build (CSP included) on the committed fixture data:
// `pnpm e2e` builds into dist-e2e, copies tests/fixtures/atlas/data into dist-e2e/atlas-data, then runs these.
const PORT = 4183;

export default defineConfig({
  testDir: "e2e",
  retries: 0,
  workers: 1,
  timeout: 30_000,
  reporter: [["list"]],
  outputDir: "test-results",
  use: { baseURL: `http://127.0.0.1:${PORT}`, viewport: { width: 1440, height: 900 }, trace: "off" },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: {
    command: `pnpm exec vite preview --outDir dist-e2e --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
