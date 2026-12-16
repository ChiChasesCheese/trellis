---
id: vcl-wf-say-replay
node: stack.workflow
type: qa
step: 8
---
## Q
面试里被问"基于重放的持久执行怎么工作？workflow 代码绝对不能做什么"，怎么答？

## A
**口述顺序：**
1. 编排代码只负责把副作用调用串起来；每个有副作用的动作（调 LLM、调 API、写库）是一个 step 或 activity，结果追加进事件日志。
2. 恢复时 workflow 函数从头重跑；已完成的 step 直接返回记录的结果，局部变量就这样重建出来。
3. 所以 workflow 必须确定性：不能读墙钟时间、随机数、网络、遍历顺序不稳定的结构——除非放进 step。
4. Vercel 的做法：`"use workflow"` 函数跑在受限沙箱里，没有完整 Node；`Date` 和 `Math.random` 被固定，重放时值不变；`"use step"` 函数有完整 Node，会重试、结果落日志。
5. 参数按值传递；要生成令牌这类秘密，放 step，因为固定的随机数不是秘密。
6. 代价：历史越长重放越慢，所以事件数有上限（默认 25,000）。

**追问与一句话回答：**
- **代码改了，在途的 run 怎么办？** 日志里的步骤和新代码对不上就会错。Vercel 默认把 run 钉在创建它的 deployment 上避开这个问题；自己做要用版本号分支。
- **为什么不直接序列化整个进程状态？** 重放只需存事件，代码升级和审计都更容易；快照只作为长 run 的优化（QuickJS）。
- **step 里的代码没有确定性要求？** 对，step 可以做任何事，但要幂等，因为至少执行一次。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/concepts；https://workflow-sdk.dev/docs/foundations/workflows-and-steps（2026-12-15 读）

</details>
