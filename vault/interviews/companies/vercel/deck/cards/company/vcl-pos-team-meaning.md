---
id: vcl-pos-team-meaning
node: company.positioning
type: qa
step: 2
---
## Q
"agentic infrastructure"这个定位对 Vercel Agent 团队意味着什么？面试里被问"为什么 Vercel 要自己做事故调查 agent"，怎么答？

## A
**对团队的含义（定位推出的产品约束）：**
1. **Agent 是平台的第三个使用者：** 平台为人、为编码 agent 服务之后，还要被自己的 agent 自动运维。所以团队要把平台的每个环节（构建、部署、域名、函数、缓存、日志、告警）变成 agent 能读、能推理、能（经批准）操作的工具。
2. **生产上下文是护城河：** Rauch 在 Ship 2026 开场说，"生产上下文把软件变成一个循环，因为生产中发生的事决定接下来造什么"。Vercel Agent 的卖点是它直接用平台自己的部署历史、日志和指标，不需要用户另外接入。
3. **信任在系统里，不在模型里：** 2026-07-21 的博文说，更好的模型犯错更少，但仍然是非确定性的，所以安全不能靠"模型每次都对"。不可变部署让一次坏部署只是"一次回滚之遥"；agent 默认只读、以自己的身份运行、按计划申请短期令牌、生成的代码跑在 Sandbox 里。这是团队设计的底线。
4. **要对自己的平台吃狗粮：** Vercel 在自己的生产上用 Vercel Agent 跑了数月，并公开写自家的 agent（d0 数据 agent、客服 agent Vertex：Ship 2026 总结称自动处理 91% 的支持工单，每月省 5,000 工程师小时）。数字是 Vercel 自述。

**口述答案：**
1. 它把自己定位成"人和 agent 一起造软件的平台"：给编码 agent 部署，给开发者发布 agent，自己也被 agent 自动运维。
2. 事故调查需要的数据（部署时间点、构建输出、请求日志、函数指标、缓存状态、域名配置）本来就在平台里，由平台来做比第三方接入更完整，也不用把用户数据送给另一家；Vercel 说它是"first responder（第一响应者）"。
3. 第二个理由是动作闭环：能回滚（改指针）、能开 PR、能在 Sandbox 里用真实的构建和测试验证修复。
4. 要说清楚限制：Vercel 自己写明 agent 可能漏掉问题或给出错误的修改，没有公布误报率、模型或调查工具；所有写操作需要人批准计划。

```mermaid
flowchart TB
  A["平台看到全部环节"] --> B["生产上下文"]
  B --> C["agent 调查"]
  C --> D["人批准计划"]
  D --> E["回滚 PR 验证"]
```

**追问与一句话回答：**
- **别家也能做吗？** 能，Datadog、Resolve 等专做调查；Vercel 的差异是它同时拥有部署和运行平台，这个差异是 Vercel 的主张，没有独立验证。
- **风险在哪？** 读权限本身可以泄漏敏感配置，构建日志可能带提示注入，权限范围比计划文字粗；这些是 Vercel 自己承认的缺口。
- **怎么看这家公司？** 公开信息最多的是它怎么设计 agent 的权限、沙箱和评估，所以面试里谈这些最有的放矢。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/agentic-infrastructure；https://vercel.com/blog/vercel-agent；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
