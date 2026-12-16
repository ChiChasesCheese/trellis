---
id: vcl-obs-say-regression
node: platform.observability
type: qa
step: 8
---
## Q
面试里被问"怎么把一个回归归因到某次变更，上线后路由变慢怎么查"，用 Vercel 的工具怎么答？

## A
**先对齐异常开始与部署的 `PROMOTED` 时间，同路由比前后，先排除流量、上游、缓存等非代码原因，再二分，回滚后恢复才算因果证据。**
1. **对齐时间：** 异常开始对照部署的 `PROMOTED` 时间，不是构建开始；`vercel list`、`vercel inspect` 找部署，告警时间线看 Anomaly Started 和 Detected by Vercel。
2. **同路由比前后：** 同时长对比变更前后错误率或 p75，用 `deploymentId` 区分部署，不只看全站曲线。
3. **排除非代码原因：** 流量是否同时变、External APIs 上游延迟和错误是否同时升、缓存是否 HIT 变 MISS、环境变量和数据库是否改动。
4. **二分：** `vercel bisect --good ... --bad ... --path ...`；构建变慢用 Build Diagnostics 对比成功部署的各步骤时长。
5. **验证：** 回滚后消失是最强证据，不消失就不是这次代码；回滚前说明环境变量不会跟着回退。
6. **报告：** 结论加把握程度，证据可点开，保留期不足要写明。

```mermaid
flowchart TB
  A["异常开始"] --> B["对齐 PROMOTED"]
  B --> C["同路由前后对比"]
  C --> D["排除流量上游缓存"]
  D --> E["bisect 或回滚验证"]
```

**追问：**
- **为什么用 `PROMOTED` 不用 `READY`？** `READY` 只是构建可用，`PROMOTED` 才接生产流量；暂存的生产部署可长期停在 `READY`。
- **上游慢还是代码慢？** 看 External APIs 的主机名延迟和 `vercel httpstat` 的服务器处理段；上游延迟同时升就不是你的代码。
- **没有日志？** Pro 不带 Plus 只留 1 天，超期就说没数据；提前配 Log Drain。
- **bisect 前提？** 有两个已知好坏的部署，且问题能用一个路径稳定复现。
- **Vercel 的例子？** Slack 问 `@Vercel, why did p75 on /api/checkout jump after yesterday's deploy?`，再让它加测试开 PR。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/functions/debug-slow-functions；https://vercel.com/docs/agent/chat/slack；https://vercel.com/docs/deployments（2026-12-15 读）

</details>
