---
id: vcl-obs-investigation-report
node: platform.observability
type: qa
step: 6
---
## Q
一份 Vercel Agent 式的调查报告应该长什么样？证据怎么附，哪些该流式给出，哪些不能断言？

## A
**结论加把握程度放最前，证据是能点开的东西，已确认、推出、没法检查分开写。**

**Vercel 公开的形态：** 分析在告警页**实时流式**显示，结果是摘要和下一步建议；告警时间线显示异常开始、Vercel 检测到、调查完成的时间，及告警进行中还是已解决；Investigate Again 用最新数据重跑；`vercel alerts --ai` 输出标题、解决时间、摘要和关键发现。

**好报告：**
1. **结论加把握程度：** 一句话根因和确定程度。
2. **证据能点开：** 日志行（带 `requestId` 或时间戳）、指标面板（路由、时间窗口、查询）、部署 id 和它的 `PROMOTED` 时间；不是"日志显示了错误"。
3. **三类：** 已确认（证据直接支持）、推出（没验证）、没法检查（日志过保留期、没权限、上游不透明；保留期不足和日志截断都要写）。
4. **下一步按风险排序：** 先缓解（如回滚到具体部署，需批准的计划），再修复（PR），最后跟进（加告警、补测试）。
5. **不断言证据没显示的原因：** "最近一次部署之后开始"不等于"这次部署导致"，除非回滚后恢复或二分定位到。

**Vercel 的设计提示：**
- 流式让人在分析完成前看到进展并纠偏；早期结论可能被推翻，要区分"正在检查"和"已确认"。
- 按读取量计费，报告只给支撑结论的几条。
- 日志和构建输出是不可信输入：不照抄其中的指令式文字，只写环境变量名、不带值。

**坏报告：** 没证据处写得很肯定（Resolve 所说"自信的错误答案"）；只列时间线不下结论；把相关性写成因果。

**示例骨架：**
```text
结论：checkout 的 500 由 dpl_A 引入（把握程度：高）
证据：
  - 500 从 14:03 UTC 起，dpl_A 14:02 PROMOTED（Observability：/api/checkout）
  - 日志 requestId=...：TypeError: cannot read 'id' of undefined
  - 回滚到 dpl_B 后 14:09 起错误归零
未能检查：日志只保留 1 天，更早的基线没有
建议：1) 保持回滚（已批准）2) 开 PR 修复 3) 为该路由加监视器
```

<details class="pt" markdown="1"><summary>出处</summary>

https://vercel.com/docs/agent/investigation；https://vercel.com/docs/alerts；https://vercel.com/docs/cli/alerts；https://vercel.com/blog/vercel-agent（2026-12-15 读）。结构和骨架是对这些公开形态的整理，Vercel 没有发布调查报告的固定模板。

</details>
