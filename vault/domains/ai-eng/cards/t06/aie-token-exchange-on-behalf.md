---
id: aie-token-exchange-on-behalf
node: t06.excessive-agency-least-privilege
type: qa
step: 4
tags: [考点]
---
## Q
**Agent 代用户调下游服务 · token exchange 与 delegation**｜考点 · 必会

agent 要用用户的身份调内部的另一个服务。你直接把用户的 access token 转发过去，有什么问题？标准里有什么办法让下游分清"是谁在代谁行动"？

## A
**直接转发的问题：** 下游收到的令牌和用户自己调用时一模一样，**分不出是用户本人还是 agent 在替他行动**；令牌的受众（audience）和范围也往往比这次动作需要的更大；日志里没有 agent 的痕迹。

**OAuth 2.0 Token Exchange（RFC 8693）：** agent 拿用户的令牌去授权服务器换一个新令牌，新令牌限定下游服务和范围。关键参数：
- `grant_type=urn:ietf:params:oauth:grant-type:token-exchange`；
- `subject_token`：**代表谁**（用户的令牌）；
- `subject_token_type`：**必填**，说明 subject_token 是什么类型，例如 `urn:ietf:params:oauth:token-type:access_token`；缺它请求无效；
- `actor_token`：**谁在行动**（agent 自己的身份），**可选**，要做 delegation 才带；
- `actor_token_type`：带了 `actor_token` 就必须带，同样是类型标识；
- `audience` / `resource` / `scope`：要访问的下游和权限，应小于原令牌。

```mermaid
flowchart TD
  A["subject_token"] --> C["授权服务器"]
  B["actor_token"] --> C
  C --> D["新令牌 sub+act"]
  D --> E["下游按 sub 控制访问"]
  D --> F["下游按 act 记审计"]
```

**两种语义：**
| | impersonation（冒充） | delegation（委托） |
|---|---|---|
| 含义 | agent 被授予用户在某范围内的全部权利，下游看起来就是用户 | agent 保留自己的身份，被明确理解为"代表用户行动" |
| 下游看到 | 只有用户 | 用户 + 当前行动者 |
| 审计 | 无法区分 | 能区分 |

agent 场景优先用 **delegation**：签发的令牌是 JWT 时，`sub` 是用户，`act` 声明里写 agent 的标识；多层委托时 `act` 嵌套，**最外层是当前行动者**，内层是之前的行动者。

```json
{"sub": "user@example.com", "act": {"sub": "agent-review"}, "aud": "https://billing.internal", "scope": "invoices:read"}
```

**下游怎么用：** 按 `sub`（用户）的权限做访问控制并检查 `scope` 与 `aud`；`act` 用来写审计日志和限流（"哪个 agent 替谁做了什么"）。标准规定做访问控制时只看顶层声明和当前行动者，内层的历史行动者仅供参考。

**一句话区别：** 本卡谈的是"怎么给 agent 一份**窄的、可审计的**代用户凭据"；而"颁发和管理这类凭据"本身是一个独立的岗位和系统（agent 身份与授权），不是 agent 应用层自己造的东西。

<details class="pt" markdown="1"><summary>出处</summary>

RFC 8693《OAuth 2.0 Token Exchange》（rfc-editor.org/rfc/rfc8693，2026-12-15 读：§1.1 delegation 与 impersonation，§2.1 的 subject_token 与 actor_token，§4.1 act 声明及嵌套、访问控制只看当前行动者）

</details>
