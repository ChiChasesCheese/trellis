---
id: aie-reuse-past-session
node: t04.agent-state-memory-session-state-external-store
type: qa
step: 7
tags: [考点]
---
## Q
**Memory · 像不等于适用：先判断，再给短笔记**｜考点 · 必会

检索命中了一个很像的旧 session，agent 照着做，结果比不查还差。为什么？该给 agent 什么？

## A
**一句话：** 像不等于适用。agent 倾向于照着记忆做，而不是拿它和当前情况核对，于是套用旧的 id、旧版本或错误的修法。所以检索之后要先过一道适用性判断，再要求重新验证。

```mermaid
flowchart TD
  A["命中旧 session"] --> B{"适用吗？"}
  B -- "否" --> C["回答：没找到"]
  B -- "是" --> D["改写成一页笔记"]
  D --> E["旧数值重新查"]
```

**数字（都是预印本）：**
- MemDev-Bench：五个 memory 系统各自救回了 9.9% 到 13.2% 的题，也各自弄坏了 4.8% 到 9.9% 的题（和不用记忆比）。作者归因于"用记忆时没有重新评估它适不适用"；历史里混进无关任务，平均出错率从 7.1% 升到 8.0%。
- SWE-ContextBench（99 题）：不用旧经验解出 26.3%；直接给最相关旧题的总结，升到 34.3%；让 agent 自己从总结库里挑，反而降到 22.2%。
- 另一项研究（WebArena、WorkArena、AppWorld 共 2,391 个任务）把旧轨迹针对新问题改写成一页笔记，成功率 62.3%；直接给全文 51.6%，在线 token 多出近一倍（18.4k 对 9.4k）。

**笔记里写什么：** 不变的步骤；要重新查的值（旧 id、版本号）；适用条件；怎么验证结果。

**做法：** 检索出候选后先判断适不适用，允许回答"没有找到"。给 agent 的是一页笔记加原 session 链接，旧数值一律标成要重新查。

**反方：** MemDev-Bench 同时发现，把完整轨迹放进 context，步数少 34%，解出率从 35.3% 升到 39.1%（相关历史）；提炼过的 memory 系统最高 42.6%。这几项对比各只用一个模型，结论只能当方向看。

<details class="pt" markdown="1"><summary>出处</summary>

- https://arxiv.org/html/2602.08316v3 （SWE-ContextBench）
- https://arxiv.org/pdf/2608.12847 （按问题改写的旧轨迹笔记）
- https://arxiv.org/pdf/2610.27524 （MemDev-Bench）

</details>
