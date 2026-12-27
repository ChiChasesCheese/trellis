// Framing a selection on the map: pure geometry, no markmap and no DOM. Boxes are in markmap's layout space
// (a node's `state.rect`: x, y, width, height); the view is the stage's size in pixels.

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface View {
  width: number;
  height: number;
}

/** No label is drawn below this many screen pixels. */
export const MIN_LABEL_PX = 11;
/** The smallest label font, in CSS pixels at scale 1 (the card count on a node: MindMap.css). */
export const SMALLEST_FONT = 13;
/** The least scale of any framing, at every width: below it the map pans instead of shrinking. */
export const MIN_SCALE = MIN_LABEL_PX / SMALLEST_FONT;
/** Framing a selection never blows the map up. */
export const MAX_SCALE = 1;
/** A small tree opens enlarged, up to this, so it fills its stage. */
export const FIRST_MAX_SCALE = 1.5;
/** Room around the framed labels, in screen pixels, so none touches the stage edge. */
export const MARGIN = 28;

export type FrameMode = "whole" | "family" | "pair" | "node";

export interface Frame {
  /** zoom scale */
  k: number;
  /** the layout-space point that goes to the middle of the stage */
  cx: number;
  cy: number;
  mode: FrameMode;
}

export interface Group {
  /** the whole map */
  whole: Box;
  node: Box;
  /** the parent of the selection (null for a top-level node) */
  parent: Box | null;
  /** the selection's siblings: the same kind (nodes or cards) under the same parent, the selection excluded */
  siblings: Box[];
}

export function union(boxes: Box[]): Box {
  const x1 = Math.min(...boxes.map((b) => b.x));
  const y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.width));
  const y2 = Math.max(...boxes.map((b) => b.y + b.height));
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

/** The scale at which `box` fills the view with the margin left around it. */
export function fitScale(box: Box, view: View, margin = MARGIN): number {
  const w = Math.max(1, box.width);
  const h = Math.max(1, box.height);
  return Math.min(Math.max(1, view.width - 2 * margin) / w, Math.max(1, view.height - 2 * margin) / h);
}

/** What to show for a selection. In order: the whole map when it is readable all at once; the selection with its parent
 * and siblings; the selection with its parent; the selection alone. The first that fits at a readable scale wins,
 * and the scale never goes above 1. */
export function frameFor(g: Group, view: View, margin = MARGIN): Frame {
  const tries: [FrameMode, Box | null][] = [
    ["whole", g.whole],
    ["family", g.parent ? union([g.node, g.parent, ...g.siblings]) : null],
    ["pair", g.parent ? union([g.node, g.parent]) : null],
  ];
  for (const [mode, box] of tries) {
    if (!box) continue;
    const raw = fitScale(box, view, margin);
    if (raw >= MIN_SCALE) return { k: Math.min(raw, MAX_SCALE), cx: box.x + box.width / 2, cy: box.y + box.height / 2, mode };
  }
  const raw = fitScale(g.node, view, margin);
  return { k: Math.min(Math.max(raw, MIN_SCALE), MAX_SCALE), cx: g.node.x + g.node.width / 2, cy: g.node.y + g.node.height / 2, mode: "node" };
}

/** The whole map, enlarged when small; when it would have to shrink below the floor, at the floor instead, to be
 * panned: the map's left edge (the root's side) at the stage's left, and the `root` in the middle of the height. */
export function fitWhole(whole: Box, view: View, root: Box = whole, margin = MARGIN): Frame {
  const raw = fitScale(whole, view, margin);
  const mid = (b: Box) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
  if (raw >= MIN_SCALE) return { k: Math.min(raw, FIRST_MAX_SCALE), cx: mid(whole).x, cy: mid(whole).y, mode: "whole" };
  const tall = whole.height * MIN_SCALE > view.height - 2 * margin;
  return { k: MIN_SCALE, cx: whole.x + (view.width / 2 - margin) / MIN_SCALE, cy: mid(tall ? root : whole).y, mode: "whole" };
}

/** How far to move the map, in screen pixels, so that `box` is inside the view. A box too big for it puts `anchor`
 * (the node it grows from) at the left and in the middle of the height. All three are in screen pixels. */
export function nudge(box: Box, anchor: Box, view: View, margin = MARGIN): { dx: number; dy: number } {
  const into = (lo: number, size: number, max: number) => (lo < margin ? margin - lo : lo + size > max - margin ? max - margin - lo - size : 0);
  return {
    dx: box.width <= view.width - 2 * margin ? into(box.x, box.width, view.width) : margin - anchor.x,
    dy: box.height <= view.height - 2 * margin ? into(box.y, box.height, view.height) : view.height / 2 - anchor.y - anchor.height / 2,
  };
}

/** Whether a new selection is brought into view: when its node changes, or when a card is chosen where only the node was
 * (the node was framed with its neighbours, not with its cards). Previous / next card inside one node never re-pans. */
export function needsFrame(prev: { node: string; card: boolean }, next: { node: string; card: boolean }): boolean {
  return prev.node !== next.node || (!prev.card && next.card);
}

/** markmap's draw time: none for the first draw (the connectors would fade in out of nothing) or with reduced motion. */
export const drawDuration = (first: boolean, reduced: boolean): number => (first || reduced ? 0 : 200);

/** A node of the map's data as markmap holds it after a draw. */
export interface MData {
  payload?: { nid?: string; cid?: string };
  state?: { rect: Box };
  children?: MData[];
}

const boxOf = (n: MData): Box | null => (n.state?.rect ? { ...n.state.rect } : null);

/** The selected node (or card) in the drawn data, with its parent and siblings. A card is framed with its leaf and the
 * other cards of that leaf; a node with its parent and the other nodes under it (cards hanging on the parent are not
 * siblings: a leaf with forty cards would otherwise never fit). Null when the selection is not drawn. */
export function locate(root: MData, want: { nid?: string; cid?: string }): Omit<Group, "whole"> | null {
  const isCard = !!want.cid;
  const is = (n: MData) => (isCard ? n.payload?.cid === want.cid : !!want.nid && !n.payload?.cid && n.payload?.nid === want.nid);
  const walk = (n: MData, parent: MData | null): Omit<Group, "whole"> | null => {
    if (is(n)) {
      const node = boxOf(n);
      if (!node) return null;
      const pb = parent ? boxOf(parent) : null;
      const kin = (parent?.children ?? []).filter((s) => s !== n && (isCard ? !!s.payload?.cid : !s.payload?.cid && !!s.payload?.nid));
      return { node, parent: pb, siblings: kin.map(boxOf).filter((b): b is Box => !!b) };
    }
    for (const c of n.children ?? []) {
      const hit = walk(c, n);
      if (hit) return hit;
    }
    return null;
  };
  return walk(root, null);
}
