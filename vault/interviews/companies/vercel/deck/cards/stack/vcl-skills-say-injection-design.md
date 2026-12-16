---
id: vcl-skills-say-injection-design
node: stack.eve-skills
type: qa
step: 13
---
## Q
面试里被问"agent 要在运行时获得新技能、不用重新部署、而且每个只在需要的地方加载，设计这套基础设施"，怎么答？

## A
**带版本的不可变构件，索引常驻、正文按需，作用域每次调用前现算，发布回滚要审批，激活率单独测。** 设计推理，Vercel Agent 的实现没公开；括号里是 eve 公开的 custom-skills 对应做法。
1. **存储：** 带版本、不可变的构件（`SKILL.md` 加文件），放对象存储或数据库；新版本先是草稿，发布才生效，回滚就是发布旧版本（custom-skills：不可变版本，Blob 存储）；发布流水线校验格式、大小、测试。
2. **索引与模式：** 名称、描述、作用域标签始终廉价加载（规范里每个约 100 token），正文按需加载；三种模式：常驻（always）、列名按需（on-demand）、搜索才出现（deferred，适合 skill 很多的 agent）。
3. **作用域：** 按用户、频道、租户、入口（Slack、控制台、CLI），由函数每次模型调用前现算（`defineDynamic` 加 `scopes`）；匿名和计划任务不应有写入作用域。授权 skill 不能间接授权工具，工具走同一套权限检查（eve：加载 skill 只加指令，不加工具）。
4. **可靠性：** 激活是薄弱点（Vercel 评测：默认 56% 的用例没调用），所以组合描述路由、显式触发规则、关键知识常驻索引，并单独测触发率。
5. **缓存：** 每次调用前重算会让提示前缀变；变化放尾部，或把会话内 skill 集合固定（memo 到会话级），否则缓存失效、成本上升。
6. **治理：** 发布、回滚、删除、共享生效要审批，批准绑定具体 skill 的 id 与内容；审核与签名第三方 skill；一键关闭；按 skill 评测和灰度；记录每个回答用了哪些 skill。

**追问：**
- **skill 里有脚本？** 只在沙箱里跑，走同样的网络和凭据策略。
- **两个 skill 冲突？** 描述重叠度检查加回放评测，用作用域定优先级，不要先到先得；eve 给用户的 skill 加前缀（`skills__<name>`），避免互相覆盖。
- **回滚？** 发布旧版本；在途会话固定启动时的 skill 集合。
- **每次调用重算会慢吗？** 会，网络和数据库访问要 memo，key 的粒度决定新鲜度。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/experimental/custom-skills；https://eve.dev/docs/guides/dynamic-capabilities；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals；https://agentskills.io/specification（2026-12-15 读）

</details>
