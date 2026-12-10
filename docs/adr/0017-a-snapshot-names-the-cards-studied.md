# A Snapshot names the cards studied

ADR 0014 kept card ids out of the Snapshot: it held aggregates per node, so the public record could not say when a
given card was studied. On the Atlas that left every card row blank: a node said 3/7, and a reader opening its cards
could not tell which three. Chi chose to publish it (2026-11-28): each card row shows whether it has been studied.

So a Snapshot now lists, per node, the ids of that node's own published cards studied at least once by its date
(`seen`), and says so at the top (`"per_card": true`). What it still never holds: a time finer than a day, a review
count, an interval, an ease, an answer, or any card the Atlas does not publish. A card counts as studied by the same
rule as Reach (its own note, a test question built on it, or a card it replaces), so the ticks of a node and of
everything under it add up to its `studied`.

The cost is the one ADR 0014 avoided, at day granularity: the Snapshot history in git now dates the first study of
each published card. Per-node daily counts already dated it for a leaf with one card, and nothing finer than a day is
written, so the hours Chi studies stay off the record.

The export copies `seen` onto each node of `d/<domain>.json`, filtered to the node's current cards. It is optional in
the contract: `null` (or absent) means the Snapshot does not say (no Snapshot, or one written before this change), and
a reader then shows no per-card state rather than "not studied".

## Considered options

- **A flag on each card in `cards.jsonl`.** One lookup fewer for a reader, but card bodies would change every day
  and the per-card state would sit in a file that is otherwise content.
- **A per-domain list.** Smaller by a few node keys, but a day's diff would be one long line instead of the nodes
  that moved.
