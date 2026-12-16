---
id: aie-hitl-durable-wait-hook
node: t04.human-in-the-loop-approval-escalation
type: qa
step: 3
tags: [实践]
---
## Q
**Human-in-the-loop · 等人审批几小时甚至几天，工作流怎么等？**｜实践 · 必会

agent 提出了一个要人批准的动作，审批人可能下班后才看到。进程不能一直占着连接等；等的期间服务可能重启、部署。durable workflow（把每步结果记入持久日志、崩溃后重放恢复的工作流）怎么表达"等审批"，超时怎么处理？

## A
**做法：创建一个 hook（钩子：一个带 token 的等待点），然后 await 它。**

- 工作流执行到 `await hook` 时被**挂起**：状态已在事件日志里，没有任何进程或函数在占着，**不消耗计算**。外部（审批页面、Slack 按钮、webhook）用同一个 token 调用 resume，把审批结果当作 hook 的值投回来，引擎重放日志到这一点再继续；
- **sleep 是同一类机制**：`sleep("7 days")` 也是挂起并登记一个到期事件，不是进程里 `time.sleep`；
- 等待期间发布新代码也可能安全：有的引擎把每个 run 固定（pin）在创建它的那次部署上，恢复时重放的就是当初那份代码。

**必须配超时：** 没人审批就永远挂着，占着一个"进行中"的 run，也让用户以为事情还在办。做法是让审批和一个定时器**竞速**，谁先到用谁：

```python
# 示意（伪代码，真实引擎的 API 各不相同，这里表达语义）。
# 在 JS 版 Workflow SDK 里写作 Promise.race([hook, sleep("24h")])
async def approve_or_expire(plan, hook, sleep):
    approval = asyncio.ensure_future(hook.wait())      # token 已发给审批人
    timer = asyncio.ensure_future(sleep("24h"))        # 持久定时器，不占计算
    done, pending = await asyncio.wait({approval, timer}, return_when=asyncio.FIRST_COMPLETED)
    for p in pending:
        p.cancel()
    if approval in done:
        return approval.result()                       # 去验证这个审批：身份、权限、内容是否变化
    return Decision.EXPIRED                            # 不执行；把 run 标成 expired
```

```mermaid
sequenceDiagram
  participant W as 工作流
  participant L as 事件日志
  participant H as 审批人
  W->>L: 创建 hook 和 24h 定时器
  W-->>W: 挂起，<br/>不占计算
  alt 24h 内审批
    H->>L: resume(token, 批准)
    L->>W: 重放到此处并继续
  else 超时
    L->>W: 定时器触发
    W->>W: 返回 EXPIRED，不执行
  end
```

**重复等待的规则：create once, race the same。** 如果超时后要再等一次（发提醒，再等 1 天），hook 的 promise 要**创建一次**，每轮都拿同一个去和 sleep 竞速。每轮重新创建会让两次竞速之间到达的审批被留在上一轮的等待者手里，工作流永远看不到它。前面的示意是单次等待，做循环提醒时要把 `approval` 放到循环外。

**超时后做什么要在设计里写死：** 默认是**不动作**。把计划标成已过期、通知发起人，需要的话重新发一个新计划。**不要**因为"等太久了"就自动批准或自动执行，也不要无限重试提醒。写操作的审批过期，意味着环境已经变了，旧审批对应的事实可能不成立。

**与 Temporal 的对应：** hook 相当于 Temporal 的 signal 加 `workflow.wait_condition`，sleep 相当于 durable timer，race 相当于 `wait_condition(timeout=...)`。信号发给已经结束的 run 会报错，回调方要处理，不要无限重试；重复信号要靠业务事件 id 去重（信号请求自带的 request_id 只能给同一次请求的 SDK 重发去重）。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Workflow Concepts 文档 vercel.com/docs/workflows/concepts（Hook、Sleep、FAQ）与 Workflow SDK Hooks 文档 workflow-sdk.dev/docs/foundations/hooks（"Waiting with a timeout"）；2026-12-15 读；Temporal 对应关系为概念类比

</details>
