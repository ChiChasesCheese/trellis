---
slug: shopping-offers
---
## Q
**LC 638 大礼包**｜Medium

`n` 种物品，单价 `price[i]`，需求 `needs[i]`。大礼包 `special[k]` 前 `n` 项是各物品数量，最后一项是礼包价，可重复买，但不能买超过需求。求恰好满足需求的最低花费。

## A
**一句话。** 搜索：状态是剩余需求 `needs`，一步是选一个不超需求的礼包，剪枝是买超就不选；改 `needs`、递归、还原，每个状态的底价是剩下的全部单买。

```python
def shopping_offers(price, special, needs):
    n = len(price)
    def dfs(k):                  # 只用 special[k:]，礼包可重复用
        cost = sum(p * x for p, x in zip(price, needs))  # 单买
        for j in range(k, len(special)):
            s = special[j]
            if all(s[t] <= needs[t] for t in range(n)):  # 不买超
                for t in range(n):
                    needs[t] -= s[t]             # 改状态
                cost = min(cost, s[n] + dfs(j))  # s[n] 是礼包价；传 j：可重复用
                for t in range(n):
                    needs[t] += s[t]             # 还原
        return cost
    return dfs(0)
```

**复杂度。** 时间最坏为各礼包使用次数的组合数，`needs ≤ 6`、`n ≤ 6` 下可行；空间 `O(n)` 加递归深度。

**易错点。**
- 忘了还原 `needs`：`price = [2,5]`、`special = [[3,0,5],[1,2,10]]`、`needs = [3,2]` 应得 `14`，不还原会得 `15`。
- 递归从 `0` 起而不是 `j`：同一组礼包的不同顺序被反复搜索，指数级变慢；从 `j` 起每个组合只试一次。
- 只比较礼包价和总价、不看是否买超：`[[1,1,0,4],[2,2,1,9]]` 对 `needs = [1,2,1]` 买了第二个就超了，必须先检查 `s[t] <= needs[t]`。

**追问。**
- 还有别的写法吗？：把 `needs` 元组当键做记忆化，同一剩余需求只算一次，状态数 `∏(needs[i]+1)`。

**同模式。** LC 39 组合总和、LC 322 零钱兑换、LC 473 火柴拼正方形
