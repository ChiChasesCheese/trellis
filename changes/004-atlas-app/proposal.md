# 004 The Atlas app by feature: proposal

## Now

27 modules lie flat in `atlas/app/src`, 23 components in one folder. `MindMap.tsx` (514 lines) has seven jobs: label text, legend,
camera, tree semantics, keyboard, a translation mirror and the drawing effect, so testing a label loads the map library.
The data loader builds user-facing sentences. The contract is written three times by hand (JSON schema, `contract.ts`, `shape.ts`)
with nothing comparing them, and the app works out the reach level that the export already ships (against ADR 0015).

## After

- Feature folders: `app → {overview, domain, map, reading, search} → {ui, i18n} → {model, data}`, held by a test.
- The map library is imported in one file; what the map does on a redraw is a function with a test.
- The TypeScript types are compared with the schema in a test.
- The app reads `level` from the contract.

## Decisions

- **Move first, change second**, in separate commits, so a reviewer can see that a move is only a move.
- **No new dependency.**
