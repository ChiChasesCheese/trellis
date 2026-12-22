---
id: aid-sdd-openspec-project-md
node: t09.openspec-change-delta-spec
type: qa
step: 5
tags: [实践]
---
## Q
**OpenSpec · project.md 项目上下文｜实践 · 追问**

每次 `/opsx:*` 都要读 `openspec/project.md`。它该写什么，才能让 agent 少跑偏？

## A
`project.md` 是每条命令都会读的项目上下文，**写得越具体，agent 跑偏的概率越低**。六段：

```markdown
### 项目     // collect, analyze, organize, save 四步
### 技术栈   // Python 3.11+、无 Web 框架、纯 CLI
### 关键数据契约
- knowledge/raw/github-{date}.json · collector 产出
- LLM 返回 {summary, tags, relevance_score, ...}
### 项目约定
- 瞬时故障该 retry，内容层错误不重试
### 已知 gap  // 本次要修的洞
### 术语表
```

| 段 | 为什么要写 |
|---|---|
| 数据契约 | 文件路径和字段名，agent 不用从代码里猜 |
| 项目约定 | 错误处理的口径，比如哪类错误重试 |
| 已知 gap | 本次要修的洞，如 `chat()` 裸调 API、没有 degraded 路径 |
| 术语表 | 防一词多义：这里的 `schema` 指业务 JSON schema，`hook` 指 git pre-commit hook，不是 OpenSpec 或 LangGraph 里的同名词 |

<details class="pt" markdown="1"><summary>出处</summary>

week2/code/openspec/project.md；week2/code/AGENTS.md

</details>
