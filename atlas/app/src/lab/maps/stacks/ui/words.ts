/** A card's question as plain text. */
export function questionOf(q: string): string {
  return q
    .replace(/```[\s\S]*?(```|$)|<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, "＿＿＿")
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*[-+>#]+\s+/gm, "")
    .replace(/[*`_|~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const PAIRS = ["（）", "()", "「」", "《》", "“”", "【】"] as const;

/** A name that was cut in the middle of a bracket or a word, cut again where it can be read: "跟随者副本（follower repl…"
 * becomes "跟随者副本…". A name that was not cut stays as it is. */
export function shortName(name: string): string {
  const cut = name.trim();
  if (!cut.endsWith("…")) return cut;
  let s = cut.slice(0, -1).trimEnd();
  for (const [open = "", close = ""] of PAIRS) {
    const at = s.lastIndexOf(open);
    if (at > 3 && s.indexOf(close, at) < 0) s = s.slice(0, at);
  }
  if (s.length + 1 === cut.length) s = s.replace(/(?<=[^\x00-\x7f]\s?)[A-Za-z][\w.-]*$/, "");
  s = s.replace(/[\s，、：；。,;:.·（(「《-]+$/, "");
  return s.length > 3 ? `${s}…` : cut;
}
