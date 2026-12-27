// What each bold run in a card is for, told from where it stands. Card text has no headings of its own: a paragraph that is
// only bold is one, and bold that opens a bullet or a sentence and ends in a colon names what follows. Only classes are
// added; not a character changes. Input and output are sanitised HTML.

/** longer than this a bold paragraph is a statement someone stressed, not a heading; one that ends in a colon may run on */
const HEADING = 42;
const RUN_ON = 90;
const text = (n: Node | null): string => n?.textContent?.trim() ?? "";
const isBold = (n: Node | null): n is Element => n instanceof Element && /^(STRONG|B)$/.test(n.tagName);
const kids = (e: Element): Node[] => [...e.childNodes].filter((n) => n.nodeType !== Node.COMMENT_NODE && text(n) !== "");

export function layered(html: string): string {
  if (!/<(strong|b)\b/.test(html)) return html;
  const box = document.createElement("template");
  box.innerHTML = html;
  for (const el of box.content.querySelectorAll("p, li")) {
    const [first, ...rest] = kids(el);
    if (!first) continue;
    const alone = rest.every((n) => /^[：:]$/.test(text(n)));
    const inList = !!el.closest("li");
    if (isBold(first)) {
      if (alone && !inList && text(first).length <= (/[：:]$/.test(text(el)) ? RUN_ON : HEADING) && !/[。.！!；;]$/.test(text(first))) el.classList.add("ct-head");
      else first.classList.add("ct-term");
    }
    // a second term further into the same paragraph: 「…换行。**开始 token：** 放在…」
    for (const b of rest) if (isBold(b) && /[：:]$/.test(text(b))) b.classList.add("ct-term");
  }
  return box.innerHTML;
}
