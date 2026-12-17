---
id: aiq-open-weight-vs-open-source
node: t02.open-weight-open-source-closed-api
type: qa
step: 1
tags: [面试题, aiei::2.6]
---
## Q
**Open-weight vs open-source · 谁发 base checkpoint**｜面试题 · 必会

Open-weight 和真正的 open-source 模型有什么区别？哪些厂商会发布 base checkpoint？

## A
**一句话：** **Open-weight** 是权重可下载，你能运行、微调、部署，但不一定拿到训练代码、数据和完整配方。**Open-source** 严格意义上还要能复现。绝大多数「开源模型」其实是 open-weight。

| | Open-weight | Open-source（严格） | Closed API |
|---|---|---|---|
| 权重 | 可下载 | 可下载 | 不给 |
| 训练代码与数据 | 通常不给 | 代码公开，数据至少详述 | 不给 |
| 例子 | Llama、Qwen、DeepSeek、Mistral、Gemma | OLMo | GPT、Claude、Gemini |

```mermaid
flowchart TD
  A[要自己训练吗] -->|不要| B[API 或 instruct]
  A -->|要| C{厂商发 base 吗}
  C -->|发| D[Open-weight 家族]
  C -->|不发| E[只能用 API 微调]
```

**Base checkpoint：** Llama、Qwen、DeepSeek、Mistral、Gemma 都发布过 base 权重加 instruct 版本。闭源厂商只提供最终的 post-trained 产品，没有可下载的 base。

**License 是第二个维度，必须单独读：**
- Apache 2.0、MIT：允许商用，几乎无附加条件。
- 自定义 license（如 Llama community license）：可商用，但带条件，例如 Llama 3 系列：产品月活超过 7 亿要向 Meta 另行申请授权，用它训练或微调出并对外发布的模型，名字要以「Llama」开头。
- 同一家族的不同尺寸、不同版本，license 可能不同。

**Staff 层：**
- **Open Source AI Definition（OSI，2024）** 要求三样：足够详细的训练数据信息（不要求发布数据本身）、训练和运行的完整代码、模型参数，并允许使用、研究、修改、再分享。按这个标准，多数 open-weight 模型不合格；说「开源」要小心措辞。
- **界线在变：** 闭源大厂也发布过 open-weight 的 post-trained 模型（例如 OpenAI 2025 年 8 月发布的 gpt-oss-120b 和 gpt-oss-20b，两个 MoE reasoning 模型，Apache 2.0），不再是「闭源厂商一律不开放」；判断前先查该厂商当前的发布。
- **拿到权重不等于合规安全：** 训练数据来源不透明，版权和偏见风险要自己评估。
