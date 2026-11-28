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
Light: stock #F6F7F5 · card #FFFFFF · graphite #1D2125 · pencil #5A6169 · faint #868C93 · rule rgba(29,33,37,.10) ·
rule-strong rgba(29,33,37,.20) · well rgba(29,33,37,.04) · ink #2F4B8C (the only UI accent: links, focus, selection) ·
blight #B4442F (weak only) · leaf-1..5 #CDE6D2 #97CDA7 #5BAA78 #2C8654 #13683B · tick-empty rgba(29,33,37,.16).
Dark: stock #121416 · card #181B1E · graphite #E7EAEC · pencil #A6ADB4 · faint #7E858C · rule rgba(255,255,255,.08) ·
rule-strong rgba(255,255,255,.16) · well rgba(0,0,0,.25) · ink #93ACE8 · blight #E58268 ·
leaf-1..5 #1E3B2A #2B5E40 #3D8A5B #5DB67F #93DDAE · tick-empty rgba(255,255,255,.16).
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
Desktop: header 56 · catalogue 280 (navigation serves content) · map/table (focal) · reading pane 340.
≤1100: pane moves under the map. ≤700: catalogue becomes a horizontal shelf, table is the default view.

## Components
Catalogue (sortable: studied, reach, cards, leaves, order) · Strip · MindMap (markmap, fold depth 2/3/4/all) ·
TreeTable (details/summary, columns: node, strip, studied/cards, hold) · ReadingPane (path, title, figure, strip,
hold line, requires / required-by, children, CardStack) · CardStack (front, "看背面" reveals back) · Heatmap (26-week
SVG) · NextPanel (先补 / 可以开始 / 等前置 · 待写) · Present (full-screen walk of top branches).
