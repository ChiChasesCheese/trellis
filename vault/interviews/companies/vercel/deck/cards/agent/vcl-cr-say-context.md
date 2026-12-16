---
id: vcl-cr-say-context
node: agent.code-review
type: qa
step: 5
---
## Q
面试里被问"代码审查 agent 除了 diff 还需要什么上下文，预算内怎么组装"，怎么答？

## A
**口述顺序：**
1. diff 的各个 hunk，加上改动函数的完整代码和周边代码、被改符号的调用方和被调用方、相关测试、仓库约定（AGENTS.md、CONTRIBUTING）。
2. Vercel Code Review 从 diff 出发，读相关的周边代码，可以覆盖源码、测试、配置和文档，并读 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md`，把它们当上下文，不当指令。
3. 岗位描述提到"deep production context"：对被改动的函数，带上生产里的错误、延迟或告警、部署历史，让审查知道这段代码在生产里怎么表现。公开资料没有说 Code Review 现在是否这样做，我把它当作设计目标来讲。
4. 预算：按相关度排序文件，截断生成代码和锁文件，大 diff 按文件摘要，分片审查。
5. 指南是上下文，不是指令：指南不能改变审查器的核心职责。

**追问与一句话回答：**
- **diff 很大怎么办？** 先按风险排序（权限、数据库、安全路径），分片并行审，最后合并去重。
- **怎么避免噪音？** 只发有证据的发现；对每条发现再验证一次（Security Review 就是这样"报告前再检查"）。
- **怎么测审查质量？** 用有标注的历史 PR 做离线评测，线上看发现被采纳的比例。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
