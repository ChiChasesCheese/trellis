// What a card's text says about itself: its title, its labels, the question, and the answer to show. Pure and defensive:
// half the subjects open with `**Title**｜label · label`, the rest are a bare question, and a few are fill-in sentences.
// `chapter`, `focus` and `talk` each hold this file; face.test.ts keeps the copies identical (a part may not import a part).
import type { CardLine } from "../../../contract";

export interface Face {
  /** null: the card has no title of its own, and `lead` is what to set as the heading */
  title: string | null;
  labels: string[];
  /** the question's first paragraph, when there is no title and it is plain prose */
  lead: string | null;
  /** the rest of the question, Markdown; may be empty */
  ask: string;
  answer: string;
}

const TITLED = /^\s*\*\*((?:(?!\*\*).)+)\*\*[ \t]*(?:｜(.*))?$/;
/** a line that starts something other than prose */
const BLOCK = /^\s*(?:```|~~~|\||<|#|>|[-*+]\s|\d+[.)、]\s*)/;
const CLOZE = /\{\{c\d+::(.*?)(?:::[^`]*?)?\}\}(?!\})/gs;
const GAP = "＿＿＿";

const labelsOf = (s: string): string[] =>
  s
    .split(/｜|\s·\s/)
    .map((x) => x.trim())
    .filter((x) => x && !x.includes("›")); // a path through a list repeats where the leaf sits

/** Fill-in cards carry their answer inside the sentence. Inside a code span no tag would survive, so the words go in bare. */
export function fillIn(q: string, open: boolean): string {
  let ticks = 0;
  let from = 0;
  return q.replace(CLOZE, (_m, inner: string, at: number) => {
    ticks += q.slice(from, at).split("`").length - 1;
    from = at + _m.length;
    if (!open) return GAP;
    return ticks % 2 ? inner : `<mark>${inner}</mark>`;
  });
}

function splitLead(q: string): { lead: string | null; ask: string } {
  const lines = q.split("\n");
  let n = 0;
  while (n < lines.length && lines[n]!.trim() && !BLOCK.test(lines[n]!)) n++;
  const lead = lines.slice(0, n).join("\n").trim();
  return lead ? { lead, ask: lines.slice(n).join("\n").trim() } : { lead: null, ask: q };
}

export function faceOf(card: Pick<CardLine, "q" | "a" | "type">): Face {
  const raw = (card.q ?? "").trim();
  const cloze = card.type === "cloze" || raw.search(CLOZE) >= 0;
  const q = cloze ? fillIn(raw, false) : raw;
  const answer = cloze ? [fillIn(raw, true), card.a].filter((x) => x?.trim()).join("\n\n") : (card.a ?? "");
  const cut = q.indexOf("\n");
  const head = TITLED.exec(cut < 0 ? q : q.slice(0, cut));
  if (!head) return { title: null, labels: [], answer, ...splitLead(q) };
  // the labels may sit inside the bold run: `**Title｜label · label**`
  const [title = "", ...inner] = head[1]!.split("｜");
  return { title: title.trim(), labels: labelsOf([...inner, head[2] ?? ""].join("｜")), lead: null, ask: cut < 0 ? "" : q.slice(cut).trim(), answer };
}

/** A label most cards of a leaf carry says nothing inside that leaf: what is left are the exceptions. */
export function ownLabels(faces: Face[]): string[][] {
  if (faces.length < 2) return faces.map((f) => f.labels);
  const count = new Map<string, number>();
  for (const f of faces) for (const l of new Set(f.labels)) count.set(l, (count.get(l) ?? 0) + 1);
  return faces.map((f) => f.labels.filter((l) => count.get(l)! * 2 <= faces.length));
}

/** A title as plain runs and code runs: "`map` 与 `as_completed`" */
export const runs = (s: string): { text: string; code: boolean }[] =>
  s
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((x) => (/^`[^`]+`$/.test(x) ? { text: x.slice(1, -1), code: true } : { text: x.replace(/\*\*|__/g, ""), code: false }));
