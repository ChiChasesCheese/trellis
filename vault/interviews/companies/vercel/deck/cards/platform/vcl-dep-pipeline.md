---
id: vcl-dep-pipeline
node: platform.deployments
type: qa
step: 1
---
## Q
`git push` 之后，Vercel 怎么把代码变成一个线上部署（deployment）？构建排队、monorepo 和同分支连续提交各自怎么处理？

## A
**push 触发一次隔离容器里的浅克隆、安装、构建，产物上传 CDN 和计算层，得到唯一部署 URL；排队不是失败，连续提交只构建最新的。**

1. **触发：** GitHub、GitLab、Bitbucket、Azure DevOps 的每个提交或 PR；CLI、控制台、deploy hook、REST API 也可。
2. **浅克隆：** 隔离构建容器 `git clone --depth=10`，只拉最近 10 个提交，所以依赖完整 git 历史的步骤（算版本号、`git describe`）会拿到被截断的历史。
3. **构建：** 还原上次缓存，跑 Install 和 Build Command；框架自动识别并套默认命令和输出目录。镜像基于 Amazon Linux 2023，Node.js 支持 26、24、22。
4. **产出：** 静态文件上传 CDN，Function 打包到计算层，生成唯一部署 URL。非生产分支得预览部署，生产分支绑生产域名。
5. 项目的第一次部署一定是生产部署，即使从别的分支推、即使失败。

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

**排队：** 每个计划有并发构建槽位（Hobby 1 个；Pro 开按需并发最多 500；Enterprise 自定义）。满了就等，不报错。同分支来了更新的提交，更早排队的构建被跳过，只构建最新的，所以"第二次推送为什么没部署"常答案是被后一次取代。

**monorepo：** 一个仓库可连多个项目。Vercel 自动判断项目文件及依赖是否变化，没变就跳过部署，不占槽位；手写 Ignored Build Step 取消构建仍占槽位。

**成本：** 构建按 CPU 分钟计费：3 分钟、4 vCPU = 12 CPU 分钟，Basic 每 CPU 分钟 $0.0035，约 $0.042。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/builds/build-image；https://vercel.com/docs/deployments/environments（2026-12-15 读）

</details>
