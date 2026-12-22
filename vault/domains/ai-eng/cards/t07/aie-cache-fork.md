---
id: aie-cache-fork
node: t07.prompt-caching-stable-prefix
type: qa
step: 3
tags: [考点]
---
## Q
**Prompt caching · 前缀一字不差又没过期，才有折扣**｜考点 · 必会

同样是 100k token 的 session：一个 3 分钟前刚用过，一个是上个月的。fork 后第一次请求，价钱差多少？为什么？

## A
**一句话：** 差 10 倍以上。前一个的前缀还在 cache 里，按读价收；后一个早已过期，要整段重算，如果还要写进 cache，再加一笔写价。

```mermaid
flowchart TD
  A["fork 一个 session"] --> B{"前缀还在 cache？"}
  B -- "是" --> C["按读价收"]
  B -- "否" --> D["整段重算"]
  D --> E["写入 cache：再加写价"]
```

**价目（Anthropic 官方，2026-12 查）：**
- cache 写：5 分钟档 1.25 倍基础输入价，1 小时档 2 倍；不写 cache 就是 1 倍。
- cache 读：多数模型 0.1 倍（Opus 4.x、Sonnet 4.6、Haiku 4.5 等）；Opus 5.5 和 5.6、Sonnet 5.5 和 5.6 是 0.05 倍；Fable 和 Mythos 的 5.1、5.2 是 0.025 倍。

**算一遍（Sonnet 5.5，基础价 $2 每百万 token）：** 热的读 100k 是 $0.01；冷的按 5 分钟档重新写是 $0.25，差 25 倍。读价是 0.1 倍的模型，同样的冷热差 10 到 12.5 倍。

**为什么：** cache 按前缀完全匹配，前面改一处，后面全部重算。fork 完整继承父 session 的 system prompt、工具和历史，所以第一次请求读得到父 cache；子 agent 的 system prompt 和工具另起一套，读不到。cache 只活 5 分钟或 1 小时，每次命中重新计时，几周前的旧 session 一定是冷的。

**做法：** fork 旧 session 之前先看 token 数；又长又冷的，改用短笔记开新 session。同一个 run 里不换模型，不增删工具，否则前缀失效。fork 只复制对话，不复制文件，只读副本要另外准备。

**反方：** 倍率随模型代际变，上线前核对当前价目。走公司的 LLM gateway 时，cache 有没有生效，要看 gateway 是否原样转发 `cache_control` 标记，得自己看响应 usage 里的 `cache_read_input_tokens` 和 `cache_creation_input_tokens`。

<details class="pt" markdown="1"><summary>出处</summary>

- https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md （倍率与价目表）
- https://code.claude.com/docs/en/prompt-caching.md （fork、子 agent 与 cache）
- https://claude.dev/blog/lessons-from-building-claude-code-prompt-caching-is-everything/
- https://code.claude.com/docs/en/agent-sdk/sessions.md （fork 只复制对话）

</details>
