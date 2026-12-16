---
id: vcl-lessons-say-trials
node: agent.lessons
type: qa
step: 9
---
## Q
面试里被问"怎么安全又便宜地跑一千次 agent 试验"，怎么答？

## A
**每次试验一个全新隔离环境、并发有上限、模型调用走统一网关算预算，轨迹留存后让读取 agent 总结、人确认。**
1. 起始状态完全相同（如从快照建沙箱），试验间互不污染。
2. 并发设上限；一个 key、一份预算，能算每次成功的成本。
3. 轨迹持久保存；读取 agent 总结失败，人确认。
4. Vercel 的做法：Harbor 跑在 Vercel Sandbox 上，AI Gateway 管模型和预算，Drives 放产物，Blob 放长期轨迹；防火墙限制每次试验只连需要的主机，凭据注入让 key 留在 agent 环境外。
5. 估算：80 次试验、10 并发是 8 批，约串行时间的 1/10。

**追问：**
- **一千次的钱怎么控？** 小样本 smoke test 估每次成本再放大；网关预算作硬上限。
- **怎么保证试验间相同？** 固定种子数据和时钟，同一快照或镜像启动。
- **读取 agent 说的是真的吗？** 抽样人工核对，协调 agent 可要求补证据。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/blog/agent-evals（2026-12-15 读）

</details>
