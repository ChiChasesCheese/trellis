---
id: aiq-serving-frameworks
node: t13.serving-frameworks
type: qa
step: 1
tags: [面试题, aiei::13.25]
---
## Q
**Serving frameworks · vLLM、TensorRT-LLM、SGLang**｜面试题 · 必会

对比主流 LLM serving 框架。你给新项目选哪个？怎么证明选对了？

## A
**一句话：** 它们都打包了 continuous batching、paged KV cache、量化和优化 kernel，差别在取舍：vLLM 通用易用，TensorRT-LLM 在 NVIDIA 上榨性能，SGLang 擅长前缀复用和结构化、多轮、agent 式负载。

| 框架 | 强项 | 代价 |
|---|---|---|
| vLLM | 模型和硬件覆盖广，OpenAI 兼容接口，PagedAttention 的出处 | 极限性能不一定最高 |
| TensorRT-LLM | NVIDIA 卡上延迟和吞吐最强，量化支持好 | 只绑 NVIDIA，编译和配置更重 |
| SGLang | RadixAttention 前缀树复用、结构化输出、多轮 agent | 生态比 vLLM 小一点 |
| TGI | 和 Hugging Face 生态集成 | 2025 年 12 月起进入 maintenance mode，新项目不建议选 |

**默认选择：** 先用 vLLM 起步；负载里 system prompt、多轮历史、few-shot 复用多或要大量约束输出，试 SGLang；吞吐成本是主要矛盾、固定在 NVIDIA 上，再评估 TensorRT-LLM。本机或边缘设备走 llama.cpp 这类运行时。

**Staff 层：**
- 选型要用自己的负载压测，不要看官方 benchmark：固定模型和量化格式，用真实的 prompt 长度分布、输出长度分布、到达过程，测不同并发下的 TTFT p95、TPOT p95 和每卡 goodput。
- 同名功能实现差别很大（prefix caching、chunked prefill、speculative decoding 的支持度和默认值不同），要逐项核对模型是否支持、量化 kernel 是否支持你的 GPU。
- 版本变化快，几个月前的对比可能已过期；关注框架对你用的模型架构（MoE、MLA）的支持和 breaking change，锁定版本并用金丝雀灰度升级。
- 引入抽象层（OpenAI 兼容 API）后，换引擎的成本是重跑评测和调参数，不是改业务代码，这是保留退路的办法。
