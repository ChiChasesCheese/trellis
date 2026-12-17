---
id: aiq-red-teaming
node: t05.red-teaming-adversarial-evaluation
type: qa
step: 1
tags: [面试题, aiei::5.16]
---
## Q
**Red-teaming · 上线前对抗评测**｜面试题 · 必会

上线之前怎么做安全方面的对抗评测？人工和自动的 red-teaming 各有什么特点？

## A
**一句话：** Red-teaming 是主动想办法让模型出错：违反政策、输出有害内容、被劫持。人工的创造性强但贵；自动的（用一个模型攻击另一个）量大但攻击模式偏重复。两者配合标准化安全 benchmark，再叠加训练期对齐、输入输出护栏和线上监控。

```mermaid
flowchart TD
  A[攻击来源] --> B[人工 red-team]
  A --> C[自动攻击模型]
  A --> D[标准 benchmark]
  B --> E[失败用例库]
  C --> E
  D --> E
  E --> F[修复并重测]
```

| 攻击 | 做法 |
|---|---|
| Prompt injection | 用输入覆盖系统指令 |
| Jailbreak | 绕过安全训练，套出受限内容 |
| Indirect injection | 恶意指令藏在检索文档或工具输出里 |
| Goal hijacking | 把模型从原任务拽向攻击者的目标 |

- **人工：** 多轮诱导、编码绕过、角色扮演；能找到设计者没想到的漏洞。
- **自动：** 攻击模型批量生成对抗 prompt，成千上万条；便宜，但样式单一。
- **标准 benchmark：** 如 HarmBench（统一评估攻击方法与防御的鲁棒性）、ToxiGen（识别隐式毒性）；让结果可复现、可横向比较。

**Staff 层：**
- Attack success rate（ASR）依赖攻击者的**预算**：单次成功率 1%，试 100 次，至少成功一次的概率 = 1 − 0.99¹⁰⁰ ≈ 63%。报告 ASR 必须同时写明尝试次数，面向公众的系统要按「攻击者会试很多次」来评。
- Agent 和 RAG 系统的主要风险是 indirect injection：攻击面不是用户输入而是所有进入上下文的内容，测试要覆盖每一个外部数据源和工具输出。
- 这类测试证明不了「安全」，只能证明「没找到」；所以结论要写成覆盖范围和已修复项，而不是通过。
