---
id: lct-learn-greedy-5-4
node: greedy.5.4
type: qa
step: 1
---
## Q
**贪心算法 › 思维题 › 逆向思维**｜学习卡

套路是什么？

## A
**场景。**
- 问题：计算器只有「乘 `2`」和「减 `1`」两个键，要从 `3` 走到 `10`，正着走每一步都有两种选法，路径一长就爆炸。
- 做法：从 `10` 倒着走：偶数就 ÷2，奇数只能 +1，每步只有一种较优选择，走到不大于起点后，差多少就补多少步 `-1`。
- LC 991：坏了的计算器，就是这个问题。
- LC 780：到达终点，较大的坐标一定是加了较小的得到的，倒着取模往回走。
- LC 936：戳印序列，最后盖的那一章在目标里必定完整可见，擦掉它再找下一个，擦除顺序反转就是盖章顺序。

**一句话。** 正着做每步有多种选择、状态会爆炸时，从终点倒着做：倒推时操作往往只有一种走法（逆向思维，reverse thinking）。

**一眼认出。**
- 给出起点和终点，正向每步有多种选择
- 操作可逆（乘与除、加与减）
- 终点附近的最后一步反而是确定的（最后盖的章一定完整可见）
- 数据太大，不能真的构造出来

**例子。** LC 991：用「×2」和「−1」把 `3` 变成 `10`。倒着看，目标 `10` 的上一步只能是「÷2」或「+1」。

- `10` 是偶数，÷2 得 `5`（1 步）。
- `5` 是奇数，不能整除，只能 +1 得 `6`（2 步）。
- `6` 是偶数，÷2 得 `3`（3 步），到达起点，答案 `3`。
- 起点比目标大时（`5 → 8`）：`8` ÷2 得 `4`（1 步），再不能降，剩下 `5 − 4 = 1` 步 −1，共 `2`。

```python
def broken_calc(start, target):    # LC 991
    ans = 0
    while target > start:
        if target % 2:             # 奇数：×2 不可能得到，上一步是 −1
            target += 1
        else:                      # 偶数：÷2 比 +1 更接近起点
            target //= 2
        ans += 1
    return ans + start - target    # target 已不大于 start：补 −1

def reaching_points(sx, sy, tx, ty):   # LC 780
    # tx == ty 时上一步会出现 0，不合法，停
    while tx > sx and ty > sy and tx != ty:
        if tx > ty:                # 较大的坐标只能来自加了较小的
            tx %= ty               # 连减 ty 压成一次取模
        else:
            ty %= tx
    if tx == sx and ty == sy:
        return True
    if tx == sx:                   # x 到位，y 只能靠连续加 x
        return ty > sy and (ty - sy) % tx == 0
    if ty == sy:
        return tx > sx and (tx - sx) % ty == 0
    return False

def moves_to_stamp(stamp, target):     # LC 936
    m, n = len(stamp), len(target)
    t, ans = list(target), []
    def can(i):                    # 窗口 i 能擦成 ? 吗
        hit = False
        for k in range(m):
            if t[i + k] == "?":
                continue           # 已擦掉：当通配符
            if t[i + k] != stamp[k]:
                return False
            hit = True
        return hit                 # 至少擦掉一个真字符
    changed = True
    while changed:
        changed = False
        for i in range(n - m + 1):
            if can(i):
                t[i:i + m] = "?" * m
                ans.append(i)
                changed = True
    # 擦除顺序反转 = 盖章顺序；没擦净就做不到
    return ans[::-1] if set(t) == {"?"} else []

def reordered_power_of_2(n):       # LC 869
    key = sorted(str(n))           # 数位排序后当指纹
    return any(sorted(str(1 << i)) == key for i in range(30))   # 2^29 < 10^9 < 2^30
```

**要点。**
- **为什么倒推：** 正推 `3 → 10` 每步两种选择，倒推每步只有一种较优选择，贪心才成立；LC 991 偶数时 ÷2 一定不亏：偶数 `t` 若先 +1，得到的奇数还得再 +1 才能 ÷2，共 3 步到 `t/2 + 1`，先 ÷2 再 +1 只要 2 步。
- **倒着得到唯一路径：** LC 780 里较大的坐标一定是加了较小的得到的；LC 936 里最后盖的那一章在 `target` 中必定完整可见，擦掉它再找下一个，擦除顺序反转就是盖章顺序。
- **正推会爆炸时先记长度：** LC 3614 的字符串复制会指数增长，先正向只记每步之后的长度，再从最后一步往回映射位置 `k`（`#` 取模、`%` 镜像、`*` 不变），从不真的拼字符串。
- **LC 869 是同一种换位思考：** 不去枚举 `n` 的所有排列，而是枚举只有 30 个的 2 的幂，比较数位的指纹（排序后的数位，或数位计数）。

**易错点。**
- **LC 991 起点大于目标：** 循环退出时 `target` 可能小于 `start`，要补 `start - target` 步减一，漏了 `(5, 8)` 得 `1` 而不是 `2`。
- **LC 780 取模越过起点：** `tx %= ty` 可能一步掉到 `sx` 以下，所以循环条件用 `>`，退出后用 `(tx - sx) % ty == 0` 判断能否恰好落在起点上。
- **LC 936 窗口全是 `?`：** 不能再擦一次，必须至少有一个真字符，否则会死循环；最后还要检查 `target` 全部擦干净，否则返回 `[]`。

**对应题目。** LC 780 到达终点、LC 936 戳印序列、LC 3614 用特殊操作处理字符串 II、LC 991 坏了的计算器、LC 869 重新排序得到 2 的幂
