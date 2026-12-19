---
id: problems-backend-drills-idempotency-store
node: problems.backend-drills.idempotency-lease
type: qa
step: 1
---
## Q
限时 45 分钟实现一个幂等键存储：同一个键重放第一次的状态码和响应体；同键不同请求体报错；同键并发请求等不到结果时返回 409；键会过期；请求校验失败的不保存。先写哪些测试，最容易掉进哪个坑？

## A
**一句话：先校验，再占键，再执行；只有"执行出了结果"才存。校验失败发生在占键之前，所以同一个键修好请求后还能用。**

七条测试钉住行为：

| 测试 | 断言 |
|---|---|
| 重放 | 第二次返回与第一次相同的 `(状态码, 响应体)`，执行函数只调用一次 |
| 业务拒绝 | `402 余额不足` 也是结果，重放得到同一个 402 |
| 校验失败 | 返回 400，存储里没有这个键；改正后用同一个键成功 |
| 换了内容 | 同键不同请求体返回 422（用请求体的哈希比较） |
| 并发 | 第一个请求慢，第二个同键请求立刻得到 409，执行只有一次 |
| 过期 | 过了存活时间，同一个键当作新请求，执行两次 |
| 崩溃 | 执行函数抛异常时释放这个键，重试可以再执行 |

```python
def handle(self, key, body, validate, execute):
    if (err := validate(body)):
        return 400, err                        # 校验失败：什么都不存，修好后同一个键还能用
    fp = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    with self.mu:
        r = self.rec.get(key)
        if r and r["exp"] <= self.clock():
            del self.rec[key]; r = None        # 过期的键等于没见过
        if r:
            if r["fp"] != fp:
                return 422, "key reused with a different body"
            return (409, "in progress") if r["res"] is None else r["res"]
        self.rec[key] = {"fp": fp, "res": None, "exp": self.clock() + self.ttl}
    try:
        res = execute(body)                    # 在锁外执行：慢请求不挡别的键
    except BaseException:
        with self.mu: del self.rec[key]        # 没产生结果：放开这个键，允许重试
        raise
    with self.mu:
        self.rec[key]["res"] = res             # 业务拒绝（402）也是结果，照存
    return res
```

**坑：** 一进门就存键。校验失败的请求如果也占了键，客户端改正后用同一个键重试，会被当成"同键不同内容"或者重放那个 400，永远成功不了。反过来，业务拒绝必须存：存了，同键重试才拿到同一个答案。区别在于"请求有没有开始执行"，不在于成功还是失败。

<details class="pt" markdown="1"><summary>追问</summary>

- 执行抛异常时为什么释放键，而不是存一个 500？没有产生结果就没有可重放的东西；代价是执行函数必须自己幂等或原子，否则释放后的重试可能做两遍
- 多进程怎么办？内存里的字典换成表，占键用唯一键的 insert，`res` 为空表示执行中；锁换成这条 insert 的原子性

</details>

**知识点：** 幂等（Idempotency）、请求指纹（Request Fingerprint）、并发（Concurrency）
