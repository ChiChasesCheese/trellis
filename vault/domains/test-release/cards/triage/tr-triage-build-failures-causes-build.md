---
id: tr-triage-build-failures-causes-build
node: triage.build-failures
type: qa
step: 3
---
## Q
构建命令失败，但原因在仓库的文件里或构建配置里：大小写、类型、环境变量、monorepo 目录、缓存、平台。各自在日志里长什么样？

## A
**对着最早的错误行找指纹。**

| 阶段 | 原因 | 日志指纹 | 修法 | 能自动修？ |
|---|---|---|---|---|
| 构建 | **文件名大小写**：macOS 不区分，Linux 区分 | `Module not found: Can't resolve './header'`，实际文件是 `Header.tsx` | `git ls-files` 核对，改 import 或改名 | 能 |
| 构建 | **类型或 lint 错误** | `Type error: ...`、`Failed to compile` | 修这个错误 | 能；**禁止**用 `ignoreBuildErrors` 之类放宽 |
| 构建 | **缺构建时环境变量** | `undefined` 报错、"Invalid environment variables"；变量只配在"生产"环境，预览构建读不到 | 在对应环境补变量；内联到前端包的变量必须构建时就有 | **不能**补值（密钥）；能识别缺哪个 |
| 构建 | **monorepo 根目录错** | `ENOENT ... package.json`、`No Output Directory named ... found`、找不到工作区内的包 | 设置根目录；在仓库根安装工作区依赖 | 能判断，设置在平台，不在仓库 |
| 缓存 | **缓存污染** | 同一提交：全新构建通过，带缓存失败 | 不用缓存重新部署一次，确认后再清理 | 能验证，清缓存是低风险操作 |
| 部署 | **平台或集成** | 构建绿、部署步骤失败；或拉依赖时注册表 5xx | 重试或等平台恢复 | **不能** |

**怎么读：**
- **"能"的是仓库里的文件就能解决**：大小写、类型错误、import、构建脚本。
- **"不能"的原因在仓库之外**：密钥、平台设置、集成。agent 只能写出诊断并交给人。

**常见错法：**
- **在本地能通过就以为没问题：** 大小写、`NODE_ENV`、版本、环境变量四处不同。
- **用放宽检查换取变绿：** `ignoreBuildErrors` 之类会把真问题带到线上。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Troubleshooting Build Errors》：`Module not found` 与大小写、`SIGKILL` 与内存、45 分钟超时、构建成功后挂住（https://vercel.com/docs/deployments/troubleshoot-a-build，2026-12-15 读）；《Builds》的容器资源表（https://vercel.com/docs/builds，2026-12-15 读）。

</details>
