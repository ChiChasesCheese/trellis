---
id: vcl-dep-say-push-to-live
node: platform.deployments
type: qa
step: 10
---
## Q
面试里被问"解释一次 git push 怎么变成线上部署，回滚是怎么工作的"，怎么答？

## A
**口述顺序：**
1. **触发：** push 触发构建（CLI、deploy hook、REST API 也行）。Vercel 起隔离容器，浅克隆 `--depth=10`，还原缓存，跑 install 和 build。
2. **产出：** 静态文件上传 CDN，Function 打包，生成一个唯一的不可变部署 URL。非生产分支是预览部署，生产分支的部署绑定生产域名。
3. **上线是指针：** 部署 `READY` 只是可用；`readySubstate` 到 `PROMOTED` 才在服务生产流量（Rolling Releases 下先 `ROLLING`）。
4. **回滚：** 把生产域名改指回一个更早服务过生产的部署，不重建，秒级。副作用要说出来：环境变量不变、自动分配被关（之后推送不上线，要 promote 解除）、外部数据可能已前进。
5. **排队与跳过：** 并发槽位满是排队不是失败；同分支新提交让旧的排队构建被跳过；monorepo 自动跳过未受影响的项目。
6. **限制：** 构建 45 分钟上限，Hobby 构建机 Basic 2 vCPU、8 GB；Pro 和 Enterprise 默认 Elastic，4 到 30 vCPU、8 到 60 GB，缓存 1 个月最大 5 GB。

```mermaid
flowchart TB
  A["push"] --> B["克隆 构建"]
  B --> C["新部署 READY"]
  C --> D["PROMOTED 上线"]
  D -. "回滚：改指针" .-> E["旧部署"]
```

**追问与一句话回答：**
- **为什么回滚不重建？** 部署不可变，旧构建产物还在，只换域名指向。
- **回滚后修了代码推送，线上为什么没变？** 回滚关了自动分配，要 promote 一个部署恢复。
- **预览和生产的区别？** 分支、环境变量作用域、绑定的域名；预览 promote 到生产会完整重建。
- **怎么在没有 Git 的 CI 里部署？** `vercel build` 后 `vercel deploy --prebuilt`，REST 则先按 SHA-1 摘要上传文件再创建部署。
- **构建为什么变慢？** 缓存键里 Node 版本、包管理器、Root Directory 或分支变了，是冷缓存。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/deployments；https://vercel.com/docs/instant-rollback；https://vercel.com/docs/builds/managing-builds（2026-12-15 读）

</details>
