export type Route =
  | { name: "overview" }
  | { name: "domain"; id: string; node: string | null; card: string | null }
  | { name: "present"; id: string };

const dec = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/** `#/`, `#/d/<id>`, `#/d/<id>/n/<node>`, `#/d/<id>/c/<card>`, `#/present/<id>` */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(dec);
  if (parts[0] === "d" && parts[1]) {
    const arg = parts[3];
    return { name: "domain", id: parts[1], node: parts[2] === "n" && arg ? arg : null, card: parts[2] === "c" && arg ? arg : null };
  }
  if (parts[0] === "present" && parts[1]) return { name: "present", id: parts[1] };
  return { name: "overview" };
}

export function hrefFor(r: Route): string {
  const e = encodeURIComponent;
  if (r.name === "domain") return `#/d/${e(r.id)}${r.card ? `/c/${e(r.card)}` : r.node ? `/n/${e(r.node)}` : ""}`;
  if (r.name === "present") return `#/present/${e(r.id)}`;
  return "#/";
}

/** A link into a domain: to the domain itself, to one of its nodes, or to one card. */
export const domainHref = (id: string, at: { node?: string; card?: string } = {}): string => hrefFor({ name: "domain", id, node: at.node ?? null, card: at.card ?? null });
