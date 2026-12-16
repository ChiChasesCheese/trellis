---
id: aie-sandbox-egress-proxy-rules
node: t04.agent-sandbox-execution-environment.egress
type: qa
step: 3
tags: [实践]
---
## Q
**网络出口 · 更强的控制：对选定域名终止 TLS，检查、改写、转发或直接拒绝**｜实践 · 必会

只看 SNI 的名单挡不住域名前置，也没法限制"这个域名上只能做哪些调用"。怎样在请求这一层做控制？代价是什么？

## A
**做法：对选定的域名终止 TLS（TLS termination）。** 防火墙在沙箱和目的地之间当"中间人"：用**只属于这个沙箱**的证书颁发机构（CA）签一张证书给沙箱里的程序，解密请求，应用规则，再另开一条 TLS 连接到上游。沙箱需要信任这个 CA，平台会把它装进沙箱的系统信任库。**只对配置了规则的域名这样做**，其他域名仍然不解密直通。

**一个域名上的规则，每条只做一件事：**
- **改写（transform）：** 改请求头。例如强制把 `Host` 头写成允许的域名，直接堵死域名前置；或注入凭据；
- **转发（forwardURL）：** 把请求交给你自己的代理，附带原来的主机、路径等头和一个 OIDC 令牌（OpenID Connect 签发的、带数字签名的身份令牌，里面写明团队、项目、沙箱，你的代理验证签名就能确认请求来自哪个沙箱）。你的代理可以脱敏、做逐用户鉴权、审计记录、扫描下载的包，再决定放行；
- **直接响应：** 防火墙自己返回响应（如 403），根本不连目的地；
- 每条规则可以带**匹配条件**：路径、方法、查询参数、请求头。

**顺序：第一条匹配的规则生效。** 限制某个域名只能做哪些事：先写允许的规则，**最后一条不带匹配条件的拒绝规则**兜底：

```python
from vercel.sandbox import (NetworkPolicy, NetworkPolicyMatcher,
    NetworkPolicyRequestMatcher, NetworkPolicyRule, NetworkPolicyTransform)

policy = NetworkPolicy.custom(allow={
    "api.example.com": [
        NetworkPolicyRule(               # 第一条：只有 POST /v1/... 才注入密钥
            match=NetworkPolicyRequestMatcher(
                path=NetworkPolicyMatcher.starts_with("/v1/"),
                method=["POST"]),
            transform=[NetworkPolicyTransform(headers={"x-api-key": KEY})],
        ),
        # 最后一条：不带匹配条件的直接响应，其余一律 403（文档的 JSON 写法）：
        # {"response": {"statusCode": 403}}
    ]
})
```

没有这条最后的拒绝规则，没匹配上的请求会**原样到达目的地**（只是不带注入的凭据）。匹配条件只负责"选中哪些请求"，不负责拦截。

**代价与注意：**
- **多了一个中间人：** 要多维护 CA、延迟略增，TLS 终止还让这一跳能看到明文，所以它必须在沙箱外的受信任宿主上；
- **只对依赖 SNI 的流量有效：** 没有 SNI 的流量不会被改写或转发；有 `*` 规则时原样通过；
- **被拒绝的 IP 段不拦转发：** 转发的请求发往你的代理而不是域名的源站，源站所在的被拒 IP 段对它没有意义；要彻底禁止某域名，删掉它的允许项；
- **规则越多越要保证只有一个决定者**，避免不同组件对同一策略的解释不一致。

**为什么这比 NetworkPolicy 强：** NetworkPolicy 看的是 IP 和端口，这里看的是主机名、路径、方法和请求头，并且能在请求上做动作。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Firewall 的 Credentials brokering、Requests proxying、Direct responses 三节（含上面规则的 JSON 例子的原型，last_updated 2026-09-16）；Vercel 博客《A sandbox without a network boundary is only half a sandbox》的"Put your own policy in the path"一节；2026-12-15 读。代码块按文档里的 Python SDK 写成，拒绝规则在文档里只给了 JSON 形式；未连真实服务运行

</details>
