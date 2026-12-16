---
id: vcl-plat-lifecycle-map
node: platform
type: qa
step: 1
---
## Q
一个 web 应用在 Vercel 上从 `git push` 到用户看到页面，要经过哪几个环节？排查 agent 在每个环节分别去哪里找出错的证据？

## A
**排查就是先判断故障落在链条哪一段，再去该段留记录的地方看：构建出不可变部署，域名经 DNS 指到 CDN，命中缓存直接回，未命中才调 Function，Function 再访问数据库或第三方 API。**

```mermaid
flowchart TB
  A["git push"] --> B["构建 build"]
  B --> C["部署 deployment"]
  C --> D["DNS 与证书"]
  D --> E["CDN 缓存"]
  E -- "未命中" --> F["Function"]
  F --> G["数据库或外部 API"]
```

| 环节 | 典型故障 | 证据在哪里 |
|---|---|---|
| 构建 | 超时、内存不足被 `SIGKILL`、依赖缺失 | 构建日志，没有日志时看部署页的覆盖层 |
| 部署 | 刚上线就出 5xx；回滚后推送不生效 | 部署时间点对照 5xx 起点；`vercel list`、`vercel inspect` |
| DNS 与证书 | 只有部分网络打不开；证书签发失败 | `dig`、`nslookup`，域名设置页的状态 |
| CDN 与 ISR | 内容过期、缓存从不命中 | `x-vercel-cache` 响应头，运行时日志里的缓存状态与原因 |
| Function | 504 超时、500 崩溃、502 无响应、503 限流 | 运行时日志，错误码，Observability 的函数指标 |
| 外部依赖 | 上游变慢拖住所有调用 | Observability 的 External APIs 视图 |

**先分段的理由：** 同一个"网站打不开"，构建段是没部署成功，DNS 段是域名没指对，Function 段是代码或上游出错；每段只看一两类信号，不必把全部日志塞进上下文。

**贯穿全链：**
- 部署不可变，每次构建生成新部署、旧的保留，所以"这次变更是不是原因"靠对照部署时间点回答，"撤回"靠把生产域名改指回旧部署。
- 日志有保留期（Pro 不带 Observability Plus 只有 1 天），晚了查不到，agent 必须说"没有数据"，不能猜。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/builds；https://vercel.com/docs/deployments/troubleshoot-a-build；https://vercel.com/docs/caching/cache-status；https://vercel.com/docs/logs/runtime；https://vercel.com/docs/observability（2026-12-15 读）

</details>
