---
id: vcl-cr-say-validate
node: agent.code-review
type: qa
step: 7
---
## Q
面试里被问"AI 建议的修复，展示之前怎么验证"，怎么答？

## A
**在沙箱里应用补丁、跑测试类型检查 linter 并与基线比较，只展示通过的，其余标"未验证"。**
1. 沙箱检出 PR head，装依赖（含私有 registry 凭据），应用补丁，跑针对性测试、类型检查、linter，与基线比较。
2. 只展示能应用且通过的修复；其余标"未验证的建议"。
3. 限制明说：flaky 测试、长套件、缺密钥、构建时间；给执行设时限并报告哪些没跑。
4. 测试是契约：agent 不能为通过而改弱测试。
5. **Vercel：** Code Review 能在沙箱跑针对性测试和类型检查来验证建议的修复；沙箱是项目真实拷贝，用真实构建、测试、linter，"只把通过的拿给你"。

**追问：**
- **没有测试的仓库？** 至少跑构建和类型检查，标注"只验证了编译"。
- **验证花多少？** 按 Sandbox 定价页例子，CPU 利用率 10%、5 分钟：CPU 2 vCPU × (5/60) × 10% × $0.128 = $0.0021，内存 4 GB × (5/60) × $0.0212 = $0.0071，合计约 $0.0092；CPU 全程满载则 CPU 部分 $0.0213，合计约 $0.028。
- **防 agent 悄悄跳过失败测试？** 对比测试集合和通过数；结果由沙箱外程序解析，不由模型自报。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/pr-review；https://vercel.com/blog/vercel-agent（2026-12-15 读）

</details>
