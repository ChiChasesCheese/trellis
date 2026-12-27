import { describe, expect, it } from "vitest";
import { renderCard } from "../../sanitize";
import { layered } from "./CardTextLayers";

const of = (md: string) => {
  const box = document.createElement("div");
  box.innerHTML = layered(renderCard(md));
  const all = (c: string) => [...box.querySelectorAll(c)].map((x) => x.textContent);
  return { heads: all(".ct-head"), terms: all(".ct-term"), text: box.textContent };
};

describe("layers in a card", () => {
  it("a paragraph that is only bold is a heading, also right above its list", () => {
    expect(of("**计算的层次（从大到小）：**\n- **整块 GPU：** H100 有 132 个。\n- 普通的一条，**重点**在这里。").heads).toEqual(["计算的层次（从大到小）："]);
    expect(of("**更有用的指标（NVIDIA DCGM 数据中心监控工具提供，可导出到 Prometheus）：**\n- 一").heads).toHaveLength(1);
    expect(of("**存储的层次**：\n\n| a | b |\n|---|---|\n| 1 | 2 |").heads).toEqual(["存储的层次："]);
  });
  it("bold that opens a bullet or a paragraph is a term, and so is one that ends in a colon later on", () => {
    expect(of("- **整块 GPU：** H100。\n- **`DCGM`：** 比例。").terms).toEqual(["整块 GPU：", "DCGM："]);
    expect(of("**对话模板：** 拼成一段。**开始 token（BOS）：** 放在最前面。").terms).toEqual(["对话模板：", "开始 token（BOS）："]);
  });
  it("stress inside a sentence stays stress, and a bold sentence is no heading", () => {
    expect(of("先经过**定序器**，再写日志。")).toMatchObject({ heads: [], terms: [] });
    expect(of("**一句完整的话，不是标题。**").heads).toEqual([]);
    expect(of("- **只有加粗**").heads).toEqual([]);
  });
  it("changes no character, and leaves diagrams and code as they were", () => {
    const html = renderCard("**头**\n\n```mermaid\nflowchart LR\n  A[\"**x**\"] --> B\n```\n\n<details><summary>想一想</summary>\n\n**答：** 好\n\n</details>");
    const out = layered(html);
    expect(out.replace(/ class="(ct-head|ct-term)"/g, "")).toBe(html);
  });
});
