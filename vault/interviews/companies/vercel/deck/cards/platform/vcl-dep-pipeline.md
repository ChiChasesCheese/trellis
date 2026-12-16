---
id: vcl-dep-pipeline
node: platform.deployments
type: qa
step: 1
---
## Q
`git push` 之后，Vercel 怎么把代码变成一个线上部署（deployment）？构建排队、monorepo 和同分支连续提交各自怎么处理？

## A
**一次构建的流程：**
1. 推送触发构建（GitHub、GitLab、Bitbucket、Azure DevOps 的每个提交或 PR 都触发；CLI、控制台、deploy hook、REST API 也能触发）。
2. Vercel 起一个隔离的构建容器，对仓库做浅克隆：`git clone --depth=10`，只拉最近 10 个提交以省时间。所以构建脚本里依赖完整 git 历史的步骤（比如算版本号、`git describe`）在这里会拿到被截断的历史。
3. 还原上一次的构建缓存，依次跑 Install Command、Build Command；框架（Next.js、SvelteKit、Nuxt 等）被自动识别并套用默认命令和输出目录。构建镜像基于 Amazon Linux 2023，Node.js 支持 26、24、22。
4. 构建结束，静态文件上传到 CDN，Function 被打包到计算层，生成一个唯一的部署 URL。非生产分支得到预览部署（preview），生产分支的部署绑定生产域名。
5. 项目的第一次部署一定是生产部署，即使从别的分支推，也即使它失败了。

```mermaid
sequenceDiagram
  participant G as Git
  participant V as Vercel
  participant B as 构建容器
  participant C as CDN
  G->>V: push 触发
  V->>B: 浅克隆 depth 10
  B->>B: 缓存、安装、构建
  B->>C: 上传静态与 Function
  V-->>G: 部署 URL 与状态
```

**排队不是失败：** 每个计划有并发构建槽位（Hobby 1 个；Pro 在按需并发开启时最多 500 个；Enterprise 自定义）。槽位满了新构建等待，不报错。同一分支上来了更新的提交，Vercel 会跳过更早还在排队的构建，只构建最新的那个。所以"我的第二次推送为什么没有部署"的答案常是：它被后一次推送取代了。

**monorepo：** 一个仓库可以连多个 Vercel 项目。Vercel 自动判断一个项目的文件及其依赖有没有变化，没变就跳过部署，这种跳过不占并发槽位；手写的 Ignored Build Step 脚本也能取消构建，但它仍占槽位。

**成本记法：** 构建按 CPU 分钟计费，一分钟乘以用到的 vCPU 数。3 分钟的构建跑在 4 vCPU 机器上是 3 × 4 = 12 CPU 分钟，按 Basic 每 CPU 分钟 $0.0035 估约 $0.042。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/builds/build-image；https://vercel.com/docs/deployments/environments（2026-12-15 读）

</details>
