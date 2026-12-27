// Where the reader is. One value, one URL, and a pure function from (place, event) to the next place: every way of moving
// (a click on a map, a key, the palette, the browser's Back) goes through `step`, so no two modules can disagree.

export type Place =
  | { at: "home" }
  | { at: "making" }
  /** the map has the focus; `domain: null` is all subjects */
  | { at: "map"; domain: string | null; node: string | null }
  /** a card has the focus; `card: null` is "the first card of this node" */
  | { at: "card"; domain: string; node: string; card: string | null };

export type Move =
  | { do: "home" }
  | { do: "making" }
  | { do: "map"; domain?: string | null; node?: string | null }
  | { do: "read"; domain: string; node: string; card?: string | null }
  /** M: the same thing, seen the other way */
  | { do: "flip" }
  /** Esc: one level out */
  | { do: "out" };

/** What `flip` needs to come back to: the last card read in each domain. */
export interface Memory {
  read: Readonly<Record<string, { node: string; card: string | null }>>;
  lastDomain: string | null;
}
export const NO_MEMORY: Memory = { read: {}, lastDomain: null };

export function step(p: Place, m: Move, mem: Memory = NO_MEMORY): Place {
  switch (m.do) {
    case "home":
      return { at: "home" };
    case "making":
      return { at: "making" };
    case "map":
      return { at: "map", domain: m.domain ?? null, node: m.domain ? (m.node ?? null) : null };
    case "read":
      return { at: "card", domain: m.domain, node: m.node, card: m.card ?? null };
    case "flip": {
      if (p.at === "card") return { at: "map", domain: p.domain, node: p.node };
      if (p.at !== "map") return { at: "map", domain: mem.lastDomain, node: null };
      const last = p.domain ? mem.read[p.domain] : undefined;
      // a node was picked on the map: read that one, at the card left there if it was the last one read
      if (p.domain && p.node) return { at: "card", domain: p.domain, node: p.node, card: last?.node === p.node ? last.card : null };
      return p.domain && last ? { at: "card", domain: p.domain, ...last } : p;
    }
    case "out":
      if (p.at === "card") return { at: "map", domain: p.domain, node: p.node };
      if (p.at === "map" && p.node) return { at: "map", domain: p.domain, node: null };
      if (p.at === "map" && p.domain) return { at: "map", domain: null, node: null };
      return { at: "home" };
  }
}

export function remember(mem: Memory, p: Place): Memory {
  if (p.at === "card") return { lastDomain: p.domain, read: { ...mem.read, [p.domain]: { node: p.node, card: p.card } } };
  if (p.at === "map" && p.domain) return { ...mem, lastDomain: p.domain };
  return mem;
}

export const samePlace = (a: Place, b: Place): boolean => hrefOf(a) === hrefOf(b);

const dec = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** `#/`, `#/making`, `#/map[/<domain>[/<node>]]`, `#/read/<domain>/<node>[/<card>]` */
export function parsePlace(hash: string): Place {
  const [head, domain, node, card] = hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(dec);
  if (head === "making") return { at: "making" };
  if (head === "map") return { at: "map", domain: domain ?? null, node: node ?? null };
  if (head === "read" && domain && node) return { at: "card", domain, node, card: card ?? null };
  if (head === "read" && domain) return { at: "map", domain, node: null };
  return { at: "home" };
}

export function hrefOf(p: Place): string {
  const path = (...xs: (string | null)[]) => "#/" + xs.filter((x): x is string => !!x).map(encodeURIComponent).join("/");
  if (p.at === "map") return path("map", p.domain, p.node);
  if (p.at === "card") return path("read", p.domain, p.node, p.card);
  return p.at === "making" ? "#/making" : "#/";
}
