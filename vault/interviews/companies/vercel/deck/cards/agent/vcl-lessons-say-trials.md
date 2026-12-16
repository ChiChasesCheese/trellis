---
id: vcl-lessons-say-trials
node: agent.lessons
type: qa
step: 9
---
## Q
面试里被问"怎么安全又便宜地跑一千次 agent 试验"，怎么答？

## A
**口述顺序：**
1. 每次试验放进一个全新、隔离的环境，起始状态完全相同（比如从快照创建沙箱），试验之间互不污染。
2. 并发运行并设上限；模型调用走统一网关，一个 key、一份预算，能算每次成功的成本。
3. 轨迹持久保存用于分析；用读取 agent 总结失败，再由人确认。
4. Vercel 的做法：Harbor 跑在 Vercel Sandbox 上，AI Gateway 管模型和预算，Drives 放试验产物，Blob 放长期轨迹；沙箱防火墙把每次试验限制在需要的主机，凭据注入让 key 留在 agent 环境之外。
5. 成本估算：80 次试验、10 个并发是 8 批，串行时间的 1/10 左右。

**追问与一句话回答：**
- **一千次的钱怎么控？** 先用小样本的 smoke test 估算每次成本，再放大；网关预算作为硬上限。
- **试验之间怎么保证相同？** 固定种子数据和时钟，环境从同一个快照或镜像启动。
- **读取 agent 说的是真的吗？** 抽样人工核对，协调 agent 可以要求读取 agent 补充证据。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/agent-evals（2026-12-15 读）

</details>
