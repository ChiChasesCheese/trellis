---
id: aiq-reasoning-effort
node: t12.reasoning-effort
type: qa
step: 1
tags: [面试题, aiei::12.14]
---
## Q
**Reasoning effort · 和延迟的取舍**｜面试题 · 必会

reasoning model 多想会更准但更慢更贵。线上系统怎么处理这个矛盾？

## A
**一句话：** 分两层。模型层靠 RL 学到的难度校准（简单题短想、难题长想）；系统层再加预算上限、路由、分级服务和流式展示，把延迟和成本控制在 SLO 内。

```mermaid
flowchart TD
  A[请求] --> B{难度或类型}
  B -->|简单| C[非思考模式]
  B -->|中等| D[低 effort]
  B -->|困难| E[高 effort 加预算上限]
  C --> F[返回]
  D --> F
  E --> F
```

**常用手段：**
- **预算上限：** API 里直接给，比如 reasoning effort 的档位（low、medium、high），或 Claude 的 thinking budget（以 token 数设置）。具体参数名各家会变，要看当前文档。
- **路由：** 简单请求走快模型或关闭思考，难的走 reasoning。路由器本身是个分类问题，误判代价不对称：把难题当简单题送走，比反过来的损失大。
- **分级服务：** 让用户或调用方选「快」还是「准」。
- **体验：** 流式输出，展示思考摘要，缓解等待感。

**Staff 层：**
- **预算是软约束：** thinking budget 是目标，模型可能超或提前停；要在服务端设硬 max tokens，并监控「触顶截断率」，触顶时答案往往没写完。
- **成本公式：** 每请求成本 ≈ 输入 + (thinking + 答案) 输出 token × 输出单价；thinking tokens 通常按输出计费。同一个问题 effort 从 low 到 high，输出 token 常常差一个数量级，要拿真实流量量。
- **P99 才是问题：** 平均思考长度不高，但长尾请求能想到几万个 token，一个请求占住 KV cache 很久，拖累整个 batch 的吞吐。要按输出长度分队列或做 admission control。
- **评估：** 画 effort 到准确率、延迟、成本的三条曲线，在你的任务分布上选档位；公开榜单的 effort 设置往往不是你要用的那一档。
