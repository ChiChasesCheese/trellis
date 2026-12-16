---
id: vcl-dep-build-limits-cache
node: platform.deployments
type: qa
step: 4
---
## Q
Vercel 的构建有哪些资源和时间上限？构建缓存按什么键复用、什么时候失效？缓存和 monorepo 会让构建的失败方式有什么变化？

## A
**构建机器：** Hobby 固定用 Basic；Pro 和 Enterprise 默认用 Elastic，按近期构建时长在 4 到 30 vCPU、8 到 60 GB 之间自动伸缩。

| 机器 | vCPU | 内存 | 磁盘 |
|---|---|---|---|
| Basic（Hobby） | 2 | 8 GB | 64 GB |
| Standard | 4 | 8 GB | 64 GB |
| Enhanced | 8 | 16 GB | 64 GB |
| Turbo | 30 | 60 GB | 64 GB |

单次部署想用 Turbo：`vercel deploy --turbo`，或提交信息里写 `#VERCEL_BUILD_MACHINE=TURBO`。

**硬上限：**
- 构建步骤 **45 分钟**，Hobby、Pro、Enterprise 一样；更大的机器只加快 CPU 或内存受限的构建，不抬高上限。超时报 `Build step did not complete within the maximum of 45 minutes`。
- 超出内存：构建被 `SIGKILL`，系统报告中能看到内存不足事件。
- 构建缓存保留 1 个月，最大 5 GB（所有机器类型相同）。

**缓存键：** 团队、项目、Framework Preset、Root Directory、Node.js 版本、包管理器、Git 分支，七项一起决定用哪份缓存。含义：
- 在 `main` 上的新提交复用 `main` 的缓存；新分支第一次构建用最近一次生产部署的缓存，之后有自己的分支缓存。
- 改了 Node.js 版本、包管理器或 Root Directory，等于换了一把键，这一次是冷缓存，构建会明显变慢，但不会失败。
- 失败的构建不会更新缓存，成功的才会写回。
- 缓存内容是各 builder 的输出（如每个 `node_modules`、`.yarn/cache`）、`.vercel/builders` 和 `.vercel/cache`；`.vercel/output` 永远不进缓存，否则下一次部署会被误认为是预构建；你不能手动指定缓存哪些文件。
- 想绕开缓存：重新部署时不勾选 Use existing Build Cache，`vercel --force`，或设环境变量 `VERCEL_FORCE_NO_BUILD_CACHE=1`（只跳过还原，成功后仍会上传新缓存）。

**缓存让失败变得不可复现的两种方式：**
1. 缓存里留着旧产物，本地干净构建通过而线上失败（或相反）；用不用缓存各构建一次对比，能把"缓存问题"和"代码问题"分开。
2. Turborepo 的缓存键默认不含环境变量，除非在 `turbo.json` 的 `env` 或 `globalEnv` 里列出；不列的话，用不同环境变量构建的结果会被误用。重新部署不带缓存时，Turborepo 和 Nx 的远程缓存也一并被排除。

**并发与排队：** 并发槽位满了构建排队，不失败（Hobby 1 个，Pro 开启按需并发时最多 500 个）。按需并发会让构建不再排队，按 CPU 分钟计费；Pro 可以让生产构建优先于预览构建。monorepo 里自动跳过未受影响项目既省时间也不占槽位；Ignored Build Step 脚本取消构建仍占槽位。

**费用算例：** 3 分钟的构建被 Elastic 分到 Standard（4 vCPU），是 3 × 4 = 12 CPU 分钟；Basic 与 Elastic 起价都是每 CPU 分钟 $0.0035，约 $0.042。

**怎么发现构建变慢：** 控制台 Observability 的 Build Diagnostics 给出资源与各步骤时长，并能对比一次成功的部署。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/environment-variables（2026-12-15 读）

</details>
