---
id: vcl-obs-regression-change
node: platform.observability
type: qa
step: 5
---
## Q
在 Vercel 上怎么把一个回归归因到具体的一次变更？"两个构建之间改了什么"这类问题用哪些工具回答？

## A
这里只讲 Vercel 平台提供的具体抓手。

**1. 先对齐时间：** 告警详情的时间线里 Anomaly Started 对应异常开始；部署的对应时间是它变成 `PROMOTED`（生产开始接流量）的时间，而不是构建开始。`vercel list --environment production` 列出生产部署，`vercel inspect <部署>` 看详情和 `--logs` 看构建日志。Vercel Agent 官方示例：晚上 11 点一次坏部署，agent 把 checkout 的 500 追到"4 分钟前上线的那次部署"，建议即时回滚，从告警到缓解不到 3 分钟（Vercel 自己的示例，不是测量的基准）。

**2. 在两个部署之间二分：** `vercel bisect --good <好部署 URL> --bad <坏部署 URL> --path /api/failing-route` 在两个部署之间逐个测试，直到找到引入问题的那个。适用于无法从日志直接看出是哪次变更的情况。

**3. 对比两个构建：** 这几页里没有一个叫"what changed between two builds"的命令。可用的对比面：
- Build Diagnostics：并排看一次成功和一次失败（或变慢）部署的资源和各步骤时长，找出变慢的步骤。
- 构建日志的系统报告：`VERCEL_BUILD_SYSTEM_REPORT=1`，按源文件、`node_modules`、构建输出拆分磁盘，标出超过 100 MB 的文件，用来发现产物体积变化。
- `vercel inspect --json`：函数的内存、区域和最大时长在两个部署之间的变化。
- Git：`git diff` 两次提交的锁文件、依赖和配置；环境变量改动只对新部署生效，要单独查 Activity Log。
- 缓存键因素：Node.js 版本、包管理器、Root Directory 改变会让构建变慢但不一定变错。

**4. 按路由和部署拆指标：** 日志和请求记录里 `deploymentId` 是可过滤的字段，`vercel logs --deployment <id>` 也能按部署取；Observability 的函数视图按路由看错误率和时长。Slack 里问法的例子：`@Vercel, why did p75 on /api/checkout jump after yesterday's deploy?`

**5. 先排除非代码原因：** 部署时间点之外还要看：流量是否同时突增；上游外部 API 的延迟和错误率是否同时变化（External APIs 视图）；缓存状态是否从 HIT 变成 MISS；环境变量或功能开关的改动；数据库侧变更。回滚不能解决问题时，常是数据或配置问题。

```mermaid
flowchart TB
  A["异常开始时间"] --> B["对齐 PROMOTED 时间"]
  B --> C{"对得上？"}
  C -- "对得上" --> D["bisect 与对比构建"]
  C -- "对不上" --> E["查流量、上游、缓存、配置"]
  D --> F["回滚验证"]
```

**验证：** 回滚后错误消失是最强的因果证据（排除了流量和上游，因为它们没变）；不消失就不是这次代码。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/alerts；https://vercel.com/blog/vercel-agent；https://vercel.com/docs/agent/chat/slack（2026-12-15 读）。"what changed between two builds"在这些页面里没有找到原话，卡片只教页面里存在的对比手段。

</details>
