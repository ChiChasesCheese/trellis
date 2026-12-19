---
id: problems-backend-drills-fail-to-pass-sets
node: problems.backend-drills.fail-to-pass
type: qa
step: 1
---
## Q
给你一个补丁修复前后、每个测试各跑 N 次的结果，算出 fail-to-pass 集合（修复前失败、修复后通过）和 pass-to-pass 集合（前后都通过），识别抖动的测试，并拒绝破坏了原本通过的测试的补丁。怎么写，为什么不能只跑一次？

## A
**先把每个测试的 N 次结果压成三态：全过、全败、抖动。抖动的测试两边都排除；再按（修复前，修复后）两个状态分类。**

```python
def verdict(runs):                               # 同一个测试跑 N 次的结果：[True, False, ...]
    if all(runs): return "pass"
    if not any(runs): return "fail"
    return "flaky"                               # 有过两种结果：不能当事实

def classify(before, after):                     # {测试名: [N 次结果]}，修复前后各一份
    f2p, p2p, broken, flaky = set(), set(), set(), set()
    for name in before.keys() | after.keys():
        b = verdict(before.get(name, [False]))   # 修复前没有这个测试：当作失败
        a = verdict(after.get(name, [False]))    # 修复后不见了（崩溃、被删）：也当作失败
        if "flaky" in (a, b): flaky.add(name)    # 抖动的测试两边都排除
        elif (b, a) == ("fail", "pass"): f2p.add(name)
        elif (b, a) == ("pass", "pass"): p2p.add(name)
        elif (b, a) == ("pass", "fail"): broken.add(name)
    return {"f2p": f2p, "p2p": p2p, "broken": broken, "flaky": flaky,
            "accept": bool(f2p) and not broken}  # 至少修好一个，且没弄坏任何一个
```

| 修复前 | 修复后 | 归类 |
|---|---|---|
| 全败 | 全过 | fail-to-pass，这个补丁修好的 |
| 全过 | 全过 | pass-to-pass，必须保持 |
| 全过 | 全败或消失 | broken，补丁被拒绝 |
| 任一次抖动 | 任意 | flaky，排除 |

**为什么不能只跑一次：** 一个每次 50% 通过的测试，N 次结果全相同、被误认成稳定的概率是 `2 × 0.5^N`：

| N | 误认成稳定 |
|---|---|
| 1 | 100% |
| 3 | 25% |
| 5 | 6.25% |
| 10 | 0.2% |

一次运行时，这样的测试有 `0.5 × 0.5 = 25%` 的机会表现成修复前败、修复后过，被当成 fail-to-pass，评测里就混进一个并不检验补丁的测试。

六个测试：基本三个集合；补丁弄坏 pass-to-pass 被拒绝；`[T, F, T]` 的测试即便修复后三次全过也排除；一次运行把抖动测试混进 fail-to-pass，三次运行排除；修复后消失的测试算 broken；没有任何 fail-to-pass 的补丁也被拒绝（它什么都没修）。

**坑：** 把一次运行当成事实；以及忘了修复后"消失"的测试（崩溃、被补丁删掉）也是一种破坏。

<details class="pt" markdown="1"><summary>追问</summary>

- N 取多少？看抖动率和能承受的误判：3 次可以抓出大部分严重抖动，要把误判压到 1% 以下，50% 抖动的测试要 8 次（`2 × 0.5^8 ≈ 0.8%`）；成本是 N 倍的运行时间
- 只抖动一次的测试怎么办？抖动率很低的测试 N 次也可能全过；对它们靠历史记录：同一个测试在别处出现过抖动，就一直排除

</details>

**知识点：** 测试抖动（Flaky Tests）、集合运算（Set Operations）、统计置信（Sampling Error）
