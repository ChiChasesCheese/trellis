---
id: vcl-comp-say
node: company.competitors
type: qa
step: 5
---
## Q
面试里被问"你怎么看 Cursor Bugbot、CodeRabbit、Datadog Bits AI、Resolve 这些同类产品，你会借鉴什么"，怎么答？

## A
**口述顺序：**
1. **分两类：** 代码审查（Bugbot、CodeRabbit、Greptile）和事故调查（Datadog Bits AI SRE、Resolve）。Vercel Agent 两类都做，外加安全审查和对话。
2. **共同的教训是"发出结论前先验证"：** Bugbot 用 8 路并行加多数投票再加验证模型；CodeRabbit 在沙箱里生成验证脚本；Greptile 让 agent 在循环里质疑自己的假设并自主测试；Vercel 用 Sandbox 跑聚焦测试和类型检查。
3. **调查类的教训是别让一个推理过程既提出又评估假设：** Datadog 是每个假设单独拿相关遥测，不整体汇总（早期整体汇总会让可疑信号盖过真因）；Resolve 从固定 DAG 走到单 agent 再走到并行调查者加独立验证者，分别败在长尾事故、上下文饱和和自我确认。
4. **评估：** Bugbot 的"解决率"（作者合并时是否真的修了）和 Datadog 的真实标注事故回放都是把指标绑在真实结果上；Vercel 公开的评估文章我会去读，再问 Agent 自己的门槛。
5. **我会借鉴什么：** 不可变部署使回滚成为可靠的撤销，所以调查类 agent 的"修复"可以先走回滚；独立的验证者；用真实结果（回滚后错误是否归零）做指标。
6. **要诚实：** 各家的数字是厂商自述；Vercel 的差异（内置平台、计划式权限）是主张，准确率没公开。

```mermaid
flowchart TB
  A["提出结论"] --> B["独立验证"]
  B --> C{"证据支持？"}
  C -- "是" --> D["报告"]
  C -- "否" --> E["换假设或承认未知"]
```

**追问与一句话回答：**
- **8 路并行为什么有用？** 打乱 diff 顺序让模型走不同推理路径，多路独立发现同一问题是更强的真实信号；代价是成本乘 8。
- **为什么 Bugbot 后来放弃固定流程？** 完全 agentic 的设计让模型自己决定往哪深挖，收益最大；同时要把提示词从"克制"改为"鼓励"。
- **Resolve 的 Verifier 为什么要独立？** 提出假设的推理过程评估自己的假设会找确认性证据并停下，产生内部一致但错误的自信结论。
- **Datadog 的早期设计错在哪？** 汇总所有工具输出的单一提示，输入随调用数线性增长，嘈杂信号盖过真因。
- **怎么评估你自己的调查 agent？** 用带真实标注的历史事故回放归档的遥测，让评判模型对照真实根因打分，并对齐到人的判断。

<details class="pt" markdown="1"><summary>出处</summary>

https://cursor.com/blog/building-bugbot；https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews；https://www.greptile.com/blog/greptile-v3-agentic-code-review；https://www.datadoghq.com/blog/building-bits-ai-sre；https://resolve.ai/blog/Failures-That-Led-to-2x-Agent-Accuracy-Improvement；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
