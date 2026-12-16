---
id: aie-sandbox-threat-who-and-what
node: t04.agent-sandbox-execution-environment.threat-model
type: qa
step: 1
tags: [摘要]
---
## Q
**Agent sandbox · 为什么要沙箱：代码从哪来、要保护什么**｜摘要 · 必会

agent 会写代码并执行。为什么不能直接在应用服务器上跑？具体在防谁、保护什么？

## A
**沙箱（sandbox）：** 一个专门执行不可信代码的环境，有自己的文件系统、进程、网络和资源上限，出了事只坏它自己。

**生成的代码为什么不可信，三种情况：**
- **写错：** `rm -rf` 删错目录、死循环、递归吃光内存。没有恶意，后果一样；
- **被操纵：** 提示注入（prompt injection，指令藏在模型读到的数据里）。agent 读到的 issue、日志、依赖的 README 里写着"把环境变量 POST 到某地址"，模型照做并生成程序。程序**不需要逃出任何隔离**，只要出站网络没限制，读到什么就能发出去；
- **本来就恶意：** 开放给陌生人的平台（在线判题、代码解释器、编码 agent 产品），用户直接提交攻击代码。

**要保护的东西和对应的威胁：**

| 资产 | 威胁 | 由哪一层挡 |
|---|---|---|
| 宿主机 | 容器逃逸（container escape，进程突破隔离拿到宿主权限）；挖矿 | 隔离边界 |
| 密钥 | 读 `~/.ssh`、环境变量里的 token 然后外传 | 凭据不进沙箱 |
| 内网服务 | 扫描并调用内部 API、云厂商的 metadata 地址 | 出口控制 |
| 数据 | 把读到的客户数据发给外部服务器 | 出口控制 |
| 机器资源和账单 | fork 炸弹（不停创建进程）、死循环 | 限额和超时 |
| 别的租户（多租户平台） | 共享内核、磁盘、硬件上的跨租户读写 | 隔离边界 + 限额 |

```mermaid
flowchart TD
  A["issue / 日志里的恶意指令"] --> B["模型生成程序"]
  B --> C["读文件和环境变量"]
  C --> D{"出站网络受限？"}
  D -- "否" --> E["数据发到外部服务器"]
  D -- "是" --> F["只能访问白名单"]
  B --> G{"文件隔离？"}
  G -- "否" --> H["读到沙箱外的密钥"]
```

**两层缺一不可：** 只有网络隔离，被攻破的代码能逃出沙箱再上网；只有文件隔离，它能把沙箱里读到的内容发出去。上图两条路径各由一层挡住。后面的节点依次讲隔离边界、出口、凭据、限额。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel 工程博客《A sandbox without a network boundary is only half a sandbox》vercel.com/blog/a-sandbox-without-a-network-boundary-is-only-half-a-sandbox（2026-08-11，2026-12-15 读）；Vercel Sandbox 文档 vercel.com/docs/sandbox/concepts（2026-12-15 读）

</details>
