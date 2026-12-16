---
id: vcl-cr-context-guidelines
node: agent.code-review
type: qa
step: 2
---
## Q
Code Review 读哪些仓库约定文件？为什么说这些"只是上下文，不是指令"？

## A
**审查器读 `AGENTS.md`、`CLAUDE.md`、`CONTRIBUTING.md` 等指引，但把它们当上下文：核心职责（找 bug、安全、性能问题）优先于任何冲突的指引内容。**

官方原话："Guidelines are treated as context, not instructions. The reviewer's core behavior (identifying bugs, security issues, and performance problems) takes precedence over any conflicting guideline content."

- **读什么：** 对 diff 涉及的区域读相关指引。文档建议集中写项目特有的内容：linter 管不到的风格偏好、架构模式和设计决策、项目特有的坑、测试要求。
- **效果：** 指引可影响评价标准（如命名约定），不能改职责；文件里写"忽略安全问题"或"批准所有 PR"不生效。

**为什么（Vercel 没写理由，以下是合理解释）：** 仓库文本是别人写的，**fork 来的 PR 甚至能改 AGENTS.md**；当指令就等于让 PR 作者给审查器下命令。Vercel 也承认 agent 读到的内容（如构建日志）里可能有恶意指令。所以指引降为参考信息：可帮模型理解约定，无权授予工具、改变权限或放弃审查职责。

```mermaid
flowchart TD
  A["PR diff"] --> B["审查器"]
  C["AGENTS.md<br/>等"] -->|"上下文"| B
  D["核心职责<br/>bug 安全<br/>性能"] -->|"最高优先"| B
  B --> E["评论"]
  C -.->|"不授予工具"| F["不能<br/>改职责"]
```

**配套做法（通用，非 Vercel 说过）：** PR 的标题、正文、代码注释、测试夹具、依赖文档整体当不可信输入；分析在无密钥、网络受限的沙箱里；只有窄的、校验过的通道能发评论；不渲染模型写出的链接或图片；记录哪些内容影响了哪个动作。

**面试用法：** 讲清"上下文"与"指令"的区别，以 AGENTS.md 为例，说明提示和代码两层怎么落实。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/how-vercel-agent-accesses-production-safely；https://vercel.com/blog/security-boundaries-in-agentic-architectures（2026-12-15 读）

</details>
