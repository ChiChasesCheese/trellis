---
id: tr-triage-build-failures-causes-resources
node: triage.build-failures
type: qa
step: 4
---
## Q
构建跑到一半被杀掉，或一直不结束。堆溢出、容器被杀、超时、挂住，各自在日志里长什么样？

## A
**先看退出码和最后几行：它们说明是谁终止了进程。**

| 阶段 | 原因 | 日志指纹 | 修法 | 能自动修？ |
|---|---|---|---|---|
| 构建 | **Node 堆溢出**：V8 自己的堆上限先到了 | `FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory`，进程以 SIGABRT 结束，退出码 134 | 调高 `--max-old-space-size`，减少并行，拆包 | 部分：调参数是人的决定 |
| 构建 | **容器内存被系统杀掉**：内核或 cgroup 的 OOM killer | `SIGKILL`、退出码 137（128 + 9），Node 没有任何报错信息 | 减小峰值内存（降并行、拆包）或换更大的构建机；只调 Node 堆上限没用 | **不能**：换机型要花钱，是人的决定 |
| 构建 | **超时** | `Build step did not complete within the maximum of 45 minutes` | 静态生成几千页 → 改按需再生成；外部调用加超时；测试移出构建 | **不能**：要改架构 |
| 构建 | **进程不退出**：构建"成功"后挂住 | 日志停在成功之后，直到超时被杀 | 关闭定时器、数据库连接；构建脚本末尾显式退出 | 能找到句柄，修法通常小 |

**怎么读：**
- **134 和 137 是两种不同的死法**：134 是 Node 自己在堆满时中止（SIGABRT），要调 Node 的堆上限；137 是外部被信号 9 杀掉（128 + 9），最常见的原因是容器内存用完，要减少峰值或换大机器。
- 这四类的修法都**不是改一行代码**：调参数、换机型、改架构，是人的决定。

**一个平台的例子（Vercel）：** 构建容器内存 8 GB，构建步骤超过 45 分钟被终止。

**常见错法：**
- **把 134 或 137 当成代码错误，或把两者混为一谈：** 调大 Node 堆上限救不了 137。
- **一超时就调大限制：** 先看什么在花时间。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 文档《Troubleshooting Build Errors》：`SIGKILL` 与内存、45 分钟超时、构建成功后挂住（https://vercel.com/docs/deployments/troubleshoot-a-build，2026-12-15 读）与《Builds》的容器资源表（https://vercel.com/docs/builds，2026-12-15 读）；Node.js 命令行文档 `--max-old-space-size`（nodejs.org/api/cli.html，2026-12-15 读）。

</details>
