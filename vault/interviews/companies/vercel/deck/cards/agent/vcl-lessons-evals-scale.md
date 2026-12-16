---
id: vcl-lessons-evals-scale
node: agent.lessons
type: qa
step: 4
---
## Q
Vercel 怎么安全又便宜地跑几十上百次 agent 试验？用了哪些组件？

## A
**设计：** 每次试验在一个**独立的沙箱**里跑，起始状态相同，所以试验之间不互相污染；并发有上限；模型调用走 AI Gateway，得到一个 key 和一份预算；轨迹（trace）持久保存；跑完让读轨迹的 agent 总结失败原因，再由人确认。

**Vercel 的配置：**
- **Harbor**（开源评测框架，来自 Terminal-Bench 的作者）的 Vercel 集成，他们自己贡献到了上游：每个试验一个 Vercel Sandbox，并发运行，并缓存已构建好的任务环境。
- **AI Gateway**：一个 key、跨服务商的一份预算；编码 agent 的基地址指向 Gateway。
- **Drives 和 Blob**：试验的产物在分析期间放在 Drives，轨迹长期存在 Blob。
- 示例配置：每个任务每个变体 5 次尝试，同时 10 个沙箱（Hobby 的并发上限）；4 个任务 × 4 个变体 × 5 次 = 80 次试验。Pro 上并发可以提高到 10,000。

**算一笔账：** 80 次试验，10 个并发 = 8 批。按每次试验约 4 分钟估，整体墙钟约 32 分钟；串行要 320 分钟。这说明"每个试验一个沙箱"主要是买时间。

**安全：** 示例里为了简单把 OIDC 令牌作为环境变量传进沙箱，agent 能读到；Vercel 说正式使用时应当用短期令牌，并用沙箱防火墙把每次试验限制在需要的主机上（如 AI Gateway）；他们内部更进一步，用凭据注入，把 API key 留在 agent 环境之外。

**分析：** 大批量试验靠人逐个读 trace 太慢，所以让最多 40 个读取 agent（用快而便宜的模型）并行读取试验记录并总结，再由更聪明的协调 agent 审阅这些总结、需要时让读取 agent 补充上下文、写最终报告；协调用一个 `analysis.md` 告诉它要看什么，可以跨多次运行复用。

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
