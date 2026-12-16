---
id: vcl-sbx-lifecycle-persistence
node: stack.sandbox
type: qa
step: 2
---
## Q
Vercel Sandbox 的状态是临时还是持久的？session、snapshot、drive 分别是什么，快照怎么缩短启动？

## A
**sandbox 默认持久：停止时自动快照，下次调用恢复；时长上限按 session（一次运行）算；快照缩短启动，drive 放独立、可共享的大数据。**

**三个层次：**
- **sandbox：** 有名字的计算机，名字在项目内唯一；`Sandbox.get` 按名字取回，下一次 SDK 调用自动恢复。
- **session：** sandbox 的一次运行（一个 VM 实例）。时长上限按 session 算：一个 agent 工作区每天恢复一次、用一周，是 1 个 sandbox、7 个 session。
- **默认超时 5 分钟**，`extendTimeout()` 可延长；最长 session：Hobby 45 分钟，Pro 和 Enterprise 24 小时。

```mermaid
stateDiagram-v2
  [*] --> Running: create
  Running --> Stopped: stop 或超时，自动快照
  Stopped --> Running: 下一次 SDK 调用，恢复
```

**持久（默认）与临时：**
- **持久：** 停止时自动快照文件系统，恢复从最新快照继续，配置保留；适合多天的编码工作区。
- **非持久：** 停止即丢弃文件系统，每次干净开始、无物可泄露；适合一次性代码解释器。

**快照：**
- 保存运行中 sandbox 的文件系统和已装的包，跳过依赖安装，恢复比从头创建快。
- 手动 `snapshot()` 会同时停止 sandbox；同一快照可 fork 任意多个 sandbox。
- **默认最后一次使用 30 天后过期**，每次用它创建 sandbox 重置计时；可配过期时间或永不过期。删 sandbox 不删快照，快照继续计存储费（$0.08/GB-月）直到过期或手动删除。
- 越大恢复越慢：稳定的包和运行时放自定义镜像，变化的数据放 drive。

**drive：** 挂到 sandbox 的独立磁盘，删 drive 文件才没有。默认 1 TiB（Hobby 1 GiB），最多挂 4 个。同一时间只有一个读写挂载，多个 sandbox 可通过 drive 快照只读看同一批文件；drive 能做命名版本，也能 fork。

| | 快照 | drive |
|---|---|---|
| 内容 | 整个文件系统 | 一个目录 |
| 共享 | 每个 sandbox 一份独立拷贝 | 多个 sandbox 共享 |
| 大小 | 64 GB | 默认 1 TiB |
| 过期 | 默认 30 天 | 手动删除前一直在 |

**冷启动 = 启动 VM + 加载运行时 + 加载代码。** 文档的缩短办法：快照代替重装依赖、小镜像、重的工作数据放 drive；我读过的页面没提预热池。长期数据放数据库或对象存储。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts；https://vercel.com/docs/sandbox/concepts/snapshots；https://vercel.com/docs/sandbox/concepts/drives；https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>
