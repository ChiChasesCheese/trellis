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
**对选定的域名终止 TLS（TLS termination），按主机名、路径、方法、请求头做改写、转发或直接拒绝，代价是多一个中间人。** 根因：SNI 名单看不到请求内容。防火墙用**只属于这个沙箱**的 CA 签证书给沙箱里的程序，解密、应用规则，再另开一条 TLS 连到上游；CA 由平台装进沙箱系统信任库。**只对配了规则的域名这样做**，其他域名仍直通不解密。

**每条规则只做一件事：**
- **改写（transform）：** 改请求头，如强制把 `Host` 写成允许的域名（堵死域名前置），或注入凭据；
- **转发（forwardURL）：** 交给你的代理，附原主机、路径等头和一个 OIDC 令牌（带数字签名的身份令牌，写明团队、项目、沙箱，代理验签就知请求来自哪个沙箱）。代理可脱敏、逐用户鉴权、审计、扫描下载的包，再决定放行；
- **直接响应：** 防火墙自己返回（如 403），不连目的地；
- 每条规则可带**匹配条件**：路径、方法、查询参数、请求头。

**第一条匹配的规则生效。** 限制某域名只能做哪些事：先写允许的规则，**最后一条不带匹配条件的拒绝规则**兜底：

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

没有最后的拒绝规则，没匹配上的请求**原样到达目的地**，只是不带注入的凭据：匹配条件只选请求，不负责拦截。

**代价与注意：**
- **多了一个中间人：** 要维护 CA、延迟略增，这一跳能看到明文，必须在沙箱外的受信任宿主上；
- **没有 SNI 的流量不会被改写或转发**（有 `*` 规则时原样通过）；
- **被拒绝的 IP 段不拦转发：** 转发请求发往你的代理而不是源站；要彻底禁止某域名，删掉它的允许项；
- **规则越多越要只有一个决定者**，免得不同组件解释不一致。

<details class="pt" markdown="1"><summary>出处</summary>

Vercel Sandbox 文档：Firewall 的 Credentials brokering、Requests proxying、Direct responses 三节（含上面规则的 JSON 例子的原型，last_updated 2026-09-16）；Vercel 博客《A sandbox without a network boundary is only half a sandbox》的"Put your own policy in the path"一节；2026-12-15 读。代码块按文档里的 Python SDK 写成，拒绝规则在文档里只给了 JSON 形式；未连真实服务运行

</details>
