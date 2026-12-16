---
id: vcl-lessons-evals-scale
node: agent.lessons
type: qa
step: 4
---
## Q
Vercel 怎么安全又便宜地跑几十上百次 agent 试验？用了哪些组件？

## A
**每次试验一个独立沙箱、起始状态相同，并发互不污染、买的是时间；模型调用走 AI Gateway 共用一份预算，轨迹持久保存，读轨迹的 agent 总结失败、人来确认。**

**Vercel 的配置：**
- **Harbor**（开源评测框架，Terminal-Bench 作者所写）的 Vercel 集成，他们已贡献上游：每个试验一个 Vercel Sandbox，并发运行，缓存已构建的任务环境。
- **AI Gateway：** 一个 key、跨服务商一份预算；编码 agent 的基地址指向 Gateway。
- **Drives 和 Blob：** 产物在分析期间放 Drives，轨迹长期存 Blob。
- 示例：每任务每变体 5 次，同时 10 个沙箱（Hobby 并发上限；Pro 可提到 10,000）；4 任务 × 4 变体 × 5 次 = 80 次试验。

**算账：** 80 次试验、10 并发 = 8 批，每次约 4 分钟（估计），墙钟约 32 分钟；串行 320 分钟。

**安全：** 示例为简单把 OIDC 令牌作环境变量传进沙箱，agent 读得到；正式使用应用短期令牌，用沙箱防火墙把试验限制在需要的主机（如 AI Gateway）；他们内部用凭据注入，API key 留在 agent 环境之外。

**分析：** 人逐个读 trace 太慢，所以最多 40 个读取 agent（快而便宜的模型）并行读记录并总结，更聪明的协调 agent 审阅总结、必要时让读取 agent 补上下文、写最终报告；协调用 `analysis.md` 说明要看什么，可跨多次运行复用。

```mermaid
flowchart TD
  A["任务集 x 变体 x 次数"] --> B["并发沙箱，每试验一个"]
  B --> C["Gateway 统一预算"]
  B --> D["轨迹存 Blob"]
  D --> E["读取 agent 并行总结"]
  E --> F["协调 agent 写报告"]
```

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/agent-evals；https://vercel.com/docs/sandbox/pricing（2026-12-15 读）

</details>
