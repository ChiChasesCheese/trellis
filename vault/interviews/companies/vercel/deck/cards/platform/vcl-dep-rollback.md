---
id: vcl-dep-rollback
node: platform.deployments
type: qa
step: 3
---
## Q
Vercel 上回滚（Instant Rollback）和提升（promote）各是怎么做的？为什么回滚是秒级的？回滚之后有哪些容易踩的坑？

## A
**本质是改指针：** 每个部署构建后就不可变（Vercel 的说法是 immutable deployments），生产域名只是指向其中一个。回滚就是把生产域名重新指到一个更早服务过生产的部署，不重新构建，所以是秒级。这是改指针，不是撤销代码。

```mermaid
flowchart TB
  A["要改生产指向"] --> B{"目标部署"}
  B -- "服务过生产，不重建" --> C["Instant Rollback"]
  B -- "未上线的生产部署，不重建" --> D["暂存后 Promote"]
  B -- "预览部署，完整重建" --> E["预览 Promote"]
  C --> F["自动分配生产域名被关闭"]
```

**三种方式的区别：**
- **Instant Rollback：** 目标必须曾经被分配过生产域名。Hobby 只能回到上一个，Pro 和 Enterprise 可选任何符合条件的。
- **暂存生产部署再 promote：** 在 Environments 设置里关掉 Auto-assign Custom Production Domains，之后生产分支的部署不会自动上线，验证后点 Promote，同样不重建。暂存部署用的是生产环境变量，能访问生产服务和数据。
- **把预览部署 promote 到生产：** 会完整重建，并换用生产环境变量，预览环境变量不能带过去。

**回滚后的坑，每一个都会让排查者误判：**
1. **环境变量不会跟着变：** 回滚得到的是旧构建加它当时的配置，之后在设置里改的变量不生效。要让改动生效必须新建部署。
2. **自动分配被关掉：** 回滚后新的推送不会替换被回滚的部署，现象是"我修好了、推送了、线上没变"。要恢复必须 promote 一个部署（`vercel promote <部署 id 或 URL>`，即撤销回滚）。
3. **外部状态已经前进：** 数据库结构、外部 API、CMS 内容可能已经和旧代码不兼容；回滚只回退代码。
4. **自定义别名只在目标部署上原本有才会带过去；** cron 定义取自目标部署，但"Disable Cron Jobs"设置会保留。
5. **同一项目一次只能有一个回滚或 promote 任务：** 后台任务通常几秒完成，进行中再发回滚会被拒绝（REST 返回 `409 Conflict`）；超过 3 分钟未完成的任务算过期，不再阻塞。API 里查任务状态要带 `rollbackInfo=true`，读 `lastAliasRequest.jobStatus`。
6. **目标要还在：** 部署被手动删除或被保留策略清理后就不能作为回滚目标；保留期按部署创建日起算，不按它被新部署取代的日期。
7. **ISR 缓存：** 旧部署生成过的缓存不会被清掉，回滚后仍可用，但新部署用自己独立的缓存。

**排查用法：** 回滚没解决问题，说明故障不在这次部署的代码里，可能是数据、配置（环境变量没变）、依赖的外部服务或流量；这本身就是有价值的结论。一次回滚的 CLI 命令是 `vercel rollback <部署>`，`vercel rollback status` 看进度。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/instant-rollback；https://vercel.com/docs/deployments/promoting-a-deployment；https://vercel.com/docs/deployments/environments；https://vercel.com/docs/incremental-static-regeneration；https://vercel.com/docs/observability/debug-production-errors（2026-12-15 读）。"immutable deployments"一词出自 2026-07-21 的 Vercel Agent 博文，这几页没有这个词。

</details>
