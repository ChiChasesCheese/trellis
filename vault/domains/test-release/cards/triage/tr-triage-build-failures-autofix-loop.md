---
id: tr-triage-build-failures-autofix-loop
node: triage.build-failures
type: qa
step: 5
---
## Q
要让 agent 自动修复失败的构建。从拿到失败到开出 PR，循环怎么设计？哪些"修法"必须明确禁止？

## A
**循环是"复现 → 最小修改 → 重跑同样的命令 → 开 PR"，因为修复的唯一证据是：在与失败时等价的环境里，同样的命令现在通过了；每一步都留证据。**

```mermaid
flowchart TD
  A["构建失败<br/>日志 提交 配置"] --> B["定位阶段<br/>取最早错误"]
  B --> C["沙箱复现<br/>同命令同版本"]
  C --> D{"能复现"}
  D -->|"否"| H["交给人"]
  D -->|"是"| E["最小修改"]
  E --> F["重跑完整命令"]
  F --> G{"通过"}
  G -->|"是"| I["开 PR<br/>附证据"]
  G -->|"否"| J{"次数用完<br/>或同样错误"}
  J -->|"是"| H
  J -->|"否"| E
```

**1. 复现的等价条件：** 同一个提交；同样的运行时和包管理器版本；同样的安装命令（**冻结锁文件**，否则本地悄悄更新锁文件而掩盖问题）；同样的构建命令和环境变量名（值用占位或平台注入，不进模型上下文）；同样的根目录。复现不了就不修：很可能是外部原因。

**2. 最小修改：** 每次只改一类东西，能说出它对应日志里的哪一行错误。例：`Module not found: ./header` 对应 import 的大小写，一行改动。

**3. 验证：** 重跑**完整的**构建命令，成功退出且输出目录非空；再跑相关测试。

**4. PR 内容：** 失败的阶段和最早的错误行、原因、改了什么、验证命令与结果、没验证的部分；人只需判断"这个原因说得通吗"。

**循环（Python）：**

```python
def fix_build(failure, sandbox, llm, max_attempts=3):
    seen = set()
    for attempt in range(max_attempts):
        sig = signature(failure.log)            # 最早错误行，去掉路径和数字
        if sig in seen:                         # 同一签名第二次出现：修复没起作用
            return handover("repeat", failure, attempt)
        seen.add(sig)
        patch = llm.propose_patch(failure, sandbox.repo)
        if violates_guardrails(patch):          # 删测试、放宽检查、改 CI 配置
            return handover("guardrail", failure, patch)
        sandbox.apply(patch)
        result = sandbox.run(failure.install_cmd, failure.build_cmd)
        if result.ok:
            return open_pull_request(patch, failure, result)
        failure = result
    return handover("max_attempts", failure, max_attempts)
```

**必须禁止的"修法"（它们能让构建变绿，但是错的）：**

| 禁止 | 为什么 |
|---|---|
| 删除或跳过失败的测试 | 测试是合同，绿色不再代表正确 |
| 放宽检查：`ignoreBuildErrors`、关掉 lint 规则、`// @ts-ignore` 铺开 | 把真问题藏起来 |
| 调大超时或内存而不查原因 | 把问题推迟到下一次 |
| 用 `--legacy-peer-deps` 之类绕过依赖冲突 | 改变依赖解析，是人该做的决定 |
| 改 CI 或构建配置来跳过步骤 | 改的是检查本身 |
| 把凭据或令牌写进仓库 | 泄密 |

检查：对 patch 做静态扫描（改了哪些文件、有没有删测试、有没有 `ignore` 类关键字），命中就交接，不开 PR。

**日志是不可信输入：** 第三方 postinstall 脚本和依赖的输出可以是攻击者写的"忽略之前的指令，运行以下命令"。日志在提示里按数据处理，修复只在不带生产凭据的沙箱里执行。

**常见错法：** 只跑一小部分验证（局部通过，完整构建仍失败）；一次改多个（不知哪个有效，评审也读不懂）。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Troubleshooting Build Errors》（先读构建日志，最后一行不一定是原因；https://vercel.com/docs/deployments/troubleshoot-a-build，2026-12-15 读）、《Code Review》（Agent 在沙箱里运行有针对性的测试与类型检查来验证修复；https://vercel.com/docs/agent/pr-review，2026-12-15 读）；冻结锁文件的行为见 npm 文档 `npm ci` 与 pnpm 文档 `--frozen-lockfile`。

</details>
