// What the build hands this page about the code (written by scripts/structure.ts).
export const CONTRACT = ["MapProps", "MapHandle", "CardProps", "CardHandle"] as const;
export interface Structure {
  /** in reading order: what everything stands on first */
  units: string[];
  /** uses[from][to] = number of import statements */
  uses: Record<string, Record<string, number>>;
  /** the members of the contract's interfaces, as written */
  contract: Record<(typeof CONTRACT)[number], Member[]>;
  quotes: Record<"rule" | "keys" | "width" | "drawing" | "twice", Quote>;
  /** what CI allows the live site's first route, in kB gzip */
  limit: number;
}
export interface Member {
  /** empty for a comment */
  name: string;
  code: string;
}
export interface Quote {
  /** from the repository's root */
  file: string;
  line: number;
  code: string;
}

/** gzip bytes a reader downloads: `own` for choosing one part, `start` for opening the lab at all */
export interface Sizes {
  own: Record<string, number>;
  start: number;
}
