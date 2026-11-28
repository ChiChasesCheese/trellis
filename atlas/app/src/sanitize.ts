import DOMPurify from "dompurify";
import { Marked } from "marked";

const md = new Marked({ async: false, gfm: true, breaks: false });

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("rel", "noopener noreferrer");
    node.setAttribute("target", "_blank");
  }
});

export interface SanitizeOptions {
  /** data from another origin: no images either */
  external?: boolean;
}

/** Card text is markdown that may carry inline SVG. Everything goes through DOMPurify after marked.
 * Mermaid fences stay as code blocks (lazy rendering is a later round). */
export function renderCard(text: string, opts: SanitizeOptions = {}): string {
  const html = md.parse(text || "") as string;
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true, svg: true },
    FORBID_TAGS: ["style", "foreignObject", "form", "input", "iframe", "object", "embed", ...(opts.external ? ["img"] : [])],
    FORBID_ATTR: ["style"],
  });
}
