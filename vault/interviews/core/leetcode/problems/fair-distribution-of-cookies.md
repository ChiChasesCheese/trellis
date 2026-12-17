---
slug: fair-distribution-of-cookies
---
## Q
**LC 2305 公平分发饼干**｜Medium

整数数组 `cookies`，`cookies[i]` 是第 `i` 袋饼干的数量，要分给 `k` 个孩子，每袋只能整袋给一个孩子。一次分配的"不公平程度"是所有孩子各自饼干总数中的最大值。求最小的不公平程度。

## A
**一句话。** 回溯，枚举这袋给谁：`dfs(i)` 从第 `i` 袋起往下分，维护各孩子总数；用当前最优值剪枝，并让"空孩子"只试第一个（它们互相对称）。

```mermaid
flowchart TD
    A["第 i 袋饼干"] --> B["试给每个孩子"]
    B --> C{"总数 >= 当前最优？"}
    C -->|是| D["剪枝"]
    C -->|否| E["放入 递归 撤回"]
    E --> F["空孩子只试一个"]
```

```python
def distribute_cookies(cookies, k):
    load = [0] * k                     # load[j]：孩子 j 现在分到的饼干数
    best = inf
    def dfs(i):                        # 第 i 袋饼干起往下分
        nonlocal best
        if i == len(cookies):          # 【核心】收答案
            best = min(best, max(load))
            return
        for j in range(k):
            if load[j] + cookies[i] >= best:
                continue               # 【剪枝】给他之后已不可能更优
            load[j] += cookies[i]      # 【核心】选：这袋给孩子 j
            dfs(i + 1)                 # 【核心】往下走：分下一袋
            load[j] -= cookies[i]      # 【核心】撤销
            if load[j] == 0:           # 【剪枝】空孩子彼此对称，只试第一个
                break

    dfs(0)
    return best
```

**复杂度。** 时间最坏 `O(k^n)`，剪枝后大大减少；空间 `O(n + k)`。

**易错点。**
- 没有对称剪枝：`k` 个空孩子会重复搜索同样的情形，`[9,7,6,6,5,4,3,3]`、`k = 4` 时 `dfs` 调用 `2029` 次，加了只要 `489` 次。
- 不用 `best` 剪枝、只在叶子取 `max(load)`：同一组输入调用 `3772` 次。
- 回溯不撤销 `load[j]`：`[3,1,2]`、`k = 2` 得 `6`，应为 `3`。

**追问。**
- 想要多项式解法？：这是 NP-hard 的装箱类问题，实际用二分答案加回溯，或状压 DP `O(3^n)`。

**同模式。** LC 416 分割等和子集、LC 473 火柴拼正方形、LC 698 划分为k个相等的子集、LC 1723 完成所有工作的最短时间
