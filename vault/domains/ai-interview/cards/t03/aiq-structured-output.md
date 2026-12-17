---
id: aiq-structured-output
node: t03.structured-output-prompt-json-mode-constrained-d
type: qa
step: 1
tags: [面试题, aiei::3.8]
---
## Q
**Structured output · 怎么可靠地拿到 JSON**｜面试题 · 必会

怎么让模型稳定输出符合 schema 的 JSON？三种做法各自可靠到什么程度？

## A
**一句话：** 三级控制：prompt 里要求、给格式示例、用 constrained decoding。给程序消费的输出用第三种，因为它在**解码时**保证形状，其余两种只是「请求」。

```mermaid
flowchart TD
  A[Prompt 说明格式] --> B[大多数时候对]
  B --> C[加格式示例]
  C --> D[更稳 仍无保证]
  D --> E[约束解码]
  E --> F[形状必然合法]
```

**Constrained decoding 的原理：** 每生成一个 token 之前，根据 schema（编译成状态机或语法）算出当前允许的 token 集合，把其他 token 的 logit 设为 −∞ 再采样。所以输出按构造就符合 schema。

**它仍然不保证的事：**
- **内容：** 必填字段可以填一个合法但错误的值。
- **截断：** 到 max_tokens 被切断时，JSON 是不完整的。要检查 finish reason，并给足上限。
- **推理质量：** 把答案字段放在推理字段前面，等于叫模型先下结论再解释，准确率会掉。schema 里让 reasoning 字段排在 answer 前面。

**Staff 层：**
- 生产里仍要写校验和重试：合法 JSON 不等于业务合法（金额为负、枚举值合法但前后矛盾）。校验失败时把错误信息回传给模型重试一次，两次仍失败就走兜底。
- 各家对 schema 的支持是子集（深度、递归、可选字段的限制不同），换厂商前要用真实 schema 测一遍。
- 首次使用新 schema 常有编译开销，高 QPS 下要关注首请求延迟，并复用同一份 schema 以命中缓存。
- 约束过死会伤质量：要让模型自由推理的任务，先自由生成再用第二步格式化。
