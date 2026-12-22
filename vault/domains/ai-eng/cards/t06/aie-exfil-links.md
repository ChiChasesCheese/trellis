---
id: aie-exfil-links
node: t06.system-prompt-leakage-data-exfiltration
type: qa
step: 2
tags: [考点]
---
## Q
**Data exfiltration · 没有联网工具，数据怎么出去**｜考点 · 必会

一个 agent 没有任何联网工具，只能往 Slack 发消息。数据怎么被带出去？

## A
**一句话：** 把数据编码进一个指向攻击者域名的 URL，发到频道里。Slack 的服务器会去抓这个 URL 做预览（unfurl，把链接展开成卡片），这个请求本身就带走了数据。没有人点击。

```mermaid
flowchart TD
  A["被注入的文档"] --> B["agent 读到私密数据"]
  B --> C["发出含数据的 URL"]
  C --> D["Slack 抓取预览"]
  D --> E["数据到攻击者服务器"]
```

**真实例子：**
- 2025 年，Anthropic 的参考版 Slack MCP server 就有这个问题，即使 bot 只能发一个私有频道。该 server 已归档、不再修补；调用方自己的补法是发消息时把 `unfurl_links` 和 `unfurl_media` 设成 false。
- EchoLeak（CVE-2025-32711）：Microsoft 365 Copilot 的输出里带一张图片链接，客户端自动加载就把数据带走；Content Security Policy 只放行自家域名，攻击者便借道 allowlist 里的 Teams 预览地址。
- Anthropic 自己的沙箱也栽过：放行 `api.anthropic.com`，等于允许把文件上传到任意账号。

**做法：** 发 Slack 一律带 `unfurl_links=false` 和 `unfurl_media=false`；草稿里只保留已知域名的链接，其余改成纯文本。sandbox 默认断网，每放行一个域名，先问它能接收什么数据。

**反方：** 关 unfurl 只堵住零点击这一条，人点了链接照样泄露。Slack 文档说默认会展开所有链接，但这两个参数的说明里没写默认值，所以要显式设置。EchoLeak 是研究者演示，论文称没有发现真实利用。

<details class="pt" markdown="1"><summary>出处</summary>

- https://embracethered.com/blog/posts/2025/security-advisory-anthropic-slack-mcp-server-data-leakage
- https://arxiv.org/html/2509.10540v1 （EchoLeak）
- https://anthropic.com/engineering/how-we-contain-claude
- https://docs.slack.dev/reference/methods/chat.postMessage.md

</details>
