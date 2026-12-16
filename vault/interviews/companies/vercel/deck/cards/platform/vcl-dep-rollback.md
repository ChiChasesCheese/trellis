---
id: vcl-dep-rollback
node: platform.deployments
type: qa
step: 3
---
## Q
Vercel 上回滚（Instant Rollback）和提升（promote）各是怎么做的？为什么回滚是秒级的？回滚之后有哪些容易踩的坑？

## A
**回滚是改指针，不是撤销代码：部署构建后不可变（immutable deployments），生产域名只是指向其中一个；回滚把它重新指到更早服务过生产的部署，不重建，所以是秒级。**

```mermaid
flowchart TB
  A["要改生产<br/>指向"] --> B{"目标部署"}
  B -- "服务过生产，<br/>不重建" --> C["Instant<br/>Rollback"]
  B -- "未上线的生产部署，<br/>不重建" --> D["暂存后<br/>Promote"]
  B -- "预览部署，<br/>完整重建" --> E["预览<br/>Promote"]
  C --> F["自动分配生产域名<br/>被关闭"]
```

- **Instant Rollback：** 目标必须曾被分配过生产域名。Hobby 只能回上一个，Pro 和 Enterprise 可选任何符合条件的。
- **暂存再 promote：** Environments 里关掉 Auto-assign Custom Production Domains，生产分支部署不自动上线，验证后 Promote，同样不重建。暂存部署用生产环境变量，能访问生产服务和数据。
- **预览 promote 到生产：** 完整重建并换用生产环境变量，预览变量带不过去。

**回滚后的坑，每个都会让排查者误判：**
1. **环境变量不跟着变：** 得到的是旧构建加当时配置，之后改的变量不生效；要生效必须新建部署。
2. **自动分配被关掉：** 新推送不会替换被回滚的部署，现象是"修好了、推送了、线上没变"。要 promote 一个部署（`vercel promote <部署 id 或 URL>`，即撤销回滚）。
3. **外部状态已前进：** 数据库结构、外部 API、CMS 内容可能已与旧代码不兼容；回滚只回退代码。
4. **自定义别名**只在目标部署原本有才带过去；cron 取自目标部署，"Disable Cron Jobs"设置保留。
5. **同项目一次只能一个回滚或 promote 任务：** 通常几秒完成，进行中再发被拒（REST 返回 `409 Conflict`）；超 3 分钟算过期。API 查状态带 `rollbackInfo=true`，读 `lastAliasRequest.jobStatus`。
6. **目标要还在：** 手动删除或被保留策略清理后不能作目标；保留期按部署创建日起算，不按被取代的日期。
7. **ISR 缓存：** 旧部署生成的缓存不清，回滚后仍可用；新部署用自己独立的缓存。

**排查：** 回滚没解决，说明故障不在这次部署的代码，可能是数据、配置（环境变量没变）、外部服务或流量，这本身就是结论。CLI：`vercel rollback <部署>`，`vercel rollback status` 看进度。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/instant-rollback；https://vercel.com/docs/deployments/promoting-a-deployment；https://vercel.com/docs/deployments/environments；https://vercel.com/docs/incremental-static-regeneration；https://vercel.com/docs/observability/debug-production-errors（2026-12-15 读）。"immutable deployments"一词出自 2026-07-21 的 Vercel Agent 博文，这几页没有这个词。

</details>
