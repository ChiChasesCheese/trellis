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
**一、短期、按会话、最小权限。**
- 平台给每个沙箱会话签发**短期**凭据，会话停止后访问立即结束（Vercel 的 AI Gateway 凭据就是这样；沙箱里的 `AI_GATEWAY_API_KEY` 只是占位符）；
- 凭据随会话而不是随账号：被偷走的令牌寿命只有这一次会话；
- 请求在 AI Gateway 的面板里按沙箱统计，并计入沙箱所属项目、团队和启动沙箱的成员设置的预算。这既是审计，也是花费上限。

**二、身份：请求带着"我是谁"的签名令牌到你的代理。** 把某个域名的请求转发（forward）到你自己的代理时，防火墙附上一个 Vercel 签发的 OIDC 令牌（OpenID Connect 令牌：一段带数字签名的 JWT，声明里写明调用方身份，接收方验签就能信任；头名 `vercel-sandbox-oidc-token`），声明里有 `team_id`、`project_id`、`sandbox_id` 和 `sandbox_name`。你的代理可以：
1. **验令牌**：签名、签发者、过期时间，以及 `aud`（受众）**必须正好等于**你配置的 forwardURL，这样别的转发端点的令牌不能被拿来冒用；
2. **授权**：检查调用方的项目或团队是否在你的允许范围内（官方的 `defineSandboxProxy` 默认只允许同一项目的沙箱，不在 Vercel 上运行时默认全部拒绝）；
3. **换凭据**：把"沙箱身份"换成对下游有最小权限、短期有效的令牌，再转发；
4. **审计**：记录谁、什么时候、调了什么；拒绝不符合策略的操作。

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

**三、有些任务根本不用把凭据放近沙箱。** 数据库查询、API 调用可以留在沙箱外的函数里，沙箱里的代码只提交"要什么"、拿回结果；凭据完全不经沙箱。Vercel 在讲持久化 harness 的博客里也顺带提到这一点。

**对比：**

| 做法 | 沙箱里有 token 吗 | 被盗后果 |
|---|---|---|
| 环境变量 | 有 | 长期有效，可转移 |
| 出口注入，长期 token | 没有 | token 仍在宿主上，范围由发行方权限决定 |
| 出口注入，短期、按会话、最小权限 | 没有 | 即使在宿主侧泄露也很快失效 |
| 代理按沙箱身份换令牌 | 没有 | 每个令牌绑定一次调用的范围 |

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Credentials 页（AI Gateway 凭据短期、占位符、预算与面板）、Firewall 的 Requests proxying 一节（OIDC 令牌声明、`aud` 校验、`defineSandboxProxy`）；Vercel 博客《Making every harness durable》中"不是每个任务都需要沙箱"的旁注；2026-12-15 读。代码块为示意，`mint_token` 等为假设函数

</details>
