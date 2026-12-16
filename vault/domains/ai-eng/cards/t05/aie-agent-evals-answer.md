---
id: aie-agent-evals-answer
node: t05.agent-evals-trajectory-tool-calls-end-state-chec
type: qa
step: 3
tags: [面试]
---
## Q
**面试 · 评 agent 的结果还是步骤**｜面试 · 必会

面试官：「你评一个 agent，看最终结果还是看它每一步做了什么？」

## A
**口头回答：**
1. **两个都要，各有用处。** 最终状态（环境里真发生了什么）判成败；trace（tool call 的顺序和参数）用来诊断和查违规。
2. **成败只看可验证的结果。** 测试通过、订单在数据库里、查询返回预期行；不看 agent 自己说"完成了"。能用代码判的就不用 judge 模型。
3. **逐约束打分。** 每条要求一个 0/1，全部通过才算过；失败时一眼知道哪条没过。
4. **关键决策单独评。** 早期的错会带歪后面所有步骤，所以对"第一步选什么""是否先报价"这类点做单步评测；整体再用端到端评测。
5. **步骤规则写"必须/不许"，不写"按此顺序"。** 例如"不得执行删除命令""放弃前必须搜索过"。
6. **读 trace 要读一部分通过的。** 通过只说明 verifier 满意，可能是钻了空子。

**面试官可能追问：**
- **"为什么不干脆让 LLM 判整段对话？"** 它不确定、更贵，需要先对人工标注校准；有可验证的结果就先用代码判。
- **"agent 作弊怎么办？"** 把 verifier 和种子数据放在 agent 写不到的地方，规定状态只能通过产品的工具修改；读 trace 发现直接改文件的路径。
- **"步骤评测不会限制创造性吗？"** 只对安全和必要的前置步骤设规则，其余让 agent 自由选路径。
- **"多轮对话怎么评？"** 同样的框架：环境有状态，每轮结束后查状态；每个 trial 从干净环境开始。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 博客《Agents are users, so your software needs evals》（vercel.com/blog/agent-evals，2026-12-15 读）；Anthropic《Demystifying evals for AI agents》（anthropic.com/engineering/demystifying-evals-for-ai-agents）

</details>
