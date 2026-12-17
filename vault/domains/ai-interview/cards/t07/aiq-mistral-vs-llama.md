---
id: aiq-mistral-vs-llama
node: t07.llama-rmsnorm-swiglu-rope-gqa-llama-architecture
type: qa
step: 3
tags: [面试题, aiei::7.23]
---
## Q
**Mistral · 与 LLaMA 的区别**｜面试题 · 追问

Mistral 的架构和 LLaMA 有什么不同？sliding window attention 带来什么？

## A
**一句话：** Mistral 7B 沿用 LLaMA 那套（RoPE、RMSNorm、SwiGLU、GQA），主要差异是 **sliding window attention（SWA）**：每层只看前面的 W = 4096 个 token，KV cache 因此有上限。它的 MoE 版本 Mixtral 则把 FFN 换成 8 个专家。

```
窗口 W = 3 的可见范围（✓ = 能看）
      t1 t2 t3 t4 t5
t5          ✓  ✓  ✓        # 只看最近 3 个，不是全部 5 个
```

**为什么长序列也不会「盲」：** 每层只看 4096，但上一层的 token 已经融合了它前面 4096 个的信息。叠 32 层后，信息理论上最远能传 32 × 4096 = 131,072 个 token。

**KV cache 有上限：** 用滚动缓冲区，第 i 个位置存在 i mod W 的槽里，旧的被覆盖。每 token 的 KV 是 32 × 2 × 8 × 128 × 2 = 128 KiB，W = 4096 时每个请求最多 512 MiB，不管序列多长。

| | LLaMA 3 8B | Mistral 7B |
|---|---|---|
| attention | 全局 | 滑动窗口 4096 |
| KV 头 | 8 | 8 |
| KV cache 随长度 | 线性增长 | 封顶 512 MiB |

**Mixtral 8×7B：** 每层 8 个 FFN 专家，每个 token 选 top-2。总参数约 46.7B，每 token 只用约 12.9B；之所以不是 8 × 7B = 56B，是因为 attention 和 embedding 是共享的，只有 FFN 复制了 8 份。

**Staff 层：**
- 「理论上能传 131K」不等于「用得上」：远处的信息要经过很多层逐步融合，每层都有损失，精确检索很远处的一个事实通常做不好。
- SWA 省的是 KV 显存和 attention 的计算，不省权重；它同时意味着不能原样做「整段文本互相查」的任务，需要全局层配合（后来的 Gemma 3 就混用局部和全局层）。
- Mistral 7B 的 v0.2 起（config 里 sliding_window 为空，上下文 32K）及后续一些模型取消了滑动窗口，回到全局 attention + 更长的上下文，说明窗口注意力在实践里并不是必选项。
- MoE 的显存按总参数算（46.7B bf16 要 93 GB 左右），延迟按激活参数算，部署时要把这一点算进显卡数量里。
