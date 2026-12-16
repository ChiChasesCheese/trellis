---
id: vcl-obs-regression-change
node: platform.observability
type: qa
step: 5
---
## Q
在 Vercel 上怎么把一个回归归因到具体的一次变更？"两个构建之间改了什么"这类问题用哪些工具回答？

## A
**先把异常开始时间对齐到部署的 `PROMOTED` 时间，再二分或对比构建，先排除非代码原因，用"回滚后恢复"验证因果。平台没有"两个构建改了什么"的命令，只有下面的对比面。**

**1. 对齐时间：** 告警时间线的 Anomaly Started 对应异常开始；部署对应的是变成 `PROMOTED`（生产开始接流量）的时间，不是构建开始。`vercel list --environment production` 列生产部署，`vercel inspect <部署>` 看详情，`--logs` 看构建日志。官方示例（晚上 11 点）把 checkout 的 500 追到"4 分钟前上线的那次部署"并建议回滚（自家示例，"不到 3 分钟"不是测量基准）。

**2. 二分：** `vercel bisect --good <好部署 URL> --bad <坏部署 URL> --path /api/failing-route` 在两个部署之间逐个测试，找到引入问题的那个；适合日志看不出时。

**3. 对比构建（这几页里没有"what changed between two builds"命令）：**
- Build Diagnostics：并排看成功与失败（或变慢）部署的资源和各步骤时长。
- `VERCEL_BUILD_SYSTEM_REPORT=1`：构建日志里按源文件、`node_modules`、构建输出拆磁盘，标出超过 100 MB 的文件，发现产物体积变化。
- `vercel inspect --json`：函数内存、区域、最大时长在两个部署间的变化。
- Git：`git diff` 两次提交的锁文件、依赖、配置；环境变量改动只对新部署生效，要单独查 Activity Log。
- Node.js 版本、包管理器、Root Directory 改变会让构建变慢但不一定变错。

**4. 按路由和部署拆指标：** `deploymentId` 可过滤，`vercel logs --deployment <id>` 按部署取；Observability 函数视图按路由看错误率和时长。Slack 问法例：`@Vercel, why did p75 on /api/checkout jump after yesterday's deploy?`

**5. 排除非代码原因：** 流量是否同时突增；上游外部 API 延迟和错误率是否同时变（External APIs 视图）；缓存是否从 HIT 变 MISS；环境变量或功能开关改动；数据库侧变更。

```mermaid
flowchart TB
  A["异常开始时间"] --> B["对齐 PROMOTED 时间"]
  B --> C{"对得上？"}
  C -- "对得上" --> D["bisect 与对比构建"]
  C -- "对不上" --> E["查流量、上游、缓存、配置"]
  D --> F["回滚验证"]
```

**验证：** 回滚后错误消失是最强的因果证据（流量和上游没变）；不消失就不是这次代码，常是数据或配置问题。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/observability/debug-production-errors；https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/alerts；https://vercel.com/blog/vercel-agent；https://vercel.com/docs/agent/chat/slack（2026-12-15 读）。"what changed between two builds"在这些页面里没有找到原话，卡片只教页面里存在的对比手段。

</details>
