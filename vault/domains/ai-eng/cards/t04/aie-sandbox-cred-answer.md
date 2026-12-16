---
id: aie-sandbox-cred-answer
node: t04.agent-sandbox-execution-environment.credentials
type: qa
step: 4
tags: [面试]
---
## Q
**Credential brokering · 面试里被问：agent 要在沙箱里调 GitHub 和模型 API，怎么给访问权而不给密钥？**｜面试 · 必会

## A
**按这个顺序说：**
- **问题：** 环境变量里的 token 沙箱里每个程序都读得到，恶意代码或被注入的指令能把它发走，而且发出去后一直有效；
- **做法：** 出口代理在请求离开沙箱时注入 `Authorization` 头。沙箱里的代码正常发请求，**token 从不进入沙箱**；
- **范围：** 注入规则按域名、路径、方法、查询参数匹配；匹配不上的请求不带凭据，最后一条规则直接拒绝其余请求（403）；
- **前提：** 代理要解密 HTTPS，所以终止 TLS，沙箱系统信任库装这个沙箱独有的 CA；沙箱里再跑的容器要自己挂载这个 CA，否则证书错误；
- **凭据本身：** 短期、按会话签发、最小权限，会话停止就失效；
- **身份与审计：** 转发到自己的代理时，带签名的 OIDC 令牌（团队、项目、沙箱 id），代理验签和受众、授权、换成窄范围令牌并记审计；
- **能不进沙箱就不进：** 数据库查询和 API 调用放在沙箱外的函数里。

**面试官可能追问：**
- **"代理被攻破了呢？"** 代理和凭据在宿主侧，不在不可信代码里；它依然是高价值目标，所以最小权限、短期、审计和告警；
- **"代码把请求发到别的域名呢？"** 凭据只发给配置的目的地，别的域名收不到，且被出口策略默认拒绝；
- **"为什么不干脆让模型 API 走你自己的网关，用沙箱专用 key？"** 可以，这就是 Vercel 的 AI Gateway 凭据：沙箱专用、短期、有预算上限；关键是它由出口注入，而不是放进沙箱；
- **"你们的 SDK 要求环境变量里有 key 怎么办？"** 放占位符，真值由出口替换；
- **"怎么发现凭据被滥用？"** 审计日志按沙箱 id 聚合，对比预期的调用模式，并设预算上限。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档（Credentials、Firewall、Security 三页）与 Vercel 博客《A sandbox without a network boundary is only half a sandbox》；Anthropic《Making Claude Code more secure and autonomous with sandboxing》；Vercel 页面均 2026-12-15 读，Anthropic 文章 2026-11-21 读

</details>
