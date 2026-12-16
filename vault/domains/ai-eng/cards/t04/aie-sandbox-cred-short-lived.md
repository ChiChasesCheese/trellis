---
id: aie-sandbox-cred-short-lived
node: t04.agent-sandbox-execution-environment.credentials
type: qa
step: 3
tags: [实践]
---
## Q
**Credential brokering · 凭据的寿命、身份与审计：怎么确认这次调用来自哪个沙箱**｜实践 · 必会

凭据代理替沙箱发请求。令牌多久过期？你的后端怎么知道请求来自哪个租户的哪个沙箱，并留下审计？

## A
**凭据随沙箱会话签发、会话结束即失效；请求带签名的 OIDC 令牌证明来自哪个沙箱，你的代理验签后换成窄范围令牌并审计。** 根因：被偷的凭据寿命要短，每次调用要能追到具体沙箱。

**一、短期、按会话、最小权限。**
- 平台给每个沙箱会话签发**短期**凭据，会话停止后访问立即结束（Vercel 的 AI Gateway 凭据就是这样；`AI_GATEWAY_API_KEY` 只是占位符）；被偷走的令牌寿命只有这一次会话；
- 请求在 AI Gateway 面板里按沙箱统计，计入沙箱所属项目、团队和启动沙箱成员设置的预算：既是审计，也是花费上限。

**二、身份。** 把某个域名的请求转发（forward）到你的代理时，防火墙附上 Vercel 签发的 OIDC 令牌（OpenID Connect 令牌：带数字签名的 JWT，接收方验签就能信任；头名 `vercel-sandbox-oidc-token`），声明有 `team_id`、`project_id`、`sandbox_id`、`sandbox_name`。代理：
1. **验令牌**：签名、签发者、过期时间，`aud`（受众）**必须正好等于**配置的 forwardURL，别的转发端点的令牌冒用不了；
2. **授权**：调用方项目或团队在允许范围内（官方 `defineSandboxProxy` 默认只允许同一项目的沙箱，不在 Vercel 上运行时默认全拒）；
3. **换凭据**：沙箱身份换成对下游最小权限、短期的令牌再转发；
4. **审计**：记谁、何时、调了什么，拒绝违反策略的操作。

```python
def handle(req, claims):
    # claims 来自已验证的 OIDC 令牌
    if claims["project_id"] not in ALLOWED_PROJECTS:
        return 403
    scope = READ_ONLY if req.method == "GET" else WRITE_ONE_REPO
    token = mint_token(scope, ttl_seconds=300, sandbox=claims["sandbox_id"])
    audit_log(claims, req.method, req.path)
    return forward(req, auth=f"Bearer {token}")
```

**三、能不进就不进：** 数据库查询、API 调用留在沙箱外的函数里，沙箱里只提交"要什么"、拿回结果。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Credentials 页（AI Gateway 凭据短期、占位符、预算与面板）、Firewall 的 Requests proxying 一节（OIDC 令牌声明、`aud` 校验、`defineSandboxProxy`）；Vercel 博客《Making every harness durable》中"不是每个任务都需要沙箱"的旁注；2026-12-15 读。代码块为示意，`mint_token` 等为假设函数

</details>
