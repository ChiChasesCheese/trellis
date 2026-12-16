---
id: vcl-cr-say-context
node: agent.code-review
type: qa
step: 5
---
## Q
面试里被问"代码审查 agent 除了 diff 还需要什么上下文，预算内怎么组装"，怎么答？

## A
**diff 之外要周边代码、调用关系、测试和仓库约定，按相关度排序后在预算内截断；指南当上下文不当指令。**
1. **要什么：** 各 hunk，加改动函数的完整代码和周边、被改符号的调用方和被调用方、相关测试、仓库约定（AGENTS.md、CONTRIBUTING）。
2. **Vercel Code Review：** 从 diff 出发读相关周边代码（源码、测试、配置、文档），并读 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md`，当上下文不当指令。
3. **生产上下文：** 岗位描述提到"deep production context"：对被改函数带上生产里的错误、延迟或告警、部署历史。公开资料没说 Code Review 现在是否这样做，当设计目标讲。
4. **预算：** 按相关度排文件，截断生成代码和锁文件，大 diff 按文件摘要、分片审查。
5. 指南不能改变审查器的核心职责。

**追问：**
- **diff 很大？** 先按风险排序（权限、数据库、安全路径），分片并行审，最后合并去重。
- **避免噪音？** 只发有证据的发现；每条再验证一次（Security Review 就是"报告前再检查"）。
- **测审查质量？** 带标注的历史 PR 做离线评测，线上看发现被采纳的比例。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
