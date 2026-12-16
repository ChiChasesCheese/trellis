---
id: vcl-dep-build-limits-cache
node: platform.deployments
type: qa
step: 4
---
## Q
Vercel 的构建有哪些资源和时间上限？构建缓存按什么键复用、什么时候失效？缓存和 monorepo 会让构建的失败方式有什么变化？

## A
**构建硬上限是 45 分钟，所有套餐一样，更大的机器不抬高它；缓存按七项键复用，键一变就是冷缓存，只会变慢不会失败。**

| 机器 | vCPU | 内存 | 磁盘 |
|---|---|---|---|
| Basic（Hobby 固定） | 2 | 8 GB | 64 GB |
| Standard | 4 | 8 GB | 64 GB |
| Enhanced | 8 | 16 GB | 64 GB |
| Turbo | 30 | 60 GB | 64 GB |

Pro 和 Enterprise 默认 Elastic，按近期构建时长在 4 到 30 vCPU、8 到 60 GB 间自动伸缩。单次用 Turbo：`vercel deploy --turbo`，或提交信息写 `#VERCEL_BUILD_MACHINE=TURBO`。

**硬上限：** 45 分钟，超时报 `Build step did not complete within the maximum of 45 minutes`；内存超出构建被 `SIGKILL`，系统诊断输出里可见；构建缓存保留 1 个月，最大 5 GB。

**缓存键：** 团队、项目、Framework Preset、Root Directory、Node.js 版本、包管理器、Git 分支。
- `main` 的新提交复用 `main` 的缓存；新分支首次构建用最近一次生产部署的缓存，之后有自己的。
- 改 Node.js 版本、包管理器或 Root Directory 等于换键，这次冷缓存、明显变慢。
- 失败的构建不更新缓存。内容是各 builder 的输出（如 `node_modules`、`.yarn/cache`）、`.vercel/builders`、`.vercel/cache`；`.vercel/output` 永不入缓存（否则下次部署被误认为预构建）；不能手动指定缓存哪些文件。
- 绕开：重部署时不勾 Use existing Build Cache、`vercel --force`，或 `VERCEL_FORCE_NO_BUILD_CACHE=1`（只跳过还原，成功后仍上传新缓存）。

**缓存让失败不可复现的两种方式：**
1. 缓存里的旧产物让本地干净构建通过而线上失败（或相反）；用与不用缓存各构建一次对比，分开"缓存问题"和"代码问题"。
2. Turborepo 缓存键默认不含环境变量，除非列在 `turbo.json` 的 `env` 或 `globalEnv`；不列则不同环境变量的构建结果被误用。不带缓存重部署时，Turborepo 和 Nx 的远程缓存也被排除。

**并发与排队：** 槽位满了构建排队不失败（Hobby 1 个，Pro 开按需并发最多 500）。按需并发让构建不排队，按 CPU 分钟计费；Pro 可让生产构建优先于预览。monorepo 自动跳过未受影响项目省时间也不占槽位；Ignored Build Step 取消的构建仍占槽位。

**算例：** 3 分钟的构建被 Elastic 分到 Standard（4 vCPU）= 12 CPU 分钟，每 CPU 分钟 $0.0035，约 $0.042。

**发现变慢：** 控制台 Observability 的 Build Diagnostics 给资源和各步骤时长，并能对比一次成功的部署。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/builds/managing-builds；https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/environment-variables（2026-12-15 读）

</details>
