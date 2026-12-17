---
id: aiq-decode-biggest-lever
node: t13.decode-memory-bound-arithmetic-intensity-rooflin
type: qa
step: 3
tags: [面试题, aiei::13.4]
---
## Q
**加速 decode · 最大的杠杆**｜面试题 · 必会

decode 受限于带宽，要让单条请求的 TPOT 降下来，最有效的一件事是什么？按收益排一排你会动的旋钮。

## A
**一句话：** 减少每一步从 HBM 读的字节数。weight 量化最直接：FP16 → INT4，读的字节降到 1/4，小 batch 时 TPOT 近似按比例下降。

| 旋钮 | 减少的读取 | 什么时候收益最大 |
|---|---|---|
| weight 量化 | 权重字节 ×1/2 到 ×1/4 | 短上下文、小 batch，权重占主要读量 |
| KV head 少（GQA：多个 query head 共用一组 KV） | KV 字节除以 8 或更多 | 长上下文、大 batch |
| KV cache 量化（FP8 / INT8） | KV 字节 ×1/2 | 同上，不改模型 |
| 每步多出几个 token | 摊薄一次权重读取 | speculative decoding（小模型先猜、大模型一次验证），小 batch |
| 加大 batch | 摊薄权重读取，提高吞吐 | 单条延迟不降，吞吐上升 |

**判断先动哪个：** 算两个字节数。权重字节 = 参数量 × 每权重字节；KV 字节 = batch × 平均上下文 × 每 token KV。哪个大先压哪个。

**Staff 层：**
- 70B、batch = 32、平均上下文 4K：权重 FP16 140 GB，KV = 32 × 1.34 GB ≈ 43 GB。此时权重量化收益大；换成 batch = 32、128K 上下文，KV 约 1.4 TB 根本放不下，要靠 KV 量化、GQA、降并发。
- 「加大 batch」是吞吐杠杆，不是延迟杠杆：batch 越大每步越慢一点，TPOT 不会下降，反而可能上升。交互场景按 TPOT 的 SLO 定 batch 上限。
- 加算力（更快的 GPU）几乎不改善 decode：算力闲着，要的是带宽，所以 decode 选卡看 HBM 带宽，不看 TFLOPS。
