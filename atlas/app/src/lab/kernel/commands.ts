// Every action has one entry here; keys, the palette, the shortcut sheet and button hints are all drawn from it.
import type { Place } from "./place";
import type { Words } from "./protocol";

export interface Command {
  id: string;
  name: Words;
  group: "go" | "read" | "map" | "view" | "local";
  /** "j", "shift+e", "mod+k", "g h" (a sequence), "?" */
  keys?: string[];
  when?: (p: Place) => boolean;
  /** false: the key was not used after all, let the browser have it */
  run: () => void | boolean;
  /** in the key map but not listed (arrow keys) */
  quiet?: boolean;
}

const FULLWIDTH: Record<string, string> = { "？": "?", "、": "/", "【": "[", "】": "]", "／": "/" };

export interface Press {
  key: string;
  code?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

/** The name of a key press, or null when it is not ours (typing Chinese, Alt, an unknown key). */
export function nameOf(e: Press): string | null {
  if (e.isComposing || e.keyCode === 229 || e.altKey) return null;
  let k = FULLWIDTH[e.key] ?? e.key;
  if (k === " ") k = "space";
  // a non-Latin layout: the letter printed on the key
  if (k.length === 1 && k > "~" && /^Key[A-Z]$/.test(e.code ?? "")) k = e.code!.slice(3);
  const letter = /^[a-z]$/i.test(k);
  const shift = e.shiftKey && (letter || k.length > 1) ? "shift+" : "";
  return (e.ctrlKey || e.metaKey ? "mod+" : "") + shift + k.toLowerCase();
}

export const isCharKey = (combo: string): boolean => !combo.startsWith("mod+") && !/^(shift\+)?(arrow\w+|escape|enter|home|end|tab)$/.test(combo);

export type Outcome = { hit: Command } | { pending: string; next: Command[] } | null;

/** Pure: which command a press means, given what was pressed just before (`pending`: the "g" of "g h"). */
export function resolve(commands: Command[], combo: string, place: Place, pending: string | null, chars = true): Outcome {
  if (!chars && isCharKey(combo)) return null;
  const live = commands.filter((c) => !c.when || c.when(place));
  const full = pending ? `${pending} ${combo}` : combo;
  // the newest registration wins: a part may give a key its own meaning while it is on screen
  for (let i = live.length - 1; i >= 0; i--) if (live[i]!.keys?.includes(full)) return { hit: live[i]! };
  if (pending) return null;
  const next = live.filter((c) => c.keys?.some((k) => k.startsWith(combo + " ")));
  return next.length ? { pending: combo, next } : null;
}

export class Commands {
  private sets = new Map<symbol, Command[]>();
  private subs = new Set<() => void>();
  private flat: Command[] = [];
  add(cs: Command[]): () => void {
    const key = Symbol();
    this.sets.set(key, cs);
    this.emit();
    return () => {
      this.sets.delete(key);
      this.emit();
    };
  }
  /** newest registration last; one id appears once, the newest wins */
  all = (): Command[] => this.flat;
  live = (p: Place): Command[] => this.flat.filter((c) => !c.when || c.when(p));
  find = (id: string): Command | undefined => this.flat.find((c) => c.id === id);
  run = (id: string): void => void this.find(id)?.run();
  subscribe = (f: () => void): (() => void) => {
    this.subs.add(f);
    return () => this.subs.delete(f);
  };
  private emit() {
    const byId = new Map<string, Command>();
    for (const set of this.sets.values()) for (const c of set) byId.delete(c.id), byId.set(c.id, c);
    this.flat = [...byId.values()];
    this.subs.forEach((f) => f());
  }
}

const SHOW: Record<string, string> = { space: "Space", escape: "Esc", enter: "↵", arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→" };
/** "mod+k" -> ["⌘", "K"] */
export function keycaps(combo: string, mac = /Mac|iP(hone|ad)/.test(typeof navigator === "undefined" ? "" : navigator.userAgent)): string[] {
  return combo.split(" ").flatMap((c) => {
    const bits = c === "+" ? ["+"] : c.split("+");
    return bits.map((b) => (b === "mod" ? (mac ? "⌘" : "Ctrl") : b === "shift" ? "⇧" : (SHOW[b] ?? b.toUpperCase())));
  });
}
