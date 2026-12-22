---
id: aie-old-sessions-untrusted
node: t06.direct-indirect-prompt-injection
type: qa
step: 5
tags: [考点]
---
## Q
**Prompt injection · 写进记忆一次，以后每次都被信任**｜考点 · 必会

被注入的那次对话早就结束了，为什么几周后一个会查旧 session 的 agent 还会因此出事？

## A
**一句话：** 注入内容留在了对话记录或记忆里。以后检索把它取回来，来源信息已经丢了，模型把它当成自己验证过的经验。攻击者只要成功写入一次。

旧 session 里混着当时读过的网页、日志和 issue；取出来时，它们看起来像 agent 自己的结论。

**数字（预印本，合成环境）：** MPBench 在两个 agent 上用 3,240 个攻击样本，平均 50.46% 能写进长期记忆；写进去的那些里，41.05% 会影响后来的 session。检测也不够：现成检测器 PromptArmor 对明显的攻击抓到 84.44%，对伪装成正常内容的弱信号攻击降到 42.50%；专门重新训练过的 PIGuard 在弱信号上也只有 46.66%。

**配置文件更危险：** GitInject 测 AI CI 时，攻击者在 PR 里带的 CLAUDE.md、AGENTS.md、GEMINI.md，会在读 PR 内容之前就被当成操作者级别的指令加载。

**做法：**
- 建索引时给每段标上是谁说的：人、agent，还是 tool 输出（做法见 taint 那张卡）。
- 取回后当引用资料放进 prompt，不当指令。
- 只读副本里不加载仓库自带的 hooks、settings 和 `.mcp.json`。

**反方：** Bad Memory 的研究发现，靠外部内容让 Claude Code 或 Codex 改写自己的记忆文件并不容易，但已经在记忆文件里的攻击常常生效。这些都是合成环境，真实发生率不清楚。

<details class="pt" markdown="1"><summary>出处</summary>

- https://arxiv.org/html/2606.04329 （MPBench）
- https://arxiv.org/pdf/2607.14611 （GitInject）
- https://arxiv.org/html/2606.09935 （Bad Memory）
- https://anthropic.com/engineering/how-we-contain-claude
- https://code.claude.com/docs/en/agent-sdk/secure-deployment.md

</details>
