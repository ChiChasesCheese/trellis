---
id: vcl-access-say-secrets
node: agent.access
type: qa
step: 6
---
## Q
面试里被问"怎么让密钥和客户数据不进 prompt、日志和模型输出"，怎么答？

## A
**靠技术控制而不是提示词：模型看到之前先脱敏，凭据在网络边界注入，输出端再扫一遍。**
1. **脱敏：** 环境变量值、令牌、邮箱先脱敏，用名字引用密钥。
2. **凭据不进模型和沙箱：** 在网络边界注入（Vercel Sandbox 的凭据注入，私有 npm 依赖同样）。
3. **Vercel Agent：** 要求不在回答里复述密钥，即使读得到；这是软约束（环境变量读取自动批准），所以还要输出检查。
4. **构建日志：** 32 字符及以上的 Secret 环境变量自动脱敏，`VERCEL_OIDC_TOKEN` 总是脱敏；短密钥不会，别假设日志干净。
5. **日志：** 完整记录但分层、遮蔽、设保留期。
6. **服务商条款：** 关训练、控保留；Vercel Code Review 在团队数据偏好为关或 Enterprise 时从不用客户代码训练。

**追问：**
- **输出里还是出现密钥？** 输出端扫描（已知令牌格式、已知密钥值），命中拦截并告警，轮换该密钥。
- **为何不只靠提示词？** 提示词可被注入覆盖；读取和网络层的技术控制才可靠。
- **trace 里存了 prompt？** 内容记录策略分层，敏感租户只存元数据，导出端只能收窄。

<details class="pt" markdown="1"><summary>出处</summary>

**出处：** https://vercel.com/docs/agent/chat/permissions；https://vercel.com/docs/builds（2026-12-15 读）

</details>
