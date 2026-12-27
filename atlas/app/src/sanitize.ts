import DOMPurify from "dompurify";
import { Marked, Tokenizer, type Tokens } from "marked";

// a private instance: the hooks below must not touch anything else that uses DOMPurify (the diagram library does)
const purify = DOMPurify(window);

const md = new Marked({ async: false, gfm: true, breaks: false });

// CommonMark will not open or close `**` against CJK punctuation: in `结束。**自己` the closing run sits between a
// punctuation mark and a letter, so marked leaves both runs as text. Python-Markdown, which builds the Anki cards, bolds
// it, and a card should read the same in both. So where marked's own rule finds nothing, a `**` run that is not followed
// by whitespace is closed by the next `**` run that is not preceded by whitespace (Python-Markdown's rule). The search
// runs on marked's masked source, so a `**` inside a code span or a link never closes it; `***` runs are left alone.
function strongCjk(this: Tokenizer, src: string, maskedSrc: string, prevChar = ""): Tokens.Strong | Tokens.Em | undefined {
  const own = Tokenizer.prototype.emStrong.call(this, src, maskedSrc, prevChar);
  if (own) return own;
  if (prevChar === "*" || !/^\*\*[^\s*]/.test(src)) return undefined;
  const masked = maskedSrc.slice(maskedSrc.length - src.length);
  for (let j = masked.indexOf("**", 3); j !== -1; j = masked.indexOf("**", j + 1)) {
    if (/\s|\*/.test(masked.charAt(j - 1)) || masked.charAt(j + 2) === "*") continue;
    const text = src.slice(2, j);
    return { type: "strong", raw: src.slice(0, j + 2), text, tokens: this.lexer.inlineTokens(text) };
  }
  return undefined;
}
md.use({ tokenizer: { emStrong: strongCjk } });

// Card text is markdown that may carry inline SVG. It goes through marked, then through DOMPurify with an allowlist of
// tags and attributes (not a profile): whatever the export (nh3) let through, the page does not trust it.
const TEXT_TAGS = "p br hr div span b strong i em u s del ins sub sup small mark code pre kbd samp var blockquote ul ol li dl dt dd table thead tbody tfoot tr th td caption colgroup col h1 h2 h3 h4 h5 h6 a img details summary figure figcaption abbr cite q".split(" ");
const SVG_TAGS = "svg g path rect circle ellipse line polyline polygon text tspan defs marker title desc".split(" ");
// never allowed, even if a later edit adds them to a list above
const FORBID_TAGS = ["style", "script", "image", "use", "foreignObject", "form", "button", "input", "textarea", "select", "option", "audio", "video", "source", "track", "iframe", "frame", "object", "embed", "link", "meta", "base", "canvas", "math"];
const HTML_ATTRS = "class href src alt title colspan rowspan align start open lang dir width height aria-label aria-hidden role".split(" ");
const SVG_ATTRS = "id viewBox width height x y cx cy r rx ry x1 y1 x2 y2 dx dy d points fill fill-rule fill-opacity clip-rule stroke stroke-width stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity opacity transform text-anchor font-size font-family font-weight font-style dominant-baseline alignment-baseline letter-spacing marker-start marker-mid marker-end markerWidth markerHeight markerUnits refX refY orient preserveAspectRatio focusable".split(" ");
// attributes that are dropped from every element, whatever else says they are fine
const DROP_ATTRS = ["name", "style", "class", "slot", "is", "srcdoc", "formaction", "ping"];
// a presentation attribute may point at a marker or paint inside the same card: url(#id)
const LOCAL_REF = /^url\(\s*#([\w-]+)\s*\)$/;

export interface SanitizeOptions {
  /** data from another origin: no images, and no URL left in any href or src */
  external?: boolean;
}

let uid = 0;
let scope = { external: false, prefix: "ix0-" };

purify.addHook("afterSanitizeAttributes", (node) => {
  // the one class kept: marked's `language-x` on a code block, which the lazy mermaid renderer will look for
  const lang = node.tagName === "CODE" ? node.getAttribute("class") : null;
  for (const a of DROP_ATTRS) node.removeAttribute(a);
  if (lang && /^language-[\w-]{1,24}$/.test(lang)) node.setAttribute("class", lang);
  const isSvg = node.namespaceURI === "http://www.w3.org/2000/svg";
  // `id` is kept on SVG only, renamed per card, so a marker still finds its arrowhead and nothing can clobber the page
  const id = node.getAttribute("id");
  if (id !== null) {
    if (isSvg && /^[\w-]+$/.test(id)) node.setAttribute("id", scope.prefix + id);
    else node.removeAttribute("id");
  }
  for (const attr of Array.from(node.attributes)) {
    const v = attr.value;
    if (!/url\s*\(/i.test(v)) continue;
    const m = LOCAL_REF.exec(v.trim());
    if (isSvg && m) node.setAttribute(attr.name, `url(#${scope.prefix}${m[1]})`);
    else node.removeAttribute(attr.name);
  }
  // links and sources: http(s) only (no mailto:, no #fragment that would move the page's own router), none when external
  for (const name of ["href", "src", "xlink:href"]) {
    const v = node.getAttribute(name);
    if (v !== null && (scope.external || !/^https?:\/\//i.test(v.trim()))) node.removeAttribute(name);
  }
  if (node.tagName === "A") {
    node.setAttribute("rel", "noopener noreferrer");
    node.setAttribute("target", "_blank");
  }
  if (node.tagName === "IMG") {
    node.setAttribute("referrerpolicy", "no-referrer");
    node.setAttribute("loading", "lazy");
  }
});

export function renderCard(text: string, opts: SanitizeOptions = {}): string {
  // Markdown right under a drawing: without a blank line the parser takes it for more of the drawing's HTML
  const html = md.parse((text || "").replace(/(<\/svg>[ \t]*)\n(?=[^\s<])/g, "$1\n\n")) as string;
  scope = { external: !!opts.external, prefix: `ix${++uid}-` };
  return purify.sanitize(html, {
    ALLOWED_TAGS: [...TEXT_TAGS, ...SVG_TAGS],
    ALLOWED_ATTR: [...HTML_ATTRS, ...SVG_ATTRS],
    FORBID_TAGS: [...FORBID_TAGS, ...(opts.external ? ["img"] : [])],
    FORBID_ATTR: DROP_ATTRS.filter((a) => a !== "class"),
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
    USE_PROFILES: false,
  });
}

/** Only http and https become links; anything else (javascript:, data:, a bare path) stays text. */
export function safeHttpUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}
