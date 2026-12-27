import { describe, expect, it } from "vitest";
import { best, entry, initials, split } from "./search";

const of = (...xs: string[]) => xs.map((x) => entry(x, x));
describe("search", () => {
  it("finds Chinese by its pinyin initials", () => {
    expect(["一致性", "幂等", "偏移量", "熔断"].map(initials)).toEqual(["yzx", "md", "pyl", "rd"]);
    expect(best(of("分区", "强一致性模型", "一致性哈希"), "yzx", 5).map((e) => e.data)).toEqual(["一致性哈希", "强一致性模型"]);
  });
  it("whole, then start, then word start, then inside", () => {
    expect(best(of("unredis", "about redis", "redis cluster", "redis"), "Redis", 9).map((e) => e.data)).toEqual(["redis", "redis cluster", "about redis", "unredis"]);
  });
  it("takes words in any order, and keeps only n", () => {
    expect(best(of("Kafka consumer lag", "consumer"), "lag kafka", 3).map((e) => e.data)).toEqual(["Kafka consumer lag"]);
    expect(best(of("a1", "a2", "a3"), "a", 2)).toHaveLength(2);
    expect(best(of("a"), "  ", 2)).toEqual([]);
  });
  it("answers over 20,000 names within a frame", () => {
    const many = Array.from({ length: 20000 }, (_, i) => entry(`第 ${i} 张 复制协议 replication ${i}`, i));
    best(many, "warm", 9);
    // the best of five: what the code needs, not what else the machine is doing
    const took = Array.from({ length: 5 }, () => {
      const t = performance.now();
      best(many, "协议 rep", 9);
      return performance.now() - t;
    });
    expect(Math.min(...took)).toBeLessThan(50);
  });
  it("marks the hit", () => expect(split("副本 ISR 集合", "isr")).toEqual(["副本 ", "ISR", " 集合"]));
});
