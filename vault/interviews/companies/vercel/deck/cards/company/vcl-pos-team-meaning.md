---
id: vcl-pos-team-meaning
node: company.positioning
type: qa
step: 2
---
## Q
"agentic infrastructure"这个定位对 Vercel Agent 团队意味着什么？面试里被问"为什么 Vercel 要自己做事故调查 agent"，怎么答？

## A
**平台同时拥有部署历史、日志、指标和回滚能力，所以当"第一响应者"比第三方完整；模型仍是非确定性的，所以 agent 默认只读、写操作要人批准计划。**

**对团队的含义（由定位推出的产品约束）：**
1. **Agent 是平台的第三个使用者：** 服务人和编码 agent 之后，平台还要被自己的 agent 自动运维。团队要把每个环节（构建、部署、域名、函数、缓存、日志、告警）变成 agent 能读、能（经批准）操作的工具。
2. **生产上下文是护城河：** Rauch 在 Ship 2026 开场："生产上下文把软件变成一个循环，因为生产中发生的事决定接下来造什么"。Vercel Agent 直接用平台自己的部署历史、日志和指标，用户不用另接。
3. **信任在系统里，不在模型里：** 2026-07-21 博文：更好的模型犯错更少，但仍非确定性，安全不能靠"模型每次都对"。不可变部署让坏部署只是"一次回滚之遥"；agent 默认只读、以自己的身份运行、按计划申请短期令牌、生成的代码跑在 Sandbox 里。
4. **吃自己的狗粮：** Vercel 在自己的生产上用 Vercel Agent 跑了数月，并公开写自家 agent（d0 数据 agent、客服 agent Vertex：Ship 2026 总结称自动处理 91% 的支持工单、每月省 5,000 工程师小时；Vercel 自述）。

**口述答案：**
1. 定位是"人和 agent 一起造软件的平台"：给编码 agent 部署，给开发者发布 agent，自己也被 agent 自动运维。
2. 调查要的数据（部署时间点、构建输出、请求日志、函数指标、缓存状态、域名配置）本来就在平台里，也不用把用户数据送给另一家；Vercel 称它是"first responder（第一响应者）"。
3. 动作闭环：能回滚（改指针）、开 PR、在 Sandbox 里用真实构建和测试验证修复。
4. 限制：Vercel 自己写明 agent 可能漏掉问题或给出错误修改，没公布误报率、模型或调查工具；写操作要人批准计划。

```mermaid
flowchart TB
  A["平台看到全部环节"] --> B["生产上下文"]
  B --> C["agent 调查"]
  C --> D["人批准计划"]
  D --> E["回滚 PR 验证"]
```

**追问：**
- **别家也能做吗？** 能，Datadog、Resolve 等专做调查；Vercel 的差异是同时拥有部署和运行平台，这是它的主张，无独立验证。
- **风险？** 读权限本身可泄漏敏感配置，构建日志可能带提示注入，权限范围比计划文字粗；都是 Vercel 自己承认的缺口。

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/blog/agentic-infrastructure；https://vercel.com/blog/vercel-agent；https://vercel.com/blog/vercel-ship-2026-recap；https://vercel.com/docs/agent/pr-review（2026-12-15 读）

</details>
