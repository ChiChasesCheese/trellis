# atlas-app

### AT-1 Features point one way
- **WHEN** the imports of `atlas/app/src` are drawn, types included
- **THEN** there is no cycle, `model` and `data` import no feature, no `ui` and no `i18n`, and a feature reaches another only through the ones listed in the test

### AT-2 One door to the map library
- **WHEN** the sources are searched for `markmap-view`
- **THEN** one module imports it, and a label can be tested without it

### AT-3 The types are the contract
- **WHEN** a field is added to, removed from or retyped in a schema of `trellis/atlas_schema/`
- **THEN** a test fails until `contract.ts` says the same

### AT-4 The app decides nothing the export has decided
- **WHEN** a node or domain is drawn
- **THEN** its reach level is the contract's `level`

### AT-5 What the map does on a redraw
- **WHEN** a selection is made elsewhere, by a click on the map, or a fold changes
- **THEN** a pure function says whether to reframe, where the Tab stop goes and what to reveal
