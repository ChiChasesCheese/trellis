---
id: vcl-wf-sleep-hook-skew
node: stack.workflow
type: qa
step: 4
---
## Q
workflow 里怎么等一个人批准，或者等 7 天？批准请求要注意什么？部署新代码时在途的 run 怎么办？

## A
**sleep 不占算力；hook 的 token 不验证发送者，恢复前要验审批人和版本；run 钉在创建它的部署上，回滚不会停掉它们。**

**sleep：** 暂停期间不调函数、不占算力；一次记 2 个事件；时长无上限。

**hook：** 创建带 token 的 hook 并 await，workflow 挂起；应用在别处用相同 token 调 `resume`（或外部请求打到 webhook URL）才恢复，适合人工审批。至少记 2 个事件；token 最长 255 字节；hook 创建上限每项目每环境每秒 200 次。

**安全：** token 只把负载路由到对应 run，**不验证发送者**。恢复前要：
- 验证审批人身份及对这个具体操作的权限；
- 确认请求仍与他审阅的版本一致（审批后目标被改就不能放行）；
- 审批记录和执行分开记。

**Slack 审批：** Chat SDK 的 `requestApproval` 发带批准、拒绝按钮的卡，挂起 workflow 直到有人点击或可选超时；`approvers` 限定谁能决定；等待跨部署、跨重启。社区例子用 `Promise.race()` 让 hook 和 `sleep()` 比赛，超时则帖子保持待审。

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

**版本漂移（skew protection）：** run 默认一直在创建它的 deployment 上执行，发新版本不改变在途 run 的代码。反面：
- **回滚不会停止**回滚前那个部署上的 run；一直失败的 run 在原部署上不停重试（每次一次函数调用）直到失败或被取消；要停就从 Workflows 观测页或 CLI 取消。
- 删除 deployment 后其函数不再被调用，钉在上面的 run 既不完成也不失败，要手动取消。
- 哪些部署在耗算力：观测的 Query 按 deploymentId 分组看函数时长。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/workflows/concepts；https://vercel.com/docs/workflows；https://vercel.com/docs/workflows/pricing；https://chat-sdk.dev/docs/approvals（2026-12-15 读）

</details>
