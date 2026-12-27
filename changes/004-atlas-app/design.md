# 004: design

```
src/
  main.tsx
  app/        App, router, theme and language choice, page context, first arrival
  overview/   Overview, CatalogueTable, Heatmap, Rail
  domain/     DomainPage, DomainPane, DomainToolbar, TreeTable, Present, their hooks
  map/        MindMap (wiring only), labels, framing, nav, redraw, markmapView, treeAria, MapKey, MapStage, hooks
  reading/    ReadingPane, CardView, CardStack, NextPanel, diagrams, sanitize
  search/     Results, useSearch, results
  ui/         Header, Strip, States, SkipLink, Crumb, Count
  i18n/       strings, translate, gloss, mirror, errors
  model/      tree, cards, rows, catalogue, heat, reach, title   (pure)
  data/       contract, shape, loader, cardstore, remote
```

Allowed: `app → overview, domain`; `domain → map, reading, search`; every feature → `ui, i18n, model, data`; `ui → i18n, model`;
`i18n → model, data (types)`; `data → model`; `model → data (types only)`. Stylesheets sit beside their component; what two features share is in `ui/`.

- **`map/redraw.ts`**: `planRedraw(before, now) -> {frame, tabStop, reveal}`, taken out of the 94-line effect, tested without a DOM.
- **`map/markmapView.ts`**: the only import of `markmap-view`. Creates the map, sets data, frames, reveals, tells of folds, destroys.
- **`data/loader.ts`** throws typed errors without sentences; `i18n/errors.ts` words them. The glossary is applied where the loader is
  created, not inside it.
- **Types against schema:** a test reads `trellis/atlas_schema/*.json` and `contract.ts` (through the TypeScript compiler) and compares names,
  optionality and nullability. Deliberate differences are listed in the test with a reason.
- **`level`**: the tree's own depth is renamed `depth`, so the contract's `level` is no longer overwritten; `reachLevel` stays only for what has no
  level in the contract (the legend, a group's strip).
