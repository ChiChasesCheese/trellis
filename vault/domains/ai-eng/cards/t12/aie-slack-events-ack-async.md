---
id: aie-slack-events-ack-async
node: t12.slack
type: qa
step: 1
tags: [实践]
---
## Q
**把 agent 接进 Slack · 收事件：验签、3 秒内应答、异步干活**｜实践 · 必会

用户在 Slack 里 @agent，agent 要查两分钟。Slack 把事件 POST 到你的服务。你的服务要先做什么？为什么不能在请求里直接把事全做完？

## A
**验签 → 去重 → 入队 → 回 200 → 异步干活。** 根因：Slack 要求 **3 秒内**回 HTTP 2xx，否则判投递失败并**重试三次**（几乎立刻、1 分钟后、5 分钟后，带头 `x-slack-retry-num` 1、2、3 和 `x-slack-retry-reason`，超时是 `http_timeout`）；官方建议尽快回 200，不在同一进程里处理，用队列。

```mermaid
%%{init: {'sequence': {'actorMargin': 16, 'width': 104, 'messageMargin': 28}}}%%
sequenceDiagram
  autonumber
  participant S as Slack
  participant H as Handler
  participant W as Workflow
  S->>H: POST event
  H->>H: verify, dedupe
  H->>W: start run
  H-->>S: 200 in 3s
  W-->>S: post working status
  W-->>S: stream answer
```

"入队"就是把处理启动成**持久工作流**（崩溃或发布后能继续），先在线程里发"工作中"状态，再流式发回答。

**1. 验签（Signing Secret）：** 请求带 `X-Slack-Signature` 和 `X-Slack-Request-Timestamp`。把 `v0:` + 时间戳 + `:` + **原始请求体**拼成字符串，用 Signing Secret 做 HMAC-SHA256，十六进制摘要加前缀 `v0=` 与请求头比较：

```python
import hashlib, hmac, time

def verify_slack(signing_secret: str, headers: dict, raw_body: bytes, now=None) -> bool:
    ts = headers.get("X-Slack-Request-Timestamp", "")
    sig = headers.get("X-Slack-Signature", "")
    if not ts.isdigit() or abs((now or time.time()) - int(ts)) > 60 * 5:
        return False                                    # 超过 5 分钟：可能是重放
    base = b"v0:" + ts.encode() + b":" + raw_body       # 必须是未解析的原始 body
    mine = "v0=" + hmac.new(signing_secret.encode(), base, hashlib.sha256).hexdigest()
    return hmac.compare_digest(mine, sig)               # 常量时间比较
```

要点：用**原始**请求体（解析成 JSON 再序列化会改变字节）；时间戳 5 分钟内防重放；常量时间比较。算法对 Slack 文档示例算出的摘要与文档一致。

**2. 去重：** 重试和偶发重复投递会让同一事件到达多次；用 `event_id` 做幂等键，已处理就回 200，别启动第二个运行，否则用户收到两份回答。

**3. 按钮点击也一样：** 审批按钮的 `block_actions` 载荷 POST 到交互的 Request URL，同样 **3 秒内**回 200，否则用户看到错误；确认后的结果用 `response_url`（30 分钟内最多 5 次）或 `chat.update` 更新消息。

**4. 别忘了：** 每个 workspace 每个应用每小时最多收到 3 万条事件，超出收到 `app_rate_limited`；要返回非 200（如验签失败）又不想 Slack 重试，响应里加头 `x-slack-no-retry: 1`。

<details class="pt" markdown="1"><summary>出处</summary>

Slack 文档《Events API》（docs.slack.dev/apis/events-api，2026-12-15 读：3 秒内 2xx、三次重试的时间表、x-slack-retry-num、x-slack-no-retry、队列建议、每小时 3 万条事件）；《Verifying requests from Slack》（docs.slack.dev/authentication/verifying-requests-from-slack，2026-12-15 读：签名算法与 5 分钟窗口）；《Handling user interaction》（docs.slack.dev/interactivity/handling-user-interaction，2026-12-15 读：交互载荷 3 秒确认，response_url 30 分钟内最多 5 次）

</details>
