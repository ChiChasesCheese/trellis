---
id: tr-triage-build-failures-phases
node: triage.build-failures
type: qa
step: 1
---
## Q
一次部署的构建失败了，日志有几千行。构建分哪几个阶段？为什么第一步是"定位阶段、读第一个错误"，而不是看最后一行？

## A
**构建是一条流水线，每个阶段的失败原因类别完全不同。** 先判断死在哪个阶段，才知道该查什么。

```mermaid
flowchart TD
  A["接受触发<br/>权限 配置"] --> B["克隆<br/>浅克隆"]
  B --> C["恢复缓存"]
  C --> D["安装依赖"]
  D --> E["构建<br/>编译 类型 生成"]
  E --> F["输出与上传"]
  F --> G["部署<br/>集成 资源"]
```

| 阶段 | 典型失败 | 日志特征 |
|---|---|---|
| 接受触发 | 配置文件非法；提交作者没有项目权限；"忽略构建步骤"脚本取消了构建 | **没有构建日志**，页面只显示一条错误；容易被误认成"日志加载不出来" |
| 克隆 | 浅克隆缺历史：依赖 `git describe`、统计提交数的脚本；子模块权限 | `fatal: No names found`、`unknown revision` |
| 安装 | 锁文件与声明不一致；私有包鉴权失败；运行时版本不符 | `ERR_PNPM_OUTDATED_LOCKFILE`、`E401`、`ERESOLVE` |
| 构建 | 编译、类型、lint 错误；缺构建时环境变量；内存不足；超时 | `Module not found`、`Type error`、`SIGKILL` |
| 输出与上传 | 输出目录为空或不对；产物或函数包超过大小限制 | `No Output Directory named "dist" found`、`exceeds the maximum size limit` |
| 部署 | 集成的资源开通失败 | 构建日志是绿的，部署步骤失败 |

**读第一个错误，不是最后一行。** 构建工具在子命令失败后，会再打印一行通用的"命令以 1 退出"，例如：

```
Running "install" command: `pnpm install`...
 ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because pnpm-lock.yaml is not up to date with package.json
Error: Command "pnpm install" exited with 1
```

最后一行没有信息，真正的原因在它**上面**。一条实用的做法：

```bash
grep -n -i -E "error|failed|ERR_|SIGKILL|exited with" build.log | head -20
```

取出现**最早**的真正的错误行，忽略 `deprecated` 一类的警告；再往上看 5–10 行上下文。

**再做一步对比：** 把这次的日志与上一次成功的部署对比各步骤的耗时和输出（例如依赖安装用了 40 秒还是 4 秒，缓存是否命中），差异本身就是线索。恢复缓存后的构建比首次构建快得多，所以缓存键变了（运行时版本、包管理器、根目录变更）会让构建变慢，这不是失败，但可能是超时的前兆。

**常见错法：**
- **看最后一行：** 只会看到"exited with 1"。
- **把"没有日志"当成平台坏了：** 触发阶段就失败，根本没进入构建。
- **一见红就重跑：** 对确定性错误重跑只会浪费时间；先判断是否确定性：对同一提交、不改任何东西重跑一次。

**一个平台的例子（Vercel）：** 浅克隆深度为 10，构建步骤上限 45 分钟。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Builds》与《Troubleshooting Build Errors》：浅克隆 `--depth=10`、构建上限 45 分钟、缓存保留一个月且上限 5 GB；触发阶段失败时没有构建日志；"最后一行常常不是原因，要看上面几行"（https://vercel.com/docs/builds 、https://vercel.com/docs/deployments/troubleshoot-a-build，2026-12-15 读）；pnpm 错误码见 pnpm 文档《pnpm install》`--frozen-lockfile`（pnpm.io/cli/install，2026-12-15 读）。

</details>
