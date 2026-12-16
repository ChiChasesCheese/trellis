---
id: aid-skills-interview
node: t03.skills-slash-commands
type: qa
step: 4
tags: [面试]
---
## Q
**面试里被问：什么是 skill，agent 怎么加载它，它和工具、MCP、context file 有什么区别？**｜面试 · 必会

## A
**按这个顺序说：**
1. **格式：** 一个目录，核心是 `SKILL.md`：YAML frontmatter（`name` 最多 64 字符、小写加连字符；`description` 最多 1,024 字符，写做什么和何时用）加正文；可选 `scripts/`、`references/`、`assets/`。
2. **渐进加载：** 启动时只读每个 skill 的 name 和 description，约 100 token 一个；agent 判断任务匹配才读正文（建议小于 5,000 token）；引用文件和脚本再按需读。所以装很多 skill 不撑上下文。
3. **description 是路由信号：** 模型靠它决定用不用；写得含糊，skill 就永远不被启用。
4. **分工：** context file 是常驻的规矩；skill 是某类任务的步骤和知识；tool 是能做的动作；MCP（让 agent 连接外部服务的协议）是把外部工具和数据标准化接进来的插座。
5. **风险：** 正文是会被执行的指令，`scripts/` 是会被运行的代码，所以第三方 skill 是供应链风险：装之前读，只用可信来源，锁版本。

**面试官可能追问：**
- **"skill 和 slash command 的区别？"** slash command 是人手动输入 `/名字` 触发；skill 可以由模型根据 description 自动启用，也可以设成只允许手动触发（有副作用的流程）。
- **"skill 没被用到怎么排查？"** 看 description：有没有触发场景和用户会说的词；用几句典型提问测一次；必要时在 context file 里写明显式触发语句。
- **"为什么不把所有内容放进 context file？"** 每个 session 每一轮都要付成本，且会稀释注意力；只有"永远要遵守"的才配常驻。
- **"怎么降低第三方 skill 的风险？"** 读全部脚本和 `allowed-tools`，查有无外联、读密钥；锁定版本、更新时读 diff；在没有凭据的环境先试。
- **"怎么跨工具复用？"** 格式是开放规范，多个工具读同一个目录；工具特有的字段放 `metadata` 或各自的配置里。

<details class="pt" markdown="1"><summary>出处</summary>

Agent Skills 规范《Specification》（https://agentskills.io/specification，2026-12-15 读）。

</details>
