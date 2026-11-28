export type Route =
  | { name: "overview" }
  | { name: "domain"; id: string; node: string | null }
  | { name: "present"; id: string };

const dec = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(dec);
  if (parts[0] === "d" && parts[1]) return { name: "domain", id: parts[1], node: parts[2] === "n" && parts[3] ? parts[3] : null };
  if (parts[0] === "present" && parts[1]) return { name: "present", id: parts[1] };
  return { name: "overview" };
}

export function hrefFor(r: Route): string {
  const e = encodeURIComponent;
  if (r.name === "domain") return `#/d/${e(r.id)}${r.node ? `/n/${e(r.node)}` : ""}`;
  if (r.name === "present") return `#/present/${e(r.id)}`;
  return "#/";
}
