---
id: problems-backend-drills-credit-ledger
node: problems.backend-drills.web-crawler
type: qa
step: 2
---
## Q
实现带过期的额度账本：发放额度包（有金额和到期时间）、扣费时先用最早到期的包、可以退款、能查任意时刻 t 的余额。退款退到哪个包，退款时包已经过期怎么办，余额不足时怎么办？只存一个余额数字为什么不行？

## A
**事件只追加，余额由事件按时间重放得出：每笔扣费记下它从哪些包取了多少，退款按这条记录退回原来的包，沿用原来的到期时间。**

```python
def replay(events, t):                           # 事件只追加；余额由事件按时间重放得出
    pk, alloc, rejected = {}, {}, []             # 包 id -> [到期, 剩余]；扣费 id -> 从哪些包取了多少
    for ev in sorted(events, key=lambda e: e[1]):          # 稳定排序：同一时刻按录入顺序
        kind, at = ev[0], ev[1]
        if at > t: break
        if kind == "grant":
            pk[ev[2]] = [ev[4], ev[3]]
        elif kind == "consume":
            live = sorted((p for p in pk.items() if p[1][0] > at and p[1][1] > 0), key=lambda p: p[1][0])
            if sum(p[1][1] for p in live) < ev[3]:         # 余额不足：整笔拒绝，不留负数
                rejected.append(ev[2]); continue
            need, alloc[ev[2]] = ev[3], []
            for pid, p in live:                            # 最早到期的先用，可以跨包
                take = min(need, p[1]); p[1] -= take; need -= take
                if take: alloc[ev[2]].append((pid, take))
        elif kind == "refund":
            for pid, n in alloc.get(ev[2], []):            # 退回原来的包，沿用原来的到期时间
                if pk[pid][0] > at: pk[pid][1] += n        # 包已过期：退不回去
    return sum(p[1] for p in pk.values() if p[0] > t), rejected
```

测试用两个包：A 100 个额度到期时刻 10，B 50 个额度到期时刻 20，都在时刻 0 发放。

| 测试 | 断言 |
|---|---|
| 最早到期先用，跨包 | 时刻 5 扣 120：A 用完，B 取 20，余额 30；只扣 90 时只动 A，余额 60 |
| 到期边界 | 时刻 9 余额 150，时刻 10 余额 50（到期时刻本身已过期）；时刻 10 扣 60 被拒绝 |
| 退款 | 时刻 8 退这笔 120，A 和 B 各自退回，余额 150 |
| 过期后退款 | 时刻 12 退款：A 已过期，只有 B 的 20 退回，余额 50 |
| 余额不足 | 时刻 5 扣 200：整笔拒绝，余额仍是 150 |

- **退款退到原来的包**：退到"最新的包"或"一个新包"，到期时间会被改写；用户本来快过期的额度，退款后会多活一段时间
- **过期的包退不回去**：这是政策，要在规格里说清楚；另一种是补发新包，要业务确认
- **余额不足整笔拒绝**：不允许负数。要允许欠费，就把欠的部分记成一笔待还的债，仍然不能让余额变成负的包
- **坑：** 只存一个余额数字。查不了过去某个时刻的余额，退款时不知道退回哪个包，到期也没法自动扣掉

<details class="pt" markdown="1"><summary>追问</summary>

- 事件乱序到达怎么办？先排序再重放；不要在乱序流上边读边弹到期的包
- 重放每次都从头会不会慢？按天做快照：从最近一个快照往后重放

</details>

**知识点：** 事件溯源（Event Sourcing）、追加式账本（Append-Only Ledger）、到期与边界（Expiry Boundaries）
