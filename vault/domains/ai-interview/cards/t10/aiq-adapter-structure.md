---
id: aiq-adapter-structure
node: t10.adapters
type: qa
step: 1
tags: [面试题, aiei::10.8]
---
## Q
**Adapters · 在 Transformer 里怎么工作**｜面试题 · 必会

adapter 是怎么插进 Transformer 的？结构和参数量是什么？

## A
**一句话：** Adapter 是插在 Transformer 层里的小瓶颈 MLP：把隐状态降到小维度 m，过非线性，再升回 d，结果通过残差加回原隐状态。只训练这些小模块，底座冻结。

```
h' = h + W_up · σ( W_down · h )
W_down ∈ ℝ^(m × d)   降维
W_up   ∈ ℝ^(d × m)   升维，初始化接近 0，起步时 h' ≈ h
m ≪ d（例如 d = 4096，m = 64）
```

```mermaid
flowchart TD
  A[attention 子层] --> B[adapter]
  B --> C[残差加回]
  C --> D[前馈子层]
  D --> E[adapter]
  E --> F[残差加回]
```

- 常见放法：每个 Transformer 层里有两个，分别放在 attention 子层和前馈子层之后；也有只放一个的变体，参数更少。
- 残差让它"在原计算上加一个修正"，不替换预训练的计算；初始接近 0 保证训练起点就是底座。
- 切换任务：底座不变，换一套 adapter 权重。

**参数量（先说假设）：** d = 4096，m = 64，32 层，每层 2 个 adapter：
- 一个 adapter：4096 × 64 + 64 + 64 × 4096 + 4096 = 528,448。
- 总计：528,448 × 2 × 32 = 33.8M，约占 7B 模型的 0.5%。
- m 是容量旋钮：m 翻倍，参数翻倍。

**Staff 层：**
- Adapter 是最早的 PEFT 方法之一，思路成熟，但它引入了**串在主路径上的新层**，这决定了它的推理延迟特征：不能像 LoRA 那样合并掉。
- 非线性使它的表达力不受秩的限制，在需要非线性修正时有理论优势；实践中 LoRA 凭借可合并和简单占了上风。
- 多任务时可以把多个 adapter 并联、融合（如 AdapterFusion）。这类做法需要额外的推理计算，现在多被 LoRA 加路由取代。
