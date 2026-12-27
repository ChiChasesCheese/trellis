// Search over everything with a name: commands, subjects, topics, cards. Pure; the palette only draws what this returns.
// No dictionary: a Chinese character's pinyin initial comes from the browser's own pinyin collation.

const LETTERS = "abcdefghjklmnopqrstwxyz";
const FIRSTS = [..."阿八嚓哒妸发旮哈讥咔垃妈拏噢妑七呥仨他屲夕丫帀"]; // the first character of each letter, in that collation
const HAN = /[\u4e00-\u9fff]/;
const collator = new Intl.Collator("zh-Hans-CN-u-co-pinyin");
const memo = new Map<string, string>();
const canPinyin = collator.compare("八", "波") < 0 && collator.compare("一", "中") < 0;

function initial(ch: string): string {
  const had = memo.get(ch);
  if (had !== undefined) return had;
  let lo = 0;
  let hi = FIRSTS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (collator.compare(FIRSTS[mid]!, ch) <= 0) lo = mid;
    else hi = mid - 1;
  }
  memo.set(ch, LETTERS[lo]!);
  return LETTERS[lo]!;
}
/** "一致性 consistency" -> "yzx consistency" */
export const initials = (s: string): string => (canPinyin ? Array.from(s, (c) => (HAN.test(c) ? initial(c) : c)).join("") : "");

export interface Entry<T = unknown> {
  text: string;
  /** lower-cased `text`, prepared once */
  low: string;
  /** pinyin initials, when the text has Chinese in it */
  py: string;
  /** a gentle preference between equals: 1 is neutral */
  weight: number;
  data: T;
}
export const entry = <T>(text: string, data: T, weight = 1): Entry<T> => ({ text, low: text.toLowerCase(), py: HAN.test(text) ? initials(text).toLowerCase() : "", weight, data });

/** 0: no match. Whole > start > start of a word > inside > initials > every word somewhere. */
export function score(e: Pick<Entry, "low" | "py">, q: string): number {
  if (!q) return 0;
  const i = e.low.indexOf(q);
  if (i >= 0) {
    const short = 1 / (1 + e.low.length / 200); // of two matches the shorter name says it more exactly
    if (e.low.length === q.length) return 100;
    if (i === 0) return 80 * short;
    return (/[\s（(「『、，：:·./_-]/.test(e.low[i - 1]!) || HAN.test(e.low[i - 1]!) ? 62 : 45) * short;
  }
  if (e.py && /^[a-z]{2,}$/.test(q)) {
    const j = e.py.indexOf(q);
    if (j >= 0) return j === 0 ? 40 : 24;
  }
  const words = q.split(/\s+/);
  return words.length > 1 && words.every((w) => e.low.includes(w)) ? 34 : 0;
}

/** The best `n`, in one pass and without sorting what cannot make it: 20,000 names answer within a keystroke. */
export function best<T>(entries: Entry<T>[], query: string, n: number): Entry<T>[] {
  const q = query.trim().toLowerCase();
  const top: { s: number; e: Entry<T> }[] = [];
  for (const e of entries) {
    const s = score(e, q) * e.weight;
    if (s <= 0 || (top.length === n && s <= top[n - 1]!.s)) continue;
    let i = top.length;
    while (i > 0 && top[i - 1]!.s < s) i--;
    top.splice(i, 0, { s, e });
    if (top.length > n) top.pop();
  }
  return top.map((t) => t.e);
}

/** Where the query sits in the text, for the mark: [before, hit, after]; no hit for a match by initials. */
export function split(text: string, query: string): [string, string, string] {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  return i < 0 ? [text, "", ""] : [text.slice(0, i), text.slice(i, i + q.length), text.slice(i + q.length)];
}
