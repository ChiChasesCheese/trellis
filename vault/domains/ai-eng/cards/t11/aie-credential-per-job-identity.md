---
id: aie-credential-per-job-identity
node: t11.multi-tenant-quota-budget-cost-attribution
type: qa
step: 8
tags: [追问]
---
## Q
**Cost attribution · 租户身份从哪来：每个作业一把 credential**｜追问 · 必会

面试官：「gateway 怎么知道这次调用该记在哪个租户头上？容器自己在请求头里写 `X-Tenant: acme` 行不行？」

## A
**一句话：** 不行。容器里跑的是 agent 生成的代码，请求头它想写什么就写什么；租户必须来自 gateway 自己验过的 credential，而 credential 在创建作业时由控制面按这个作业签发。

**为什么头不能当证据：** 一个容器写成 `X-Tenant: rival`，花费就记到别人头上，别人的预算被它烧光，它自己的账单是零。这既是计费错误，也是租户隔离的漏洞。

**做法：**
1. 控制面创建作业时，签发一个短期 token，claims 里写死 tenant、project、batch、task 和过期时间；用只有控制面和 gateway 知道的密钥签名。
2. token 作为环境变量注入这个容器，容器调模型时放在 `Authorization` 头里。
3. gateway 验签、验过期，标签**只从 claims 里取**，请求里自带的任何标签字段一律忽略或拒绝。
4. 额度和预算计数器用 claims 里的 tenant 和 batch 做键，所以一把 token 只能花到它那一份。

```mermaid
flowchart TD
  A[控制面创建作业] --> B[签发 token 含标签]
  B --> C[注入容器环境变量]
  C --> D[容器调 gateway]
  D --> E{验签与过期}
  E -->|通过| F[标签取自 claims]
  E -->|失败| G[拒绝 401]
```

```python
def mint(tenant, project, batch, task, ttl=3600, now=None):
    claims = {"tenant": tenant, "project": project, "batch": batch,
              "task": task, "exp": (now or time.time()) + ttl}
    body = base64.urlsafe_b64encode(json.dumps(claims, sort_keys=True).encode())
    sig = hmac.new(SECRET, body, hashlib.sha256).hexdigest()
    return f"{body.decode()}.{sig}"

def verify(token, now=None):
    body, _, sig = token.rpartition(".")
    good = hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, good):    # 常数时间比较，防时序攻击
        raise PermissionError("bad signature")
    claims = json.loads(base64.urlsafe_b64decode(body))
    if claims["exp"] < (now or time.time()):
        raise PermissionError("expired")
    return claims                              # 标签只信这里面的
```

测试：改 claims 里的 tenant 再原样带上旧签名，`verify` 抛 bad signature；时间超过 `exp` 抛 expired。

**Staff 层：**
- token 泄漏的损失被限制在一个作业：过期时间短，额度只是这个 batch 的份额；租户级长期 key 一旦泄漏，整个租户的预算都能被烧。
- 容器里的代码能读到环境变量，所以 token 不能有越权的能力：只能调 gateway，只带这个作业的标签，且只在这个作业的网络出口里有效。
- 用 JWT 或不透明 token 加 gateway 查表都行。查表的好处是可以立刻吊销；自包含的签名 token 省一次查询，但吊销要靠短过期。
- 衡量：gateway 上被丢弃或覆盖的「自带标签」请求数。持续非零说明有容器在尝试写标签，是值得看的信号。

<details class="pt" markdown="1"><summary>追问</summary>

- **作业跑得比 token 有效期长？** 控制面在到期前续签一把新的，通过容器能访问的内部端点换发，换发时再检查作业是否还有额度。
- **为什么不用 IP 地址识别租户？** 容器 IP 会复用、会被 NAT，一个节点上多租户共享出口时分不开。

</details>
