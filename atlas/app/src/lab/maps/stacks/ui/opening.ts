/** The words a card's question goes on with after its name, as plain text: what shows on the one sheet that lies open. */
export function opening(q: string, name: string): string {
  const text = q
    .replace(/```[\s\S]*?(```|$)|<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*[-+>#]+\s+/gm, "")
    .replace(/[*`_|~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const lead = name.replace(/…$/, "").trim();
  if (!lead) return text;
  // the name is the question's first words, cut short: go on where it stopped
  if (name.endsWith("…") && text.startsWith(lead)) return "…" + text.slice(lead.length);
  const at = text.indexOf(lead);
  return at >= 0 && at < 40 ? text.slice(at + lead.length).replace(/^[\s。.:：,，]+/, "") : text;
}
