---
id: problems-backend-drills-token-batcher-tests
node: problems.backend-drills.token-batcher
type: qa
step: 2
---
## Q
不用真模型、不 sleep，怎么测按 token 预算的批处理调度器？哪几个测试最能抓出写错的地方？

## A
**把模型换成「返回已生成 token 数」的函数，把时钟换成一个可以手动拨的对象；每个测试只钉一条规则。**

```python
class Clock:
    t = 0.0
    def __call__(self): return self.t              # 测试里直接改 c.t，不 sleep

def make(mb=4, mt=100, age=10.0):
    c = Clock()
    return Batcher(mb, mt, c, lambda r: len(r.out), age), c
```

| 测试 | 做法 | 断言 |
|---|---|---|
| 太大被拒 | `submit("a", 90, 20)`，总预算 100 | 抛 `ValueError` |
| 预留含输出 | a、b 各 `(40, 20)`，step 一次 | `running == 1`，`used == 60` |
| 完成即释放 | a `(40, 1)`、b `(70, 5)`，41 + 75 > 100 | 第一步后 `used == 0`、a 已完成；第二步 b 才进批 |
| 优先级与先到先走 | `mb=1`，先提交低优先级的 `old-low`，再提交两个高优先级 | 完成顺序是 `new-high`、`new-high2`、`old-low` |
| 不饿死 | 优先级 3 的请求等 35 秒后，来一个优先级 0 的 | 老的先跑 |
| 不越过队首 | 在跑 60，队首要 80，后面一个只要 10 | 后面那个没有被放进批 |

不饿死那条的算术：`age=10`，等 35 秒 = 3 个周期，`rank = 3 - 3 = 0`，和新来的优先级 0 相同，再比到达序号，老的在前。

```python
def test_old_low_priority_eventually_runs():
    b, c = make(mb=1)
    b.submit("old-low", 10, 1, priority=3)
    c.t = 35.0                                     # 等了 3 个周期：rank 3 → 0
    b.submit("fresh-high", 10, 1, priority=0)      # rank 也是 0，但到达序号更大
    b.step()
    assert b.done[0].id == "old-low"
```

**坑：** 「完成即释放」那条要让预算紧到下一个请求放不下，否则当步就进批了，测试看不出释放的时机；断言 `stats()` 整个字典（排队 1、在跑 0、完成 1、占用 0），比只看 `used` 更不容易漏。

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么假模型返回 `len(r.out)`？每个请求的 token 序列确定，测试能直接比对，不依赖随机数
- 怎么测并发？这个调度器是单线程驱动的，一次 `step` 一个线程；真服务里把 `submit` 放在另一个线程，要用一把锁护住 `queue`、`running` 和 `used`，否则 `step` 扫队列时 `submit` 在改它

</details>

**知识点：** 注入依赖（Dependency Injection）、可控时钟（Fake Clock）、确定性测试（Deterministic Tests）
