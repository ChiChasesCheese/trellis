# The page is assembled from parts that only know a contract

The web page listed cards well and taught badly. Chi asked for a page that carries a whole reading session, with the map
and the card as two focuses of one place, and for several directions built independently, to be compared on screen and
mixed (2026-12-26). The result lives beside the page as a second entry, `lab.html`, until Chi has chosen.

The page is a **shell** with four **slots** (home, map, card, companion) and a **look**. What fills a slot is a **part**.
A **direction** is a named choice of parts; it fits in the URL, so a combination can be sent as a link.

- `src/lab/kernel/` is the contract and the state every part shares: `place.ts` (where the reader is, one value, one URL,
  one pure `step` for every way of moving), `protocol.ts` (what a part gets and must offer), `commands.ts` (each action
  registered once; keys, search, shortcut list and button hints read it), `journal.ts` (what the reader did, in this
  browser only), `route.ts` (the leaves chosen for one sitting).
- `src/lab/shell/` owns navigation, transitions, panels, loading and errors. It knows the slots and no part.
- `src/lab/{homes,maps,cards,companions,looks}/<name>/` are the parts. Each is loaded when chosen.
- `boundaries.test.ts` fails when a part imports another part. A shared rule moves to `kernel/`, shared markup to `ui/`.

To add a part: a folder with `part.ts` that says what it is, why one would choose it and what it costs. It then appears in
the picker (`X`). To add a direction: one entry in `directions.ts`, then `pnpm lab:shots` for its picture.

Two limits were set on purpose. Anki decides when a card is reviewed; the page keeps attempts and explanations to offer
a repair, and shows no due counts, streaks or second schedule. Three.js is one map among four, loaded only when chosen:
its height carries a fact (cards in a leaf), and without WebGL 2 the outline takes its place.

## Considered options

- **Rebuild the page in one direction.** Less code, but it asks Chi to judge a design from a description.
- **One prototype per direction.** Quick to look at, but the good map of one could not be put beside the good reader of
  another, and every key and every fix would exist five times.
- **A 3D map as the front door.** Striking, but a flat plate finds a known topic faster and works on every phone.
