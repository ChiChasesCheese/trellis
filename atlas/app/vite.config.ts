import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import preact from "@preact/preset-vite";
import { labStructure } from "./scripts/structure";

// Content-security policy, written into the built page only (the dev server needs inline HMR).
// connect-src is wider than default-src on purpose: ?data= may name a foreign https origin, and the page
// then says so loudly (see ExternalBanner).
const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; connect-src 'self' https:";
const csp = (): Plugin => ({
  name: "atlas-csp",
  apply: "build",
  // translate.html, the page Google's translation proxy loads, goes without it (src/translate.ts says why)
  transformIndexHtml: (_html, ctx) =>
    ctx.path.endsWith("translate.html")
      ? []
      : [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" }],
});

// which pieces of music this checkout has (src/lab/music/tracks.ts)
const MUSIC = join(import.meta.dirname, "public/lab-music");
const music = existsSync(MUSIC) ? readdirSync(MUSIC).filter((f) => f.endsWith(".m4a")).map((f) => f.slice(0, -4)) : [];

export default defineConfig({
  define: { __LAB_MUSIC__: JSON.stringify(music) },
  base: process.env.VITE_BASE ?? "./",
  plugins: [preact(), csp(), labStructure(import.meta.dirname)],
  build: {
    target: "es2022",
    chunkSizeWarningLimit: 2000,
    rollupOptions: { input: { index: "index.html", translate: "translate.html", lab: "lab.html" } },
  },
  test: { environment: "jsdom", globals: true, include: ["src/**/*.test.{ts,tsx}"], setupFiles: ["src/test-setup.ts"] },
});
