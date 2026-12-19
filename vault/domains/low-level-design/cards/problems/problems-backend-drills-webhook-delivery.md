---
id: problems-backend-drills-webhook-delivery
node: problems.backend-drills.webhook-delivery
type: qa
step: 1
---
## Q
实现 webhook 投递：登记端点，给每条事件签名，失败按带抖动的退避重试，超过次数进死信，有查状态的接口。一个慢端点不能拖慢别的端点，过期的签名要被拒绝。核心逻辑怎么写，怎么测？

## A
**每个端点一条自己的队列，端点之间并行；签名覆盖时间戳和正文，验证方只接受窗口内的时间戳；重试和死信的状态记在（事件，端点）上。**

```python
def sign(secret, ts, body):                      # 签名覆盖时间戳和正文
    return hmac.new(secret, f"{ts}.{body}".encode(), hashlib.sha256).hexdigest()

def verify(secret, ts, body, sig, now, window=300):
    if abs(now - ts) > window: return False      # 重放：时间戳太旧或太新
    return hmac.compare_digest(sign(secret, ts, body), sig)

def backoff(attempt, rng, base=1, cap=60):       # 指数退避加抖动：同时失败的端点不会同时重试
    return min(cap, base * 2 ** attempt) * rng.uniform(0.5, 1.0)
```

```python
def deliver(self, name, event_id, body, now):    # 单个端点的一条事件：返回下次重试时间或 None
    st = self.status.setdefault((event_id, name), {"attempts": 0, "state": "pending"})
    url, secret = self.endpoints[name]
    st["attempts"] += 1
    if self.send(url, now, body, sign(secret, now, body)):
        st["state"] = "delivered"; return None
    if st["attempts"] >= self.max:
        st["state"] = "dead"; return None        # 死信：不再重试，状态接口里可见
    st["next_at"] = now + backoff(st["attempts"], self.rng); return st["next_at"]

def deliver_all(self, events, now):              # 每个端点自己的队列，端点之间并行
    by_ep = {}
    for ev in events:
        for name in self.endpoints: by_ep.setdefault(name, []).append(ev)
    with ThreadPoolExecutor(max_workers=len(by_ep) or 1) as pool:
        list(pool.map(lambda kv: [self.deliver(kv[0], i, b, now) for i, b in kv[1]], by_ep.items()))
```

| 测试 | 断言 |
|---|---|
| 签名窗口 | 100 秒后验证通过；301 秒后同一个签名被拒；正文改一个字符被拒 |
| 退避 | 第 1、2、3 次的等待分别落在 1 到 2、2 到 4、4 到 8 秒；第 10 次被 60 秒封顶，落在 30 到 60 秒 |
| 死信 | 总是失败的端点，第 3 次后 `state` 是 `dead`，不再返回重试时间 |
| 慢端点 | 一个端点睡 0.4 秒，另一个在 0.2 秒内就投递完 |
| 已投递 | 成功后 `state` 是 `delivered` |

- **抖动**：没有抖动，一个下游故障时被同时失败的所有事件会在同一刻一起重试，把刚恢复的端点再压垮
- **签名里放时间戳**：只签正文，截获的请求可以一直重放；时间戳在签名里，改不了，验证方再拒绝窗口外的
- **坑：** 一个全局队列。慢端点占着 worker，所有端点的投递都排在它后面
- **比较签名用常数时间比较**（`compare_digest`），不要用 `==`

<details class="pt" markdown="1"><summary>追问</summary>

- 窗口内的重放呢？时间戳窗口只挡旧的；窗口内要防就记事件 id，同一个 id 只处理一次，这是接收方的幂等
- 死信里的事件怎么办？状态接口显示后由人或重放工具重新投递；重新投递要用新的时间戳和新的签名

</details>

**知识点：** 重试与退避（Retry & Backoff）、消息签名（HMAC Signing）、隔离（Bulkhead）
