# The Atlas is a static app over a versioned contract

The Atlas (ADR 0014) is built as two halves that only meet in files. `trellis export` writes `atlas-data/`; the site in
`atlas/` is a static single-page app (Vite, TypeScript, Preact) that reads nothing else. Anyone who runs `trellis
export` on their own vault gets the same page with their own map (Chi, 2026-11-28: the tool should serve other learners
as well as it serves him).

- **The contract is versioned.** Every JSON file carries `schema: "trellis.<kind>/<major>"`. Adding a field keeps the
  major; removing or changing one bumps it. The app checks the major it was built for and says so plainly when it meets
  another. Schemas live in `trellis/atlas_schema/`; test fixtures are produced by `trellis export` itself from a
  synthetic skeleton, and both pytest and the app's tests validate them, so neither side can drift alone.
- **Judgement is the backend's.** Weak, ready, sealed, bearing and the short "next" lists are computed at export from the
  Snapshot and the skeleton, with the thresholds shipped in `site.json`. The app draws; it decides nothing.
- **Content is untrusted twice.** Card text is sanitised at export (an allowlist that keeps inline SVG) and again in the
  browser, a content-security policy forbids inline and foreign scripts, and the data URL is same-origin unless the
  page says loudly that it is showing someone else's data.
- **Small by default.** No 3D and no chart library: the map view is markmap (loaded when opened), the heatmap is plain
  SVG, fonts are bundled. The tree table is the first view on a phone.

Considered: Astro (ADR 0014 named it). Static pages per node help search engines but double the build and give the
interactive views nothing; the agents already get `.md` and `llms.txt` from the contract, so the app does not need
server-rendered pages.
