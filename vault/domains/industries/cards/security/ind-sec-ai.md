---
id: ind-sec-ai
node: security.ai
type: qa
step: 1
---
## Q
AI 应用和 agent 带来哪些新风险？厂商卖什么？

## A
**新攻击面是提示、数据、agent 的工具权限。**

| 风险 | 说明 |
|---|---|
| prompt injection | 直接写在输入里，或藏在 agent 读到的网页、文档里 |
| 数据外泄 | 敏感数据进提示或输出 |
| agent 权限过大 | 被注入后能乱删乱发 |
| 模型供应链 | 模型文件或依赖带恶意代码 |
| jailbreak | 绕过模型安全限制 |

| 产品 | 做什么 |
|---|---|
| AI gateway | 所有模型流量过它：检查、策略、记录 |
| AI red teaming | 自动攻击你的 AI 应用 |
| runtime protection | 拦恶意提示和越权调用 |
| AI 资产清点 | 有哪些模型、agent、谁在用 |

**例：** Prisma AIRS，网关 2026-07-16 GA；与 Cortex 集成管 Claude Code、Cursor。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://www.paloaltonetworks.com/ai-security/prisma-airs；PANW FY2026 10-K（https://www.sec.gov/Archives/edgar/data/0001327567/000132756726000023/panw-20260731.htm）；https://forkast.news/palo-alto-networks-and-the-quest-for-the-ai-control-plane/

</details>
