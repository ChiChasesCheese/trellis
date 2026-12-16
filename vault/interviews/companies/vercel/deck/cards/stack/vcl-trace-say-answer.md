---
id: vcl-trace-say-answer
node: stack.eve-skills
type: qa
step: 12
---
## Q
面试里被问"怎么追踪一次 agent 运行，才能一周后还能调试一个错误回答"，怎么答？

## A
**口述顺序：**
1. 一个任务一条 trace；每次模型调用和工具调用一个 span，记录输入、输出、token、延迟、成本、prompt 版本、模型 id。
2. 用 OpenTelemetry，可导出到任意后端。eve 为每个回合发 span（回合、步、模型调用、工具调用，skill 加载也是一次工具调用），Vercel 里在 Observability 的 Agent Runs 页看。
3. 采样要保证失败一定保留（尾部采样），写入前先脱敏；内容记录策略要分层，导出端只能收窄。
4. 调试时从第一个出错的步骤往前看，不是最后一个；然后补一个回归评测。
5. 补充：用会话 id 关联多回合和子 agent，用工具调用 id 关联审批。

**追问与一句话回答：**
- **trace 里能放 prompt 吗？** 要看数据策略；敏感租户默认只存元数据。
- **trace 和日志的区别？** trace 有层级和因果（哪一步调用了哪个工具），日志只是时间序列。
- **本地怎么复现？** eve 在本地写 trace 文件，`eve traces list` 查看；然后用回放的输入写 eval。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/kb/guide/trace-and-debug-eve-agent-runs；https://vercel.com/blog/introducing-eve（2026-12-15 读）

</details>
