---
id: ind-sec-ai
node: security.ai
type: qa
step: 1
---
## Q
AI 应用和 agent 带来了哪些新的安全问题？厂商卖什么来管？

## A
**新攻击面是提示、数据和 agent 的工具权限；对应的产品是 AI 网关、AI 红队测试、运行时防护和模型供应链扫描。**

**风险：**
- **提示注入（prompt injection）：**
  - 直接注入：用户在输入里下指令；
  - 间接注入：藏在 agent 读到的网页或文档里。
- **数据外泄：** 敏感数据进了提示或输出。
- **agent 权限过大：** 能调用的工具超过任务需要，被注入后就能乱删乱发。
- **模型供应链：** 下载的模型文件或依赖里带恶意代码。
- **越狱（jailbreak）：** 绕过模型自身的安全限制。

**产品：**
- **AI 网关（AI gateway）：** 所有模型流量都经过它，在中间检查、执行策略、记录；
- **AI 红队测试（AI red teaming）：** 自动对你的 AI 应用发起攻击；
- **运行时防护：** 拦截恶意提示和越权的工具调用；
- **AI 资产清点：** 公司里有哪些模型、agent，谁在用。

**例子：Palo Alto Networks 的 Prisma AIRS**
- 网关 2026-07-16 正式发布；
- 有红队测试和 AI 供应链安全；
- 和 Cortex 集成，用来管 Claude Code、Cursor 这类编码 agent。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://www.paloaltonetworks.com/ai-security/prisma-airs；PANW FY2026 10-K（https://www.sec.gov/Archives/edgar/data/0001327567/000132756726000023/panw-20260731.htm）；https://forkast.news/palo-alto-networks-and-the-quest-for-the-ai-control-plane/

</details>
