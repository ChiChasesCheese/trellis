---
id: vcl-sbx-lifecycle-persistence
node: stack.sandbox
type: qa
step: 2
---
## Q
Vercel Sandbox 的状态是临时还是持久的？session、snapshot、drive 分别是什么，快照怎么缩短启动？

## A
**三个层次：**
- **sandbox：** 有名字的计算机，名字在项目内唯一；`Sandbox.get` 用同一个名字取回它，下一次 SDK 调用会自动恢复。
- **session：** sandbox 的一次运行，也就是一个正在运行的 VM 实例。最长时长限制按 session 算，不按 sandbox 算：一个 agent 工作区每天恢复一次、用一周，是 1 个 sandbox、7 个 session。
- **默认超时 5 分钟**，可以用 `extendTimeout()` 延长；最长 session，Hobby 45 分钟，Pro 和 Enterprise 24 小时。

```mermaid
stateDiagram-v2
  [*] --> Running: create
  Running --> Stopped: stop 或超时，自动快照
  Stopped --> Running: 下一次 SDK 调用，恢复
```

**持久（默认）与临时：**
- **持久：** 停止时自动快照文件系统，恢复时从最新快照继续，配置也保留。适合多天的编码工作区。
- **非持久：** 停止即丢弃文件系统。要保证每次执行都从干净状态开始、没有东西可泄露，就每次新建一个非持久 sandbox。适合一次性的代码解释器。

**快照（sandbox snapshot）：**
- 保存正在运行的 sandbox 的文件系统和已安装的包，用来跳过依赖安装；从快照恢复比从头创建更快。
- 手动 `snapshot()` 会同时停止 sandbox；可以从同一个快照 fork 出任意多个 sandbox。
- **默认在最后一次使用 30 天后过期**，每次用它创建 sandbox 都会重置计时；可配置过期时间，或设成永不过期。删除 sandbox 不会删它的快照，快照会继续计存储费（$0.08/GB-月）直到过期或手动删除。
- 快照越大，恢复越慢。稳定的系统包和运行时放进自定义镜像，变化的项目数据放 drive。

**drive（Drive）：** 挂载到 sandbox 的一块独立磁盘，文件独立于 sandbox 存在，直到删除 drive 才没有。默认 1 TiB（Hobby 1 GiB），最多挂 4 个。同一时间只有一个读写挂载，多个 sandbox 可以通过 drive 快照以只读方式看同一批文件。drive 能做命名版本，也能 fork。

| | 快照 | drive |
|---|---|---|
| 内容 | 整个文件系统 | 一个目录 |
| 共享 | 每个 sandbox 一份独立拷贝 | 多个 sandbox 共享 |
| 大小 | 64 GB | 默认 1 TiB |
| 过期 | 默认 30 天，可延长 | 手动删除前一直在 |

**冷启动 = 启动 VM + 加载运行时 + 加载代码。** 缩短办法：用快照代替重新安装依赖，用小镜像，把重的工作数据放 drive；这些是文档给的办法；我读过的页面没有提到预热池。长期数据最终要放数据库或对象存储，不要依赖 sandbox 文件系统。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/sandbox/concepts；https://vercel.com/docs/sandbox/concepts/snapshots；https://vercel.com/docs/sandbox/concepts/drives；https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>
