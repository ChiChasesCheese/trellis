---
id: aie-slack-inbox-outbox
node: t12.slack
type: qa
step: 6
tags: [考点]
---
## Q
**Slack 收发两头 · 收按 event_id 去重，发先落库再投递**｜考点 · 必会

发消息这头已经用了 outbox（先把要发的消息写进数据库，再由后台投递），消息不会丢。为什么还可能发出重复的？

## A
**一句话：** 发给 Slack 和把这行标成已发，是两个系统里的两次写，放不进一个事务。relay（负责投递的后台进程）在两次写中间崩溃，重启后看到这行还没标记，就会再发一次。

```mermaid
flowchart TD
  A["事务：状态加 outbox 行"] --> B["relay 取 pending"]
  B --> C["发到 Slack"]
  C --> D["崩溃在这里"]
  D --> E["重启后再发"]
```

**收的一头：** 重试和 ack 的做法见前面的 events 那张卡，这里只留一条：`event_id` 在所有 workspace 里唯一，先把它存成唯一键再回 2xx，重复投递就进不了第二次。

**发的一头：** transactional outbox：要发的消息和业务状态写在同一个数据库事务里，再由 relay 去发。relay 仍可能发两次，所以每行记状态：`pending`、`sent`、`unknown`。发出后结果不明（超时、崩溃）就记 `unknown`，先去 thread 里找自己发过的那条（在 `metadata` 里放 run id），找到就标 `sent`，不要盲目重发。

**反方：** `chat.postMessage` 的文档没有列出 idempotency 参数，`client_msg_id` 只在两个错误码里出现，没有说明用法。所以发送端做不到严格的恰好一次，只能做到重复能被发现。`metadata` 对整个 workspace 的成员和 app 可见，不能放秘密。

<details class="pt" markdown="1"><summary>出处</summary>

- https://docs.slack.dev/apis/events-api/
- https://docs.slack.dev/reference/methods/chat.postMessage.md
- https://microservices.io/patterns/data/transactional-outbox

</details>
