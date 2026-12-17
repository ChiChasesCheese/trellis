---
id: aiq-activation-quantization
node: t13.gptq-awq-activation-quantization
type: qa
step: 3
tags: [面试题, aiei::13.12]
---
## Q
**Activation quantization · 离群值**｜面试题 · 必会

weight-only 量化已经能压显存了，为什么还想把 activation 也量化？为什么 activation 比 weight 难量化得多？LLM.int8() 和 SmoothQuant 怎么解决？

## A
**一句话：** 想让矩阵乘本身用 INT8 tensor core（算力约为 FP16 的 2 倍），两个操作数都得是 INT8，所以 activation 也要量化。难点是 activation 里少数通道的值比其他大几十倍（outlier），scale 被它们撑大，其余通道就只剩几个整数格可用。

```mermaid
flowchart TD
  A[activation 有离群通道] --> B[离群通道留 FP16]
  A --> C[难度搬给权重]
  B --> D[混合精度 kernel 较慢]
  C --> E[统一 W8A8 kernel]
```

- **LLM.int8()：** 把离群通道（占比很小）拆出来，用 FP16 乘，其余通道走 INT8，再把两部分结果相加。质量好，但混合精度的 kernel 慢，省显存多于提速。
- **SmoothQuant：** 离线用一个逐通道缩放 sⱼ 把难度从激活转给权重，输出不变：

```
Y = (X · diag(s)⁻¹) · (diag(s) · W)
sⱼ = max|Xⱼ|^α / max|Wⱼ|^(1−α)
```

α 控制转移多少难度，常取 0.5。

激活通道被除以 sⱼ 后峰值被压平，权重通道乘上 sⱼ（权重分布本来均匀，扛得住），两边都好量化，得到统一的 W8A8 kernel，prefill 和 decode 都能用上。

**Staff 层：**
- 为什么先量化权重再考虑激活：权重是静态的，可以离线慢慢调；激活随输入变，要么用校准得到的静态 scale，要么运行时逐 token 动态算 scale，后者准但多一步统计开销。
- 激活量化在 prefill（算力受限）时才有大收益；decode 是带宽受限，权重压成 INT4 往往比 W8A8 更有效。
- H100 上 FP8 的指数位天然容忍离群值，很多团队直接用 FP8 W8A8，不再折腾 SmoothQuant。
