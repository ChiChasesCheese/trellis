---
slug: optimal-account-balancing
---
## Q
**LC 465 最优账单平衡**｜Hard

`transactions[i] = [from, to, amount]` 表示 `from` 给 `to` 转了 `amount`。求让所有人账目归零所需的最少转账笔数（`<= 12` 人，`<= 8` 笔交易）。

## A
**一句话。** 子集状压 DP：先算每人净余额并丢掉 `0`；`s[S]` 是集合 `S` 的余额和，`f[S]` 是 `S` 里最多能拆出几个零和组，枚举子集 `sub`，转账数是 `n - 组数`。

```python
def min_transfers(transactions):
    bal = defaultdict(int)
    for x, y, m in transactions:
        bal[x] -= m
        bal[y] += m
    a = [v for v in bal.values() if v]   # 只留没结清的人
    n = len(a)
    s = [0] * (1 << n)               # s[S]：集合 S 的余额和
    for S in range(1, 1 << n):
        s[S] = s[S & (S - 1)] + a[(S & -S).bit_length() - 1]
    f = [0] * (1 << n)               # f[S]：S 里最多几个零和组
    for S in range(1, 1 << n):
        sub = S
        while sub:                   # 枚举 S 的非空子集
            if s[sub] == 0:
                f[S] = max(f[S], f[S ^ sub] + 1)
            sub = (sub - 1) & S
    return n - f[-1]
```

**复杂度。** 时间 `O(3^m)`（`m` 为余额非零的人数），空间 `O(2^m)`。

**易错点。**
- 不判 `s[sub] == 0`：任何子集都算一组，答案恒为 `0`，`[[0,1,10]]` 得 `0`，应为 `1`。
- 返回 `f[-1]`（组数）而不是 `n - f[-1]`：`[[0,1,10],[1,2,5],[2,3,5]]` 得 `1`，应为 `2`。
- 子集枚举漏了 `sub = (sub - 1) & S`：`sub` 不变，`while` 死循环。
- 不先算净余额、直接数交易笔数：示例 2 有 `4` 笔交易，答案只要 `1` 笔。

**追问。**
- 为什么贪心不行？：最优解是把余额拆成尽可能多的零和小组，贪心每步只结清一个人。
- 还有别的写法吗？：DFS 回溯：取第一个未结清的人，把他的账全转给每个符号相反的人，同层相同余额只试一次，返回时还原；不开 `2^m` 的表。

**同模式。** LC 698 划分为 k 个相等的子集、LC 1307 口算难题、LC 847 访问所有节点的最短路径
