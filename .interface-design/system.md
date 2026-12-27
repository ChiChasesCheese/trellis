# Trellis Atlas — interface system

Direction: an index of what has been studied, card by card. Calm and exact, like a well-kept engineering notebook; not a
dashboard, not a landing page. − redundancy, + hierarchy: words only where a control needs a name.

## Who and what
- A hiring manager with one minute; the learner on a phone choosing what to study next; a peer looking for a topic to read.
- Verbs: see how far each subject goes → open one → read a node's cards → know what to do next.

## Signature: the strip
One tick per card (5×9 px, 2 px gap; 7×13 in the reading pane), studied ticks filled with the node's leaf green (never
paler than leaf-3: leaf-1/2 vanish on a 5 px tick), others hollow (1 px inset ring). When cards exceed the tick budget (12 on the map, 14 in the table, 24–28 in lists, 40 in the
pane) each tick stands for a share and the title says "每格约 N 张". A node with no cards shows a dashed empty slot.
It appears in the catalogue, map labels, table rows, pane header and the key.

## Tokens (names come from the world: card stock, graphite, pencil, leaf, ink, blight)
Light: stock #F6F7F5 · card #FFFFFF · graphite #1D2125 · pencil #5A6169 · faint #6A7077 (4.7:1 on stock, 5.0 on card) · rule rgba(29,33,37,.10) ·
rule-strong rgba(29,33,37,.20) · well rgba(29,33,37,.04) · ink #2F4B8C (the only UI accent: links, focus, selection) ·
blight #B4442F (weak only) · leaf-1..5 #CDE6D2 #97CDA7 #5BAA78 #2C8654 #13683B · tick-empty rgba(29,33,37,.16).
Dark: stock #121416 · card #181B1E · graphite #E7EAEC · pencil #A6ADB4 · faint #8A9198 · rule rgba(255,255,255,.08) ·
rule-strong rgba(255,255,255,.16) · well rgba(0,0,0,.25) · ink #93ACE8 · blight #E58268 ·
leaf-1..5 #1E3B2A #2B5E40 #3D8A5B #5DB67F #93DDAE · tick-empty rgba(255,255,255,.16).
Map connectors: `--map-line` (light rgba(29,33,37,.52), dark rgba(255,255,255,.42), ≥ 3:1 on the stock in both themes); a studied line never paler than leaf-3.
Green means studied and nothing else. Reach level: 0 none, 1 <25%, 2 25–49%, 3 50–74%, 4 75–99%, 5 all; −1 no cards.

## Type
IBM Plex Sans 400/500/600 (self-hosted) with the system CJK face (PingFang SC, Noto Sans SC); numbers in JetBrains Mono
400/500, tabular. Scale 1.2 from 14: 11.5 · 14 · 17 · 20 · 24 · 29. Hierarchy by weight and colour before size:
value 600 graphite, label 500 pencil, meta 400 faint. Headings −0.01 to −0.02em tracking, `text-wrap: balance`.

## Space, depth, shape
4 px unit (4 8 12 16 24 32). Density: compact (rows 36 px, controls 28–32 px, touch targets ≥ 44 px on lists).
Depth: rules only, no shadows. Radius 4 controls · 6 cards · 10 sheets. Motion: none on navigation; 160 ms opacity on
revealing a card back; respect reduced motion.

## Layout
Desktop: header 56 · catalogue 280 (navigation serves content) · map/table (focal) · reading pane 340. The toolbar is one line (title, view, depth, cards, slides); the map's legend is a strip of its own under the map (it covers no label) and shows the five reach steps, none, and no cards.
The map never draws a label below 11 px at any width (it pans instead, from the root or the selection); a small map opens
enlarged, at most 1.5; top-level branches without cards come last.
The map is an ARIA tree: one Tab stop, arrows walk it, → opens / ← closes or goes up, Space folds, Enter opens; the focus
ring is ink, 2 px, inside the label.
Search is not a view of the tree: while the box has text the stage is a results list (count "N 处", nodes then cards, match in `<mark>` = bold + underline, path in faint text); choosing a row clears the query and the tree returns with the choice framed (map: the node, its parent and siblings at a readable scale up to 1; a card: its leaf and sibling cards). The selected label carries a well, a ring, the underline and weight 600, never colour alone.
Header: 56; every control sits at the right (source link, the translate link when the interface is English, language, theme), link buttons centre their text; ≤700 the controls take a second line only when the search box would be under 96 px.
Overview: `<main>`, one `h1`, the owner's words (tagline, about, author and links), then one band with the totals and the heatmap (side by side, stacked when narrow), the catalogue, and the definitions.
A card open: the pane is clamp(380px, 34vw, 600px); its prose is at most 36em, code, tables and drawings take the width. A card's drawing names --accent, --dim and --chip, which the page sets to ink, pencil and an ink wash. ≤1100: pane moves under the map; with a card open it comes first and the catalogue is hidden. ≤700: catalogue becomes a horizontal shelf, table is the default view, node rows carry a compact strip under the title, toolbar controls and breadcrumb links are 44 px tall (the title takes the first toolbar line, the controls share the next).
Reading a card: its previous / i of n / next bar is sticky at the pane's bottom (solid, a top rule), so a long card never
needs scrolling to move on; previous/next inside one leaf does not move the map (it re-frames only when the node changes). ← → do the same from the keyboard; at the ends the button is dimmed but keeps focus.
≤1100: a 44 px "← 回到地图" row above the path. ≤700: the path is one line (domain and node keep their room, middle stops
ellipsised; `›` is each stop's own marker, never a line of its own); every link and button in the pane and header is
≥ 44 px; the overview keeps "N 可开始" under each title; the legend is hidden.
Headings: `word-break: keep-all; line-break: strict`, so mixed CJK/Latin titles do not break inside a word.

## Components
Catalogue (sortable: studied, reach, cards, leaves, order; the whole row is one stretched link; domains with nothing studied fold into one disclosure row, 还没开始的 N 个, unless nothing at all is studied; 可以开始 is a plain column) · Strip · Results (search list) · Skeleton (three ghost rows while a view loads) · MindMap (markmap, fold depth 2/3/4/all) ·
TreeTable (treegrid with one tab stop, columns: node, strip, studied/cards, hold) · ReadingPane (path, title, figure, strip,
hold line, requires / required-by, children, CardStack) · CardStack (front, "看背面" reveals back) · Heatmap (26-week
SVG) · NextPanel (先补 / 可以开始 / 等前置 · 待写) · Present (full-screen dialog: a cover with title, totals, strip and branches, then the top branches; at most 20 children a
slide, then "+N 个"; ↑ ↓ scroll what does not fit; focus stays inside and returns to the link that opened it) · Crumb (the path) · Overview intro (all optional: `site.tagline`, `site.about`, `site.author`, `site.links`).
