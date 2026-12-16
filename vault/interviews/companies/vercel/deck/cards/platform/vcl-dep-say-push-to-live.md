---
id: vcl-dep-say-push-to-live
node: platform.deployments
type: qa
step: 10
---
## Q
面试里被问"解释一次 git push 怎么变成线上部署，回滚是怎么工作的"，怎么答？

## A
**口述（6 点）：**
1. **触发：** push 触发构建（CLI、deploy hook、REST API 也行）。隔离容器浅克隆 `--depth=10`，还原缓存，跑 install 和 build。
2. **产出：** 静态文件上传 CDN，Function 打包，生成唯一的不可变部署 URL；非生产分支是预览部署，生产分支绑生产域名。
3. **上线是指针：** `READY` 只是可用；`readySubstate` 到 `PROMOTED` 才服务生产流量（Rolling Releases 下先 `ROLLING`）。
4. **回滚：** 生产域名改指回更早服务过生产的部署，不重建，秒级。说出副作用：环境变量不变、自动分配被关（之后推送不上线，要 promote 解除）、外部数据可能已前进。
5. **排队与跳过：** 槽位满是排队不是失败；同分支新提交让旧的排队构建被跳过；monorepo 自动跳过未受影响的项目。
6. **限制：** 构建 45 分钟上限；Hobby 构建机 Basic 2 vCPU、8 GB；Pro 和 Enterprise 默认 Elastic 4 到 30 vCPU、8 到 60 GB；缓存 1 个月最大 5 GB。

```mermaid
flowchart TB
  A["push"] --> B["克隆 构建"]
  B --> C["新部署 READY"]
  C --> D["PROMOTED 上线"]
  D -. "回滚：改指针" .-> E["旧部署"]
```

**追问：**
- **回滚为何不重建？** 部署不可变，旧产物还在，只换指向。
- **回滚后推了修复线上没变？** 回滚关了自动分配，要 promote 一个部署恢复。
- **预览和生产区别？** 分支、环境变量作用域、绑定的域名；预览 promote 到生产会完整重建。
- **没有 Git 的 CI 怎么部署？** `vercel build` 后 `vercel deploy --prebuilt`；REST 则先按 SHA-1 摘要上传文件再创建部署。
- **构建为何变慢？** 缓存键里 Node 版本、包管理器、Root Directory 或分支变了，冷缓存。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/deployments；https://vercel.com/docs/instant-rollback；https://vercel.com/docs/builds/managing-builds（2026-12-15 读）

</details>
