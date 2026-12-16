---
id: aie-sbx-attribution-metering
node: t11.multi-tenant-quota-budget-cost-attribution
type: qa
step: 4
tags: [实践]
---
## Q
**Multi-tenant · 沙箱的成本归属与清理：标签、生命周期 webhook、按沙箱计量**｜实践 · 必会

沙箱是长寿的资源：会超时、被别的调用方停掉、被快照后恢复。怎么知道每个租户花了多少，并保证它用完的沙箱被清理？

## A
**计量单位是"沙箱会话"，不是请求：用标签把会话归到租户，用生命周期 webhook 拿用量和清理。** 根因：沙箱里可能跑着几小时的后台进程，期间没有任何 API 请求，按请求数会漏掉它。会话（session）是沙箱的一次运行，恢复就开新会话、新 id；平台计费也按会话：活跃 CPU 时间（等待网络或模型不计）、配置内存乘时间、创建次数、数据传出量。

**归属：打标签。**
- 创建时给键值标签（Vercel Sandbox 每个沙箱最多 5 个）：`tenant=acme`、`agent_run=run_123`、`env=prod`。事后更新是**替换整个标签集**（保留的标签要一起传），列沙箱时可按标签过滤；
- 按 `tenant` 汇总会话用量才算得出每租户成本，才有"超预算拒绝新建"的依据；
- 没标签的沙箱是孤儿，不知谁付钱、谁清理：创建入口强制必填 `tenant`。

**清理与计量：生命周期 webhook。**
- `started`：登记会话开始；
- `expiring`：即将超时（默认提前 1 分钟），可在此延长会话或保存状态；
- `stopped`：附**停止原因**（`requested` 被 API 停止、`snapshot` 为快照而停、`timeout` 超时、`exited` 主进程自己退出、`error` 失败或被平台停止）和用量（时长、活跃 CPU 毫秒数、网络出入字节数）；停止原因只说明会话怎么结束，不说明工作成没成功；
- 会话即使由**别的调用方**启动或停止，webhook 也会来，比自己的 API 日志全；
- 接收端必须验签（请求头签名对照创建 webhook 时拿到的密钥），否则任何人都能伪造"某租户用了 10 小时"。

```python
# 示意：webhook 接收端
def on_event(event: dict, signature_ok: bool):
    if not signature_ok:
        raise PermissionError("bad signature")
    s = event["payload"]["session"]
    tenant = lookup_tenant(event["payload"]["sandbox"]["name"])   # 由名字或标签映射
    if event["type"] == "sandbox.session.stopped":
        usage.add(tenant, cpu_ms=s["activeCpuDurationMs"],
                  seconds=s["duration"] / 1000,
                  egress_bytes=s["networkTransfer"]["egress"])
        if s["stopReason"] == "error":
            alert(tenant, s["id"])
```

```mermaid
sequenceDiagram
  participant T as 租户的 agent
  participant P as 沙箱平台
  participant B as 你的后端
  T->>P: 创建沙箱，带标签
  P->>B: session.started
  P->>B: session.expiring
  B->>P: 延长会话或保存状态
  P->>B: session.stopped + 用量
  B->>B: 按 tenant 记账
```

**设计点：**
- **去重键：** 平台可能重复投递，`started` 和 `stopped` 可能乱序，重复事件还可能带新的事件 `id`。用"事件类型 + `payload.session.id`"（`expiring` 再加 `expiresAt`），不要只用事件 `id`，也不要只用会话 id（否则先到的 `stopped` 会被后到的 `started` 误判为重复，反之亦然）；
- **`error` 停止可能没有用量：** 平台没收到会话报告就停掉它时，事件带 `error` 和全零用量，webhook 汇总会**少算**，要按租户与平台账单对账，差异大就补拉。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Tags（vercel.com/docs/sandbox/concepts/tags）、Lifecycle Webhooks（vercel.com/docs/sandbox/lifecycle-webhooks）、定价（vercel.com/docs/sandbox/pricing）；2026-12-15 读。"按事件幂等去重""与账单对账"为通用做法

</details>
