---
id: vcl-trace-say-answer
node: stack.eve-skills
type: qa
step: 12
---
## Q
面试里被问"怎么追踪一次 agent 运行，才能一周后还能调试一个错误回答"，怎么答？

## A
**一个任务一条 trace，每次模型和工具调用一个 span，用 OpenTelemetry 导出，失败一定保留、写入前脱敏，调试从第一个出错的步骤往前看。**
1. 每次模型和工具调用一个 span，记录输入、输出、token、延迟、成本、prompt 版本、模型 id。
2. 用 OpenTelemetry，可导出到任意后端。eve 每回合发 span（回合、步、模型调用、工具调用，skill 加载也算一次），Vercel 里看 Observability 的 Agent Runs 页。
3. 采样保证失败一定保留（尾部采样），写入前脱敏；内容记录策略分层，导出端只能收窄。
4. 调试从第一个出错的步骤往前看，再补回归评测。
5. 会话 id 关联多回合和子 agent，工具调用 id 关联审批。

**追问：**
- **trace 里能放 prompt 吗？** 看数据策略；敏感租户默认只存元数据。
- **trace 和日志？** trace 有层级和因果，日志只是时间序列。
- **本地复现？** eve 本地写 trace 文件，`eve traces list` 查看；用回放的输入写 eval。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/blog/introducing-eve（2026-12-15 读）

</details>
