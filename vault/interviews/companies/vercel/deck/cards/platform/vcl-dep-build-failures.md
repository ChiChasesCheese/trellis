---
id: vcl-dep-build-failures
node: platform.deployments
type: qa
step: 5
---
## Q
Vercel 上构建失败有哪几类？每一类在日志里长什么样，怎么确认和修复？哪些失败根本没有构建日志？

## A
**先判断失败在哪个阶段：** 部署创建后，Vercel 先处理 Marketplace 集成的资源开通（provisioning），再克隆、安装、构建、产出。前一段失败，后一段根本没开始。

```mermaid
flowchart TB
  A["部署失败"] --> B{"有构建日志？"}
  B -- "没有" --> C["构建前的条件失败"]
  B -- "有" --> D{"哪一阶段"}
  D -- "安装" --> E["依赖、锁文件、NODE_ENV"]
  D -- "构建" --> F["大小写、内存、超时、挂起"]
  D -- "产出" --> G["Function 超限"]
```

**没有构建日志的四种情况（部署页显示覆盖层，或 Provisioning Integrations 步骤）：**
- 提交了无效的 `vercel.json`。
- Ignored Build Step 取消了部署。
- 提交作者不是团队成员。
- 连接的 Marketplace 集成资源开通失败或超时（比如服务商账号被停用）；修好服务商一侧再重新部署，不依赖该资源时可以点 Skip。

**有日志时的常见类别：**
1. **`Module not found: Can't resolve`：** 构建在区分大小写的 Linux 文件系统上跑，macOS 上 `./header` 能找到 `Header.tsx`，线上找不到。`git ls-files` 核对 Git 实际记录的大小写。
2. **缺 devDependencies：** 项目设了 `NODE_ENV=production`，npm、pnpm 9 及以前、Yarn 1 会跳过 devDependencies（pnpm 10 起不会）。典型报错是"你在用 TypeScript 但没装 typescript"，而 `typescript` 明明在 devDependencies 里。修法：删掉这个变量（Next.js 构建时自己会设），或把 Install Command 改成 `npm install --include=dev`。
3. **内存不足：** 构建以 `SIGKILL` 结束。设 `VERCEL_BUILD_SYSTEM_REPORT=1` 让每次构建都输出系统报告（内存、磁盘分解，标出超过 100 MB 的文件）。若是 Node 堆不够而机器还有内存，用 `NODE_OPTIONS="--max-old-space-size=6144"`；这个设置不增加容器内存。
4. **45 分钟超时：** 多见于要静态生成成千上万页的 Next.js、卡住的 API 调用、构建里跑测试和 lint。对应改法：只预渲染热门页，其余交给 ISR；测试放进必过的 CI；给每个请求设超时。调试时给构建命令套 `timeout 15m`，超时返回退出码 124，可更快失败。
5. **构建成功但部署一直停在 Building：** 框架报告成功后，Vercel 要等构建命令真正退出。一个没清的定时器、数据库连接或 HTTP 连接会让 Node 一直不退出，直到撞上 45 分钟。本地跑同一个命令，看提示符会不会回来；`npx why-is-node-running` 能列出未关的句柄。不要用 `process.exit(0)` 强行结束，会掩盖错误。
6. **产出超限：** Function 解压后超过 250 MB（Python 500 MB）会让构建失败，报"is 300mb uncompressed which exceeds the maximum…"；设 `VERCEL_ANALYZE_BUILD_OUTPUT=1` 重部署，日志会列出每个 Function 的大小和最大文件。
7. **锁文件平台问题：** Ruby 项目在 macOS 上生成的 `Gemfile.lock` 缺 Linux 平台，要 `bundle lock --add-platform x86_64-linux`。
8. **配置错误清单（`/docs/errors/error-list`）：** 缺 build 脚本、递归调用命令、pnpm engine 不支持、Corepack 找不到匹配的 keyid、ISR 页面过大、检测到恶意包。

**读日志的两条规则：**
- 末尾那句 `yarn run build exited with 1` 只是退出码，原因在它前面几行，往上找第一个红色 Error。
- 对比最近一次成功部署：Build Diagnostics 能并排看资源和各步骤时长，commit diff 看配置和依赖变化。

**风险：** 构建日志是不可信输入，里面可能带提示注入文本；构建日志会把 32 个字符及以上的 Secret 环境变量值替换为 `[REDACTED]`，但这不是安全边界。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/functions/limitations；https://vercel.com/docs/errors/error-list（2026-12-15 读）

</details>
