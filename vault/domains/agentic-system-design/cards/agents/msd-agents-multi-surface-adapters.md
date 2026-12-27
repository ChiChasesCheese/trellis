---
id: msd-agents-multi-surface-adapters
node: agents.multi-surface
type: qa
step: 2
---
## Q
**深挖 · 适配器：控制台、Slack、CLI 各自的上下文、身份和应答约束**｜多入口 agent

面试官：「Slack 要求 3 秒内应答，agent 一次回答要跑两分钟；Slack 用户怎么对应到平台用户；CLI 在没有浏览器的服务器上怎么登录？」

## A
**结论。** 适配器只做三件事：认证（这是谁）、翻译（平台事件与统一消息互转）、展示（把统一事件渲染成这个入口能显示的）。入口约束不同：控制台带页面上下文，Slack 要先应答再异步回复并绑定身份，CLI 要非交互输出和设备码授权。

```mermaid
sequenceDiagram
  autonumber
  participant S as Slack
  participant A as Slack 适配器
  participant C as 核心
  S->>A: 事件 提到机器人
  A-->>S: 200 在 3 秒内
  A->>C: 消息 身份 线程上下文
  C-->>A: 事件流 状态 回答
  A->>S: chat.update 更新原消息
```

- **控制台。** 随消息带"用户正在看什么"（项目、部署 ID、告警 ID），"这个为什么失败"的"这个"由它解析；它是结构化引用而不是拼进提示的文字，核心用只读工具再取，页面内容才绕不过权限。会话列表、恢复、删除直接读会话库，认证用网站会话。
- **Slack 3 秒应答。** Events API 要求 3 秒内返回 2xx，否则重试 3 次（立即、1 分钟、5 分钟，带 `x-slack-retry-num`）。适配器先验签、按 `event_id` 去重、立刻返回 200，再异步调核心；核心的"创建消息"带幂等键。
- **Slack 线程。** `thread_ts` 对应一个会话，线程前文作历史，不拉整个频道。
- **身份绑定。** Slack 用户 ID 不是平台用户。首次发一次性链接，带绑定该 Slack 用户和团队的随机 `state`（防 CSRF，否则攻击者能把自己的 Slack 绑到别人的平台账号），用户登录、核对 `state`、确认后存映射。工具调用的"当前用户"是说话人而非安装者，权限是 agent 范围与该用户权限的交集。未绑定：回一条仅本人可见的绑定提示，不回答、不降级成匿名。
- **Slack 展示。** 首选原生流（`chat.startStream`、`appendStream`、`stopStream`，一条最长 10 分钟，长回答关旧开新）；无线程场景退回 `chat.update`（约 50+/分钟，新消息每频道约每秒 1 条）；批准用按钮；`response_url` 只能用 5 次、30 分钟内，更久改发普通消息。
- **CLI 输出。** 非终端时输出 JSON 或纯文本，无颜色和进度条，出错非零退出码；不弹交互提问：普通确认用 `--yes` 预先同意，需批准的操作输出链接并等待，或以特定退出码返回。
- **CLI 设备码（RFC 8628）。** 请求得 `device_code`、给人看的 `user_code`、`verification_uri`、`expires_in`；用户在任意设备浏览器输码登录；CLI 每 `interval`（默认 5 秒）轮询，`authorization_pending` 继续等，`slow_down` 加 5 秒；成功后存令牌到系统钥匙串。无浏览器的远程机器也能登录。
- **适配器宕机。** 核心状态不丢，恢复后按会话序号补发。
