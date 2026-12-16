---
id: vcl-access-say-secrets
node: agent.access
type: qa
step: 6
---
## Q
面试里被问"怎么让密钥和客户数据不进 prompt、日志和模型输出"，怎么答？

## A
**口述顺序：**
1. 模型看到之前先脱敏：环境变量值、令牌、邮箱，用名字引用密钥。
2. 凭据不进模型和沙箱：在网络边界注入（Vercel Sandbox 的凭据注入，私有 npm 依赖也用同样方式）。
3. Vercel Agent 被要求不在回答里复述密钥，即使读得到；这是软约束，因为环境变量读取是自动批准的，所以还需要输出检查。
4. Vercel 的构建日志对 32 个字符及以上的 Secret 环境变量自动脱敏，`VERCEL_OIDC_TOKEN` 总是脱敏；短密钥不会，所以别假设日志是干净的。
5. 日志：完整记录但分层、遮蔽、设保留期；有隐私和保留策略。
6. 服务商条款：关闭训练、控制保留；Vercel Code Review 在团队数据偏好为关或 Enterprise 时从不用客户代码训练。

**追问与一句话回答：**
- **输出里还是出现了密钥怎么办？** 输出端再过一道扫描（已知令牌格式、已知密钥值），命中就拦截并告警；轮换这个密钥。
- **为什么不只靠提示词？** 提示词可被注入覆盖；技术控制在读取和网络层才可靠。
- **trace 里存了 prompt 怎么办？** 内容记录策略分层，敏感租户只存元数据，导出端只能收窄。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/builds（2026-12-15 读）

</details>
