---
id: vcl-jd-duty-dynamic-skills
node: role.jd
type: qa
step: 6
---
## Q
职责第五条"dynamic skill injection"拆开是哪三个要求？公开资料里有哪些现成的零件？

## A
**原文：** "Develop the infrastructure for dynamic skill injection, so the agent picks up new capabilities at runtime without a redeploy and loads each one only where it's needed"

**三个要求：**
1. **运行时获得新能力、不重新部署：** skill 的发布路径和部署路径要分开；
2. **每个只在需要的地方加载：** 按入口、任务类型、会话、团队权限限定范围；
3. **基础设施：** 要有存储、索引、版本、评测、回滚，而不仅是"读一个 markdown 文件"。

**公开的零件：**
- **渐进披露：** 启动时只加载每个 skill 的名称和描述，被激活才读正文。
- **AI SDK 的每步调整：** `prepareStep` 能在每一步改 `activeTools` 和 `toolChoice`，用来按阶段限定可用工具；这是"只在需要的地方加载"在工具层最直接的机制。
- **eve：** `skills/` 的描述匹配才加载；`defineDynamic` 按调用者在运行时现算 skill；实验性的 custom-skills 扩展让用户保存带版本的 skill（常驻、按需、搜索才出现三种模式，发布和回滚要审批）。这是目前最接近的公开参照。
- **动态 workflow（实验性）：** 在已部署的 step 之上，用部署之后才组装的源码启动 run。
- **Vercel 自己的评测：** 激活不可靠（默认 56% 的用例没调用），所以光"可发现"不够。

**留给面试的要决定的问题：** skill 存在哪、怎么加索引、在哪一层加载（harness、workflow step 还是沙箱）、skill 带来的工具怎么走同一套权限检查、变更怎么影响 prompt 缓存、怎么评测一个新 skill 才能上线。eve 公开的机制是 `defineDynamic` 和实验性的 custom-skills。

**公开资料没有的：** Vercel 自己的实现。把这条当作要向面试官提的问题，而不是你已经知道的事。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://job-boards.greenhouse.io/vercel/jobs/6264524004；https://ai-sdk.dev/docs/agents/loop-control；https://vercel.com/blog/introducing-eve；https://eve.dev/docs/guides/dynamic-capabilities；https://eve.dev/docs/experimental/custom-skills（2026-12-15 读）

</details>
