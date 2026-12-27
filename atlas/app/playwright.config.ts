import { defineConfig, devices } from "@playwright/test";

// End-to-end checks run against the production build (CSP included) on the committed fixture data:
// `pnpm e2e` builds into dist-e2e, copies tests/fixtures/atlas/data into dist-e2e/atlas-data, then runs these.
const PORT = Number(process.env.E2E_PORT ?? 4183); // set it to run two checkouts side by side

export default defineConfig({
  testDir: "e2e",
  retries: 0,
  workers: 1,
  timeout: 30_000,
  reporter: [["list"]],
  outputDir: "test-results",
  // reduced motion: the app drops its 200 ms map transitions, so a slow CI runner never clicks a node mid-flight
  use: { locale: "zh-CN", baseURL: `http://127.0.0.1:${PORT}`, viewport: { width: 1440, height: 900 }, trace: "off", contextOptions: { reducedMotion: "reduce" } },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
    // a real touch device's viewport, pixel ratio and events; the 390 px layout tests in atlas.spec.ts only set a size
    { name: "iphone", testMatch: /(journeys|a11y)\.spec\.ts/, use: { ...devices["iPhone 15"] } },
  ],
  webServer: {
    command: `node_modules/.bin/vite preview --outDir dist-e2e --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !!process.env.E2E_PORT, // vite allows one preview per folder: projects run side by side share it
    timeout: 30_000,
  },
});
