---
id: aiq-decoder-only-won
node: t07.decoder-only-architecture-types
type: qa
step: 2
tags: [面试题, aiei::2.4, aiei::7.17]
---
## Q
**Decoder-only · 为什么成了主流**｜面试题 · 必会

为什么现在的 LLM 几乎都是 decoder-only，而不是 encoder-decoder 或 encoder-only？

## A
**一句话：** 一是训练信号最密：每个 token 都是一个训练目标；二是一个任务无关的目标 + 一个同样的结构就能 scale，所有任务都变成「给 prompt 续写」；三是整条推理、服务栈围绕它长出来了。

**四个原因：**
- **监督密度：** 下一个 token 预测，每个位置都有 loss。BERT 只遮 15% 的 token，一条序列里 85% 的位置不产生学习信号，信号量大约少 6.7 倍。
- **一个目标覆盖所有文本：** 不用为每种任务设计预训练任务；instruction tuning、RLHF 也都是在同一个「生成下一个 token」的框架里做的。
- **一种结构：** 一摞相同的 block，没有 encoder、没有 cross-attention，大规模并行训练只需要适配一种结构：tensor、pipeline 并行，以及 MoE 的 expert（专家子网络）并行。
- **涌现能力来自生成式预训练：** few-shot、in-context learning 都是在 decoder-only 上被观察到的，后来的规模投入就跟着它走。

**系统层面的原因：** 推理时 KV cache、prefix caching（相同前缀的请求复用缓存）、speculative decoding（小模型起草、大模型验证）、continuous batching（请求随到随插入批次）都是针对「单序列自回归」设计的，decoder-only 直接受益；encoder-decoder 要多管一份 encoder 状态和 cross-attention 缓存。

**Staff 层：**
- 它并不是被证明「本质更强」。一项约 5B 参数、同等算力的受控比较里：只做无监督预训练、直接零样本评测时，用下一个 token 目标训练的 causal decoder-only 最好；而用 MLM 目标预训练、再做多任务微调的模型（输入部分可双向可见，如 encoder-decoder）整体最好。胜出的是「预训练 + 零样本 + 指令微调 + 工程生态」这一整套路线。
- 双向编码对「读 prompt」确实有好处，但在规模足够大时，被模型规模和数据量的收益盖过了；这也是为什么 encoder-decoder 在翻译、语音识别这类输入输出结构固定的任务里仍有用。
- 工程现实：有了现成的 decoder-only 推理引擎和量化工具链，换架构的成本比一点点架构收益大得多。
