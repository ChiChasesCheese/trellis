// Names that have to be short. A card's name comes cut from the export ("在 Kafka 里，跟随者副本（follower replica，不直…"), a
// title may be wider than its place: what is left must still read as a name, so nothing is ever cut inside a bracket.

const PAIR: Record<string, string> = { "（": "）", "(": ")", "「": "」", "『": "』", "《": "》", "“": "”" };
const ROUND = "（(";
/** what is open at the end of a text, outermost first: the bracket and where it stands */
function openAt(s: string): { c: string; i: number }[] {
  const up: { c: string; i: number }[] = [];
  [...s].reduce((i, c) => {
    if (PAIR[c]) up.push({ c, i });
    else if (up.length && PAIR[up.at(-1)!.c] === c) up.pop();
    return i + c.length;
  }, 0);
  return up;
}
/** Ends a cut text well: an explanation in round brackets that was cut goes, a quotation that was cut is closed. */
function close(s: string): string {
  let text = s.replace(/[\s，,、；;：:。.…]+$/, "");
  const round = openAt(text).find((o) => ROUND.includes(o.c));
  if (round) {
    const before = text.slice(0, round.i).trimEnd();
    // a name that is all bracket keeps it
    if ([...before].length >= 4) text = before.replace(/[\s，,、；;：:]+$/, "");
  }
  // an opening quotation mark with nothing after it says nothing
  text = text.replace(/[「『《“（(\s]+$/, "");
  return `${text}…${openAt(text).reverse().map((o) => PAIR[o.c]).join("")}`;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const bare = (t: string): string => t.replace(/[（(][^）)]*[）)]\s*$/, "").trim() || t;
/** A title without what stands in brackets at its end or after a colon: "Kubernetes：从零到 2026 实践" is "Kubernetes". */
export const shortName = (t: string): string => bare(t).split(/[：:]/)[0]!.trim() || t;

/** A card's name inside its subject: "在 Kafka 里，" says nothing there, and a name the export cut ends well. */
export function cardName(label: string, subject = ""): string {
  const of = shortName(subject);
  const lead = of && new RegExp(`^(?:(?:在|对于?|关于)\\s*${escape(of)}\\s*(?:里面?|中)?\\s*[，,：:]|${escape(of)}\\s*(?:里面?|中)?\\s*[，,：:])\\s*`, "i");
  const rest = lead ? label.replace(lead, "") : label;
  const text = [...rest].length >= 4 ? rest : label;
  return /…$|\.\.\.$/.test(text) ? close(text.replace(/(?:…|\.\.\.)$/, "")) : text;
}

/** The longest way to say a title that fits: whole, without its last bracket, before its colon, without any bracket, or cut. */
export function fitName(title: string, fits: (s: string) => boolean): string {
  const plain = title.replace(/[（(][^（()）]*[）)]/g, "").replace(/\s{2,}/g, " ").trim();
  const ways = [title, bare(title), shortName(title), plain, shortName(plain)].filter(Boolean);
  const hit = ways.find(fits);
  if (hit) return hit;
  const chars = [...(ways[3] ?? title)];
  let [lo, hi] = [1, chars.length];
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (fits(close(chars.slice(0, mid).join("")))) lo = mid;
    else hi = mid - 1;
  }
  return close(chars.slice(0, lo).join(""));
}
