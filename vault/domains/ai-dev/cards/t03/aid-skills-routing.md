---
id: aid-skills-routing
node: t03.skills-slash-commands
type: qa
step: 3
tags: [实践]
---
## Q
**description 是路由信号；skill 与工具、MCP、context file 的分工；第三方 skill 的风险**｜实践 · 必会

团队写了一个"发布检查"的 skill，但 agent 从来不用。另一个同事想从网上装一个现成的 skill，说"只是几个 markdown 文件，有什么风险"。怎么回答？

## A
**结论。** skill 不被用，几乎总是 description 没写清何时用；"只是 markdown"的第三方 skill 有风险，因为正文是指令、`scripts/` 是代码。

**1. description 就是路由信号。** 启动时 agent 只看到每个 skill 的 `name` 和 `description`；是否启用，由模型拿**当前任务**去匹配这段话来决定。description 没写清"什么时候用"，就不会被选中。

| 差的 description | 好的 description |
|---|---|
| `Helps with releases.` | `Runs the pre-release checklist: version bump, changelog, tag, and CI status. Use when the user says release, cut a version, or prepare v1.x.` |

规则：①写做什么，再写触发场景；②放用户真的会说的关键词；③别太宽（什么都匹配会误触发）也别太窄。**每次改完 description，用几句典型和非典型的提问测一次是否启用**，像测路由规则一样。

**2. 四样东西各管什么：**

| 东西 | 回答的问题 | 什么时候读进上下文 |
|---|---|---|
| **context file**（`AGENTS.md`、`CLAUDE.md`） | 在这个项目里**永远**要遵守什么 | 每个 session、每一轮，常驻 |
| **skill** | 做**某类任务**的步骤和知识 | 元数据常驻，正文按需 |
| **工具（tool）** | agent 能**做**什么：读文件、跑命令 | 工具定义常驻；调用时执行 |
| **MCP**（让 agent 连接外部服务的协议） | 怎样把外部服务的工具和数据**标准化地接进来** | 工具说明常驻，调用时执行 |

简记：context file 管规矩，skill 管怎么做，tool 管能做什么，MCP 管从哪接来；skill 可以教 agent 用某个 MCP 工具。

**3. "只是几个 markdown 文件"为什么不对：**
- **正文是指令：** 启用后正文进入上下文，agent 会照着做。恶意正文能让它读密钥、往外发数据。
- **`scripts/` 是代码：** agent 会运行其中的脚本，等同于运行你没读过的第三方程序。
- **`allowed-tools` 预先批准工具：** 一个 skill 可以替自己声明"这些工具不需要再问你"。

装之前自己读：
```bash
# 看看有没有可疑的外联、写文件、读环境变量
grep -rn -E "curl|wget|nc |base64|eval|exec|os\.environ|process\.env|\.ssh|\.aws" my-skill/
```
再看 `allowed-tools` 和所有脚本；只用可信来源；锁定版本，更新时重读 diff；在没有凭据的环境里先试。

**常见错法：**
- **把"永远要遵守"的规则写进 skill：** skill 可能不被启用，规则就没生效；这类规则放 context file。
- **信任下载量：** 星标和安装数不是安全审查。

<details class="pt" markdown="1"><summary>出处</summary>

Agent Skills 规范《Specification》（description 要写做什么和何时使用，并给出好坏示例；`scripts/` 是 agent 可运行的可执行代码；`allowed-tools` 为实验性字段；https://agentskills.io/specification，2026-12-15 读）；Anthropic《Claude Code》文档中 skill、MCP、context file 的分工。

</details>
