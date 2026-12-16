---
id: vcl-comp-say
node: company.competitors
type: qa
step: 5
---
## Q
面试里被问"你怎么看 Cursor Bugbot、CodeRabbit、Datadog Bits AI、Resolve 这些同类产品，你会借鉴什么"，怎么答？

## A
**口述（6 点）：**
1. **分两类：** 代码审查（Bugbot、CodeRabbit、Greptile）和事故调查（Datadog Bits AI SRE、Resolve）；Vercel Agent 两类都做，外加安全审查和对话。
2. **共同教训是发结论前先验证：** Bugbot 8 路并行加多数投票加验证模型；CodeRabbit 沙箱生成验证脚本；Greptile 循环里质疑假设并自主测试；Vercel 在 Sandbox 跑聚焦测试和类型检查。
3. **调查类：别让一个推理过程既提出又评估假设。** Datadog 每个假设单独拿相关遥测（整体汇总会让可疑信号盖过真因）；Resolve 从固定 DAG 到单 agent 到并行调查者加独立 Verifier，分别败在长尾事故、上下文饱和、自我确认。
4. **评估绑真实结果：** Bugbot 的解决率（作者是否真修了）、Datadog 的真实标注事故回放。Vercel 的评估文章我会去读，再问 Agent 自己的门槛。
5. **我会借鉴：** 不可变部署让回滚成为可靠的撤销，调查 agent 的"修复"可先走回滚；独立 Verifier；用回滚后错误是否归零做指标。
6. **要诚实：** 各家数字是厂商自述；Vercel 的差异（内置平台、计划式权限）是主张，准确率没公开。

```mermaid
flowchart TB
  A["提出结论"] --> B["独立验证"]
  B --> C{"证据支持？"}
  C -- "是" --> D["报告"]
  C -- "否" --> E["换假设或承认未知"]
```

**追问（一句话）：**
- **8 路并行为何有用？** 打乱 diff 顺序走不同推理路径，多路独立发现同一问题是更强信号；成本乘 8。
- **Bugbot 为何放弃固定流程？** 完全 agentic 收益最大，提示词也从"克制"改为"鼓励"。
- **Verifier 为何要独立？** 自己评估自己的假设只找确认性证据并停下，得到内部一致但错误的结论。
- **Datadog 早期错在哪？** 汇总所有工具输出的单一提示，输入随调用数线性增长，噪声盖过真因。
- **怎么评估自己的调查 agent？** 带真实标注的历史事故回放归档遥测，评判模型对照真实根因打分并对齐人的判断。

<details class="pt" markdown="1"><summary>出处</summary>

https://cursor.com/blog/building-bugbot；https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews；https://www.greptile.com/blog/greptile-v3-agentic-code-review；https://www.datadoghq.com/blog/building-bits-ai-sre；https://resolve.ai/blog/Failures-That-Led-to-2x-Agent-Accuracy-Improvement；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
