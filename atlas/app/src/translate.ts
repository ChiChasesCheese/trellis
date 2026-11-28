// The translate button: the same page, in English, through Google's translation proxy (translate.goog).
// The proxy serves https://<host>/<path> at https://<host, "-" doubled and "." turned into "-">.translate.goog/<path>
// and machine-translates the text, including what the app draws later. It loads `translate.html`, the same app without
// the content-security policy (the proxy injects Google's scripts, and serves our assets from our own host); index.html
// keeps the policy. Card HTML is sanitised in the app either way.

export const PROXY = ".translate.goog";

const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|\[::1\])|\.local$|\.ts\.net$/;

export const onProxy = (host: string): boolean => host.endsWith(PROXY);

export const proxyHost = (host: string): string => host.replace(/-/g, "--").replace(/\./g, "-") + PROXY;

export const originalHost = (proxy: string): string =>
  proxy
    .slice(0, -PROXY.length)
    .split("--")
    .map((part) => part.replace(/-/g, "."))
    .join("-");

interface Loc {
  protocol: string;
  hostname: string;
  pathname: string;
  search: string;
  hash: string;
}

const own = (search: string): string => {
  const q = new URLSearchParams(search);
  for (const k of [...q.keys()]) if (k.startsWith("_x_tr_")) q.delete(k);
  const s = q.toString();
  return s ? "&" + s : "";
};

/** This page in `lang` through the proxy, at the same place; null where the proxy cannot reach (http, a private host). */
export function translateUrl(loc: Loc, lang = "en"): string | null {
  if (loc.protocol !== "https:" || PRIVATE.test(loc.hostname) || onProxy(loc.hostname)) return null;
  const path = loc.pathname.replace(/(index|translate)\.html$/, "").replace(/\/?$/, "/") + "translate.html"; // either page of the app
  return `https://${proxyHost(loc.hostname)}${path}?_x_tr_sl=zh-CN&_x_tr_tl=${lang}&_x_tr_hl=${lang}${own(loc.search)}${loc.hash}`;
}

/** Back from the proxy to the original page, at the same place; null when not on the proxy. */
export function originalUrl(loc: Loc): string | null {
  if (!onProxy(loc.hostname)) return null;
  const q = own(loc.search).slice(1);
  return `https://${originalHost(loc.hostname)}${loc.pathname.replace(/translate\.html$/, "")}${q ? "?" + q : ""}${loc.hash}`;
}

/** On the proxy, Google adds `<base href="https://<original host>/…">`, so a link written `#/d/x` resolves to the
 * original site and a click leaves the translation. The app's own links are followed here instead: a plain click
 * changes only the hash; a click that asks for a new tab opens this page's address with that hash. */
export function keepLinksOnProxy(doc: Document = document): void {
  const follow = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button > 1) return;
    const a = (e.target as Element | null)?.closest?.("a[href]");
    const href = a?.getAttribute("href");
    if (!a || !href?.startsWith("#") || (a.getAttribute("target") ?? "_self") !== "_self") return;
    e.preventDefault();
    const loc = doc.defaultView!.location;
    if (e.button === 1 || e.metaKey || e.ctrlKey || e.shiftKey) doc.defaultView!.open(loc.href.split("#")[0] + href, "_blank", "noopener");
    else loc.hash = href;
  };
  doc.addEventListener("click", follow);
  doc.addEventListener("auxclick", follow);
}
