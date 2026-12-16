---
id: src-ts-failure-shapes
node: t05.effective-troubleshooting
type: qa
step: 4
tags: [实践]
---
## Q
**曲线的形状先告诉你原因的类别**｜实践 · 加分

错误率或延迟图出来的一瞬间，在没看任何日志之前，不同的形状各指向哪类原因？

## A
**台阶找变更，斜坡找泄漏，锯齿找定时，悬崖找区域，只有延迟升先拆耗时：** 先认形状缩小类别，再用查询确认，比逐条读日志快。

| 形状 | 通常是 | 怎么确认 |
|---|---|---|
| **台阶**：某一分钟垂直上升并保持 | 一次变更生效：部署、配置、开关、上游发版 | 起点对齐变更时间；按部署 ID 或开关分组 |
| **斜坡**：几十分钟到几小时缓慢爬升，没有变更 | 泄漏或积压（内存、连接、队列、磁盘），或容量逼近上限 | 内存、连接数、队列长度；重启后是否回落 |
| **锯齿**：固定间隔的尖峰（整点、每 5 分钟） | 定时任务、缓存同时过期、批处理、垃圾回收 | 间隔对 cron 表和缓存 TTL |
| **悬崖**：某区域或集群直接到 100% | 区域性基础设施或其唯一依赖挂了 | 按区域分组；同区域其他服务是否也错 |
| **错误率不变，延迟升高** | 依赖变慢，请求在等；或冷启动变多 | 拆耗时：自己的计算与外部等待；冷启动占比 |
| **双峰延迟**：两簇分布 | 缓存命中与未命中；冷与热实例；后端副本一好一坏 | 按缓存状态头、实例启动类型分组 |
| **只在低流量时错** | 冷实例、冷缓存；或小分母让比例失真 | 看绝对数 |
| **只在高峰错** | 容量、限流、连接池上限 | 错误对并发数作图找拐点 |

**日志指纹（Node 与常见服务）：**

| 信息 | 含义 | 下一步 |
|---|---|---|
| `ECONNREFUSED` | 目标地址没人监听：服务没起来、端口或主机配错 | 地址对应的环境变量是否刚改过 |
| `ENOTFOUND` | DNS 解析不到主机名 | 主机名拼写、DNS 记录 |
| `ETIMEDOUT` | 连上之前就超时：网络不通、防火墙、对方过载 | 对方状态；`curl -w` 看各阶段耗时 |
| `ECONNRESET` | 对方中途关连接：重启，或客户端复用的旧连接超过服务端空闲超时 | 对方重启记录；客户端空闲超时设得短于服务端 |
| `too many clients already` | 数据库连接用满（PostgreSQL 默认 100） | 并发实例数 × 每实例连接数 |
| `heap out of memory`、退出码 134 | Node 的 V8 堆满了，自己中止（SIGABRT） | 内存曲线、数据量或批大小；调高 `--max-old-space-size` 或修泄漏 |
| 退出码 137，日志戛然而止 | 容器内存被内核杀掉（128 + 信号 9），Node 没报错 | 容器内存峰值；减小峰值或加内存，调堆上限没用 |
| `429`（来自上游） | 被上游限流 | 请求速率，是否有重试放大 |
| `certificate has expired` | 证书过期，常是一刀切的台阶 | 到期时间，自动续期是否失败 |

形状混合时先处理台阶（可回滚的变更）；比例和绝对数都要看。

<details class="pt" markdown="1"><summary>出处</summary>

Beyer 等《Site Reliability Engineering》"Monitoring Distributed Systems"（四个 golden signals：延迟、流量、错误、饱和度；长尾；sre.google/sre-book/monitoring-distributed-systems/，2026-12-15 读）；Node.js 文档 System Errors（ECONNREFUSED、ENOTFOUND、ETIMEDOUT、ECONNRESET；nodejs.org/api/errors.html，2026-12-15 读）；PostgreSQL 文档 max_connections（默认 100；postgresql.org/docs/current/runtime-config-connection.html，2026-12-15 读）。

</details>
