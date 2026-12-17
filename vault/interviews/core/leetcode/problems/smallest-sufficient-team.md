---
slug: smallest-sufficient-team
---
## Q
**LC 1125 最小的必要团队**｜Hard

`req_skills` 是项目需要的技能（至多 16 种），`people[i]` 是第 `i` 个人会的技能列表。选出人数最少的团队使所有技能都被覆盖，返回人员下标（任一方案即可）。

## A
**一句话。** 把要覆盖的技能集合压成位掩码，`dfs(i, mask)` 是前 `i` 个人里覆盖 `mask` 的最小团队：第 `i` 个人不选，或选他负责 `mask` 里他会的那部分、其余交给前 `i - 1` 个人。

**图解。** 每加入一个人，已覆盖的技能从 `mask` 变成 `mask | 他的技能`；`dfs` 反过来，要覆盖 `mask` 时让他负责一部分，退到 `mask & ~他的技能`，只在团队更小时覆盖旧值。

```mermaid
flowchart TB
    s0["{}"] -->|"+ 人0 {java}"| s1["{java}"]
    s0 -->|"+ 人1 {node}"| s2["{node}"]
    s1 -->|"+ 人1 {node}"| s3["{java, node}"]
    classDef hot fill:#dbe7fb,stroke:#3b6fd4,color:#1a1a1a
    class s3 hot
```

**预处理（三种写法共用）。**

```python
def prepare(req_skills, people):
    idx = {s: i for i, s in enumerate(req_skills)}
    return [sum(1 << idx[s] for s in set(skills))
            for skills in people]         # 每个人会的技能掩码

def size(team):                  # 团队人数；None（凑不齐）算无穷大
    return inf if team is None else len(team)
```

**① 记忆化搜索。**

```python
def smallest_sufficient_team(req_skills, people):
    me = prepare(req_skills, people)
    full = (1 << len(req_skills)) - 1
    @cache
    def dfs(i, mask):            # 前 i 个人里覆盖 mask 的最小团队（元组），凑不齐是 None
        if mask == 0:
            return ()            # 不用覆盖任何技能：空团队
        if i == 0:
            return None          # 没人可选，但还有技能没覆盖
        res = dfs(i - 1, mask)   # 不选第 i 个人
        if me[i - 1] & mask:     # 选他：他负责 mask 里他会的那部分
            rest = dfs(i - 1, mask & ~me[i - 1])
            if size(rest) + 1 < size(res):
                res = rest + (i - 1,)
        return res
    return list(dfs(len(people), full))
```

**② 递推。** `dfs(i, mask)` 换成 `f[i][mask]`，出口：`mask = 0` 是空团队，第 0 行其余都是 `None`。

```python
def smallest_sufficient_team(req_skills, people):
    me = prepare(req_skills, people)
    full = (1 << len(req_skills)) - 1
    f = [[()] + [None] * full for _ in range(len(people) + 1)]  # 出口 dfs(i, 0) = ()
    for i, x in enumerate(me, 1):
        for mask in range(1, full + 1):
            f[i][mask] = f[i - 1][mask]               # 不选这个人
            if x & mask:
                rest = f[i - 1][mask & ~x]            # 选他，只读上一行
                if size(rest) + 1 < size(f[i][mask]):
                    f[i][mask] = rest + (i - 1,)
    return list(f[-1][full])
```

**③ 空间优化。** 压成一行：本行只改含 `x` 的技能的格子，读的 `f[mask & ~x]` 不含 `x` 的技能，不会读到本行改过的值，所以方向无所谓。

```python
def smallest_sufficient_team(req_skills, people):
    full = (1 << len(req_skills)) - 1
    f = [()] + [None] * full
    for i, x in enumerate(prepare(req_skills, people)):
        for mask in range(1, full + 1):
            if x & mask:
                rest = f[mask & ~x]
                if size(rest) + 1 < size(f[mask]):
                    f[mask] = rest + (i,)
    return list(f[full])
```

**复杂度。** 时间 `O(n · 2^m)`（`m` 为技能数，团队拷贝另计）；空间 ① ② `O(n · 2^m)` 个格子，③ `O(2^m)` 个格子。

**易错点。**
- 去掉已覆盖的技能写成 `mask ^ x`：`x` 里 `mask` 没有的技能会被翻成 `1`，读到别的状态，`["a","b","c","d"]`、`[["d","c"],["b","c","a"]]` 找不到团队，`list(None)` 报 `TypeError`；要用 `mask & ~x`。
- 只记团队大小：要还原方案，必须存人员列表。
- ① 漏了 `@cache`：`6` 个技能、`12` 个人（每人会一个技能）`dfs` 调用 `2059` 次，加了只要 `511` 次。

**追问。**
- 为什么不按技能枚举？：人数最多 60，技能最多 16，对技能做状态压缩更小。
- 想只存大小再回溯？：另开 `pre[mask] = (上一个 mask, 人)`，最后沿链还原。

**同模式。** LC 691 贴纸拼词、LC 1349 参加考试的最大学生数、LC 698 划分为k个相等的子集、LC 847 访问所有节点的最短路径
