---
id: vcl-wf-sleep-hook-skew
node: stack.workflow
type: qa
step: 4
---
## Q
workflow 里怎么等一个人批准，或者等 7 天？批准请求要注意什么？部署新代码时在途的 run 怎么办？

## A
**sleep：** 暂停期间不调用任何函数，不占算力。一次 `sleep()` 记 2 个事件。时长没有上限。

**hook：** 创建一个带 token 的 hook 并 await，workflow 挂起；应用在别处用相同 token 调 `resume`（或外部请求打到 webhook 的 URL）才恢复。适合人工审批。一个 hook 至少记 2 个事件。token 最长 255 字节；hook 创建上限每个项目每个环境每秒 200 次。

**安全要点：** token 只是把负载路由到对应的 run，**不验证发送者**。恢复之前要：
- 验证审批人身份，并检查他对这个具体操作有权限；
- 确认请求仍然与他审阅的版本一致（审批后目标被改了就不能放行）；
- 把审批记录和执行分开记。

**Slack 里的审批：** Chat SDK（把 agent 接到 Slack 等平台的库）的 `requestApproval` 发一张带批准、拒绝按钮的卡，挂起 workflow，直到有人点击或可选的超时到期；用 `approvers` 限定谁能决定。等待跨部署、跨重启，期间不占算力。社区审核的例子是用 `Promise.race()` 把 hook 和 `sleep()` 比赛：超时则帖子保持待审状态。

```mermaid
flowchart TD
  A["生成变更计划"] --> B["创建 hook"]
  A --> C["sleep 超时"]
  B --> D{"谁先到？"}
  C --> D
  D -- "批准" --> E["校验审批人和版本"]
  D -- "超时" --> F["保持待审"]
  E --> G["执行并记录"]
```

**版本漂移（skew protection）：** run 默认一直在创建它的 deployment 上执行，所以发新版本不会改变在途 run 的代码。反面是：
- **回滚不会停止**回滚前那个部署上的 run；一直失败的 run 会在原部署上不停重试，每次重试都是一次函数调用，直到 run 失败或被取消。要停就从 Workflows 观测页或 CLI 取消。
- 删除 deployment 会让它的函数不再被调用，但钉在该部署上的 run 既不会完成也不会失败，要手动取消。
- 想看哪些部署在耗算力，用观测的 Query，按 deploymentId 分组看函数时长。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/concepts；https://vercel.com/docs/workflows；https://vercel.com/docs/workflows/pricing；https://chat-sdk.dev/docs/approvals（2026-12-15 读）

</details>
