import { describe, expect, it } from "vitest";
import { cardName, fitName, shortName } from "./names";

describe("card names", () => {
  it("never end inside a bracket", () => {
    expect(cardName("在 Kafka 里，跟随者副本（follower replica，不直…", "Kafka")).toBe("跟随者副本…");
    expect(cardName("为什么「一个副本是否在 ISR（in-sync replicas，同步…", "Kafka")).toBe("为什么「一个副本是否在 ISR…」");
    expect(cardName("（follower replica，不直…")).toBe("（follower replica，不直…）");
    expect(cardName("一个跟随者副本（follower replica）在什么条件下会被首领…")).toBe("一个跟随者副本（follower replica）在什么条件下会被首领…");
  });
  it("drop the subject they already stand in, and nothing else", () => {
    expect(cardName("Kafka：偏移量", "Kafka")).toBe("Kafka：偏移量");
    expect(cardName("Kafka：偏移量存在哪里", "Kafka")).toBe("偏移量存在哪里");
    expect(cardName("Kafka 中的「首选首领」是什么", "Kafka")).toBe("Kafka 中的「首选首领」是什么");
    expect(cardName("在 C++ 里，值类别有几种", "C++")).toBe("值类别有几种");
  });
  it("leave a whole name alone", () => expect(cardName("复制协议", "")).toBe("复制协议"));
});
describe("titles in a narrow place", () => {
  const within = (n: number) => (s: string) => [...s].length <= n;
  it("give up the least that is needed", () => {
    const t = "批处理（batch）：吞吐量的影响（throughput）";
    expect(fitName(t, within(40))).toBe(t);
    expect(fitName(t, within(20))).toBe("批处理（batch）：吞吐量的影响");
    expect(fitName(t, within(12))).toBe("批处理（batch）");
    expect(fitName(t, within(4))).toBe("批处理");
  });
  it("are cut outside brackets when nothing shorter is left", () => {
    expect(fitName("跨集群镜像的应用场景与多集群架构", within(8))).toBe("跨集群镜像的应…");
    expect(shortName("Kubernetes：从零到 2026 实践")).toBe("Kubernetes");
  });
});
