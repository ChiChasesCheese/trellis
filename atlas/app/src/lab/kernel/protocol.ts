// The contract every interchangeable part of the lab is written against. A part imports this folder, `lab/ui` and its own
// files, never another part: that is what makes any map work with any card stage (lab/boundaries.test.ts holds the line).
import type { ComponentType } from "preact";
import type { CardLine, DailyDoc, DomainDoc, IndexDoc, Lang, Site } from "../../contract";
import type { TNode, Tree } from "../../tree";
import type { Place, Move } from "./place";

export interface Words {
  zh: string;
  en: string;
}

/** One subject, read and ready: its tree, its teaching order, and its cards as they arrive. */
export interface World {
  id: string;
  title: string;
  doc: DomainDoc;
  tree: Tree;
  /** every node that carries cards of its own, in teaching order: what J / K / next leaf walk along */
  trail: TNode[];
  /** card names (id, node, label) in teaching order; text (`q`, `a`) is empty until the body is read. Null: still loading */
  names: (nodeId: string) => CardLine[] | null;
  /** full cards of a node; null while loading, an Error when it failed. Asking starts the load. */
  cards: (nodeId: string) => CardLine[] | null | Error;
  /** ask early for what the reader is about to open */
  warm: (nodeId: string) => void;
  retry: (nodeId: string) => void;
}

export interface Atlas {
  site: Site;
  index: IndexDoc;
  daily: DailyDoc;
  external: boolean;
  lang: Lang;
  /** "light" | "dark" plus the look: changes whenever colours do (canvas parts re-read their tokens on it) */
  skin: string;
  dark: boolean;
  still: boolean;
  /** true from the width where two panes fit side by side */
  wide: boolean;
}

/** What a map can do for the shell. Rects are in viewport pixels; null means "not on screen". */
export interface MapHandle {
  /** where this node (or subject, when no domain is open) is drawn: the card grows out of it and falls back into it */
  /** `card`: that card's own mark, when it is on screen; else the node */
  rectOf: (id: string, card?: string | null) => DOMRect | null;
  zoom?: (dir: 1 | -1) => void;
  fit?: () => void;
  /** arrow keys, only while the map has the focus; return false to let the key through */
  arrow?: (dir: "up" | "down" | "left" | "right", pan: boolean) => boolean;
}

export interface MapProps {
  atlas: Atlas;
  /** null: draw all subjects */
  world: World | null;
  /** the subject being opened, while `world` is still loading */
  domainId: string | null;
  selected: string | null;
  /** false while a card has the focus: keep your state, stop drawing */
  active: boolean;
  /** `domainId`: the node is in another subject, which opens with it selected */
  onSelect: (nodeId: string | null, domainId?: string) => void;
  onRead: (nodeId: string, cardId?: string | null) => void;
  /** `quiet`: the reader only moved the picture; the path follows without a step for Back */
  onSubject: (domainId: string | null, quiet?: boolean) => void;
  expose: (h: MapHandle | null) => void;
}

export interface CardHandle {
  /** the element that is "the card": the end of the map's transition */
  anchor: () => HTMLElement | null;
  /** Space / Enter: do the next useful thing (show an answer); false when there is nothing to reveal, so the page scrolls */
  reveal: () => boolean;
  /** J and K: true when the part has moved itself (a chapter's title comes before its first card) */
  walk?: (dir: 1 | -1) => boolean;
}

export interface CardProps {
  atlas: Atlas;
  world: World;
  node: TNode;
  /** full text, in teaching order, never empty */
  cards: CardLine[];
  /** always one of `cards` */
  current: string;
  active: boolean;
  /** the reader moved (by key, click or scrolling); replaces the URL, adds no history entry */
  onCurrent: (cardId: string) => void;
  onLeaf: (nodeId: string) => void;
  /** previous / next leaf on the trail */
  prev: TNode | null;
  next: TNode | null;
  onMap: () => void;
  expose: (h: CardHandle | null) => void;
}

/** Small, beside or under a card: where am I, how much is left. */
export interface CompanionProps {
  atlas: Atlas;
  world: World;
  node: TNode;
  cards: CardLine[] | null;
  current: string | null;
  /** where `]` goes: the next stop of a route under way, else the next leaf in teaching order */
  next: TNode | null;
  onRead: (nodeId: string, cardId?: string | null) => void;
  onMap: () => void;
}

export interface HomeProps {
  atlas: Atlas;
  go: (m: Move) => void;
  href: (m: Move) => string;
}

export interface SlotProps {
  map: MapProps;
  card: CardProps;
  companion: CompanionProps;
  home: HomeProps;
}
export type Slot = keyof SlotProps;

/** A part as the picker knows it. `load` keeps every part in its own chunk: nobody downloads the parts they did not choose. */
export interface Part<S extends Slot = Slot> {
  id: string;
  slot: S;
  /** place on the shelf, low first */
  order: number;
  name: Words;
  /** what it is good at, in one line, honestly including the price */
  why: Words;
  load: () => Promise<{ default: ComponentType<SlotProps[S]> }>;
  /** return false when this device cannot run it; the shell then uses `fallback` */
  works?: () => boolean;
  fallback?: string;
}

/** A look is a stylesheet that sets the design tokens under `[data-look="<id>"]`, light and dark. */
export interface Look {
  id: string;
  order: number;
  name: Words;
  why: Words;
  load?: () => Promise<unknown>;
}

export type { Place, Move };
