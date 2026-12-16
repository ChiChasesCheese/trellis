---
id: vcl-skills-say-injection-design
node: stack.eve-skills
type: qa
step: 13
---
## Q
面试里被问"agent 要在运行时获得新技能、不用重新部署、而且每个只在需要的地方加载，设计这套基础设施"，怎么答？

## A
**先说明：** 这是设计推理。Vercel Agent 自己的实现没有公开；我用 eve 公开的 custom-skills 做参照，因为它已经解决了其中几块。

**口述顺序（括号里是 eve 的对应做法）：**
1. **存储：** skill 做成带版本、不可变的构件（`SKILL.md` 加文件），放对象存储或数据库；保存新版本先是草稿，发布才生效，回滚就是发布旧版本（custom-skills：不可变版本，Blob 存储）。发布流水线校验格式、大小、测试。
2. **索引与模式：** 名称、描述、作用域标签始终廉价加载（规范里每个约 100 token）；正文按需加载。三种模式：常驻（always）、列名按需（on-demand）、搜索才出现（deferred，适合 skill 很多的 agent）。
3. **作用域：** 按用户、频道、租户、入口（Slack、控制台、CLI）算；由函数在每次模型调用前现算（`defineDynamic` 加 `scopes`）。匿名和计划任务不应有写入作用域。给 skill 授权不能间接给工具授权，工具走同一套权限检查（eve：加载 skill 只加指令，不加工具）。
4. **可靠性：** 激活是薄弱点（Vercel 自己的评测：skill 默认 56% 的用例没被调用），所以组合描述路由、显式触发规则、关键知识的常驻索引，并单独测触发率。
5. **缓存：** 每次模型调用前都重新计算能力，意味着提示前缀可能变；把变化放在尾部，或让一个会话内的 skill 集合固定（memo 到会话级别），否则缓存失效、成本上升。
6. **治理：** 发布、回滚、删除、共享生效要审批，批准绑定具体 skill 的 id 与内容；审核与签名第三方 skill；一键关闭；按 skill 做评测和灰度；记录每个回答用了哪些 skill。

**追问与一句话回答：**
- **skill 里有脚本怎么办？** 脚本只在沙箱里跑，走同样的网络和凭据策略，不进 harness 进程。
- **怎么发现两个 skill 冲突？** 描述重叠度检查加回放评测，冲突时用作用域定优先级，不要先到先得；eve 把用户的 skill 加前缀（`skills__<name>`），避免它们覆盖 agent 自己的 skill 或互相覆盖。
- **回滚？** 版本不可变，发布旧版本即可；在途会话固定它启动时的 skill 集合。
- **计算每次模型调用的能力会不会很慢？** 会，所以网络和数据库访问要 memo，key 的粒度决定新鲜度。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://eve.dev/docs/experimental/custom-skills；https://eve.dev/docs/guides/dynamic-capabilities；https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals；https://agentskills.io/specification（2026-12-15 读）

</details>
