---
id: aiq-sparse-attention
node: t14.sparse-attention
type: qa
step: 1
tags: [面试题, aiei::14.13]
---
## Q
**Sparse attention · 模式与失败点**｜面试题 · 必会

什么是 sparse（structured）attention？常见的 pattern 有哪些？它最主要的失败模式是什么？

## A
**一句话：** 每个 token 只和一部分 token 算 attention（在保留的对上仍是精确 softmax），把 n² 降到 n·w（w 是每个 token 看的个数）。失败点是 pattern 不连通：该交流的两个 token 之间没有边，模型再「想」也看不到。

| 模式 | 怎么连 | 代表 |
|---|---|---|
| 滑窗 | 只看前后 w 个 | Mistral（4,096） |
| 全局 | 少数 token 与所有 token 互看 | Longformer |
| 块稀疏 | 按块连，带状或跨步 | BigBird |
| 随机 | 加几条随机长边 | BigBird |

```mermaid
flowchart TD
  A[第 1 页的定义] --> B[滑窗外 看不到]
  B --> C{有全局 token?}
  C -->|有| D[经全局 token 绕路]
  C -->|没有| E[信息丢失]
  B --> F[多层叠加逐层传]
```

- 滑窗在多层叠加下，信息可以逐层往外传：每层向外多 w 个位置，L 层理论感受野约 L × w。Mistral 7B 是 32 层 × 4,096 ≈ 13 万。但信号每过一跳就衰减，实际能精确取回的距离远小于这个数。
- 全局 token 像「总线」：摘要或特殊 token 汇总全文，所有 token 都读它。
- 块稀疏和随机连接用来给稀疏图提供远距离捷径。

**Staff 层：**
- 为什么失败是硬的：稠密 attention 想看远处只要把权重调高；稀疏 attention 的边是写死的，没有边就没有路。例如合同第 1 页定义的术语在第 50 页被引用，滑窗外又没有全局 token，这条依赖就永远建立不起来。
- 设计前要知道任务的依赖结构：局部性强（流式转写、聊天只看近期）适合滑窗；需要跨文档整体理解的就不适合。
- 滑窗还有一个工程收益：KV cache 可以只留最近 w 个 token（循环缓冲区），长度无关，显存固定。
- 现在的主流用法不是纯稀疏，而是在同一个模型里交错：多数层用滑窗，少数层用全局稠密 attention，既省 KV，又保留远距离通道。
