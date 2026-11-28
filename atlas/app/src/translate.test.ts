import { describe, expect, it } from "vitest";
import { originalHost, originalUrl, proxyHost, translateUrl } from "./translate";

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
