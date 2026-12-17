---
id: aiq-llama-recipe
node: t07.llama-rmsnorm-swiglu-rope-gqa-llama-architecture
type: qa
step: 1
tags: [面试题, aiei::7.21]
---
## Q
**LLaMA · 架构选择与为什么成为参考设计**｜面试题 · 必会

LLaMA 在架构上做了哪些关键选择？为什么它成了开源 LLM 的参考设计？

## A
**一句话：** LLaMA 没有发明新部件，而是把已被验证的改进组合成一个干净的 decoder-only：pre-RMSNorm、SwiGLU、RoPE、去掉 bias，后来加了 GQA。再加上权重和训练细节公开，其他模型直接沿用。

```mermaid
flowchart TD
  E[embedding] --> N1[RMSNorm]
  N1 --> A[GQA 加 RoPE]
  A --> R1[加残差]
  R1 --> N2[RMSNorm]
  N2 --> F[SwiGLU FFN]
  F --> R2[加残差]
  R2 --> H[末尾 RMSNorm]
```

上图是一层的结构，重复 L 次（残差支路略）。

| 选择 | 取代了 | 好处 |
|---|---|---|
| Pre-RMSNorm | post-LayerNorm | 深层稳定；norm 更省 |
| SwiGLU | ReLU / GELU 的 FFN | 同参数下 loss 更低 |
| RoPE（每层） | 输入处加位置向量 | 相对位置，能插值扩上下文 |
| 无 bias | 线性层带 bias | 少一点参数和访存，质量不降 |
| GQA | 每个 head 一组 K/V | KV cache 缩小数倍 |

**GQA 的账：** LLaMA-3 8B 有 32 个 query head 共用 8 组 K/V，KV cache 是 MHA 的 1/4：8K 上下文每个请求约 1 GiB，而不是 4 GiB。

**为什么成了参考：** 权重和训练配方公开，从 7B 到 70B 都能用，规模之间一致；每个部件在小模型上就能验证，没有谁需要花很多算力去复现；而且结构简单，Hugging Face、vLLM、llama.cpp 都为它做了优化，别的模型只要做成同样的结构，就能直接继承整个工具链。

**Staff 层：**
- 这套组合不是最优，是「可复现、不容易出错」。后来的模型沿着它再改：给 q、k 加归一化（QK-norm）、MoE（DeepSeek、Mixtral、Qwen 的 MoE 版本）、MLA 压缩 KV、局部和全局 attention 层交替（Gemma 3 约每 5 个局部层配 1 个全局层，局部窗口 1024）。
- 无 bias 的收益不大，主要是简化和少量访存；去掉它不会让质量变差，但也不是性能提升的主要来源。
- 看别人的配置文件时，先对这五项：norm 类型和位置、FFN 激活和中间维度、位置编码及 base、KV 头数、是否绑定 embedding。其余都是规模参数。
