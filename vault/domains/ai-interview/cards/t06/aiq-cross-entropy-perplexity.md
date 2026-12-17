---
id: aiq-cross-entropy-perplexity
node: t06.cross-entropy-perplexity
type: qa
step: 2
tags: [面试题, aiei::6.10]
---
## Q
**Perplexity · 从 cross-entropy 推出来**｜面试题 · 必会

Perplexity 和 cross-entropy 是什么数学关系？为什么说它是“等效选项数”？

## A
**一句话：** Perplexity = exp（平均 cross-entropy），用 ln 算就是 eᴸ，用 log₂ 算就是 2ᴸ。数学上它是正确 token 概率的**几何平均的倒数**，“等效选项数”的读法就是这么来的。

**推导：** 平均 loss `L = −(1/N)·Σ ln pᵢ`，所以 `exp(L) = (Πᵢ pᵢ)^(−1/N)`，即各个 pᵢ 几何平均的倒数。如果每步都是 1/k 的均匀猜测，pᵢ = 1/k，PPL = k。

**对应关系：**

| 平均 loss（nat） | PPL | 含义 |
|---|---|---|
| 0 | 1 | 每步百分百确定 |
| 2.3 | 9.97 ≈ 10 | 像在 10 个里猜 |
| 11.76 | 128,000 | 词表 12.8 万上的均匀猜测 |

最后一行是随机初始化的起点：PPL = 词表大小，训练就是把它压下来。

**单位换算：** 2.3 nat ÷ ln2 = 3.318 bit，2^3.318 ≈ 9.97，与 e^2.3 一致。底数不同，PPL 相同。

**Staff 层：**
- Loss 的小变化在 PPL 上是乘性的：loss 降 0.01，PPL 降约 1%；降 0.1，PPL 降约 9.5%。看 scaling 曲线用 loss，向别人解释才换成 PPL。
- PPL 是 loss 的单调函数，不含更多信息，所以排序、早停、选 checkpoint 用 loss 即可。
- “几何平均”决定了它对极低概率的 token 很敏感：一个 p = 1e-6 的 token 在 N = 1000 时就让 PPL 乘以 e^(13.8/1000) ≈ 1.014，罕见 token 的预测质量主导尾部。
