import { describe, expect, it, vi } from "vitest";
import { keepLinksOnProxy, originalHost, originalUrl, proxyHost, translateUrl } from "./translate";

const at = (href: string) => {
  const u = new URL(href);
  return { protocol: u.protocol, hostname: u.hostname, pathname: u.pathname, search: u.search, hash: u.hash };
};

describe("translate", () => {
  it("names the proxy host the way translate.goog does, and back", () => {
    expect(proxyHost("chichasescheese.github.io")).toBe("chichasescheese-github-io.translate.goog");
    expect(proxyHost("my-site.example.org")).toBe("my--site-example-org.translate.goog");
    expect(originalHost("my--site-example-org.translate.goog")).toBe("my-site.example.org");
  });

  it("sends the reader to translate.html through the proxy, at the same place", () => {
    expect(translateUrl(at("https://chichasescheese.github.io/trellis/#/d/kafka/n/core"))).toBe(
      "https://chichasescheese-github-io.translate.goog/trellis/translate.html?_x_tr_sl=zh-CN&_x_tr_tl=en&_x_tr_hl=en#/d/kafka/n/core",
    );
    expect(translateUrl(at("https://a.example.com/index.html?data=./other/#/"))).toBe(
      "https://a-example-com.translate.goog/translate.html?_x_tr_sl=zh-CN&_x_tr_tl=en&_x_tr_hl=en&data=.%2Fother%2F#/",
    );
  });

  it("from the original host's translate.html (where Google's 'view original' lands) it does not add a second one", () => {
    expect(translateUrl(at("https://chichasescheese.github.io/trellis/translate.html#/d/sysdesign"))).toBe(
      "https://chichasescheese-github-io.translate.goog/trellis/translate.html?_x_tr_sl=zh-CN&_x_tr_tl=en&_x_tr_hl=en#/d/sysdesign",
    );
    expect(translateUrl(at("https://chichasescheese.github.io/trellis/index.html#/"))).toBe(
      "https://chichasescheese-github-io.translate.goog/trellis/translate.html?_x_tr_sl=zh-CN&_x_tr_tl=en&_x_tr_hl=en#/",
    );
  });

  it("offers nothing where the proxy cannot reach", () => {
    for (const h of ["http://example.com/", "https://localhost:4173/", "https://127.0.0.1/", "https://100.107.177.18/", "https://box.tail1.ts.net/"])
      expect(translateUrl(at(h))).toBeNull();
  });

  it("comes back from the proxy to the original page, keeping the place and dropping the proxy's parameters", () => {
    expect(originalUrl(at("https://chichasescheese-github-io.translate.goog/trellis/translate.html?_x_tr_sl=zh-CN&_x_tr_tl=en&_x_tr_hl=en#/d/kafka"))).toBe(
      "https://chichasescheese.github.io/trellis/#/d/kafka",
    );
    expect(originalUrl(at("https://chichasescheese.github.io/trellis/"))).toBeNull();
  });
});

describe("links on the proxy", () => {
  it("follows the app's own links by hash, so Google's <base> cannot send the reader to the original site", () => {
    const base = document.createElement("base");
    base.href = "https://original.example/trellis/translate.html";
    document.head.appendChild(base);
    document.body.innerHTML = '<a id="in" href="#/d/kafka">Kafka</a><a id="out" href="https://example.org/">x</a>';
    keepLinksOnProxy();
    const inner = new MouseEvent("click", { bubbles: true, cancelable: true });
    document.getElementById("in")!.dispatchEvent(inner);
    expect(inner.defaultPrevented).toBe(true);
    expect(location.hash).toBe("#/d/kafka");
    const outer = new MouseEvent("click", { bubbles: true, cancelable: true });
    document.getElementById("out")!.addEventListener("click", (e) => e.preventDefault()); // keep jsdom from navigating
    document.getElementById("out")!.dispatchEvent(outer);
    expect(location.hash).toBe("#/d/kafka"); // an outside link is left to the browser
    base.remove();
  });

  it("a click asking for a new tab opens this page's address with the link's hash", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    document.body.innerHTML = '<a id="in" href="#/d/hft">HFT</a>';
    document.getElementById("in")!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }));
    expect(open).toHaveBeenCalledWith(location.href.split("#")[0] + "#/d/hft", "_blank", "noopener");
    open.mockRestore();
  });
});
