---
id: lct-learn-bits-9
node: bits.9
type: qa
step: 1
---
## Q
**位运算 › 其他**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在对账：一批交易，每笔应当在两个系统各记一条，同一个编号出现两次，现在恰好有一笔只记了一次。编号有几千万个，不想开哈希表。
- 做法：把所有编号异或在一起：相同的两个互相抵消，剩下的就是落单的那个。
- LC 136：就是这个对账
- LC 260：有两个编号落单，先异或得到两者不同的位，按这一位把编号分成两组，每组各异或一遍
- LC 137：其余编号都出现三次，改成每一位统计 1 的个数对 3 取余

**一句话。** 异或的两条性质 `a ^ a = 0`、`0 ^ x = x`：
- 成对的数抵消，剩下的就是答案
- 两个落单数用异或值的一个 `1` 位把数组分两组

**一眼认出。**
- 「除某个元素外，其余都出现两次」「只出现一次」
- 要求线性时间、`O(1)` 额外空间
- 出现三次则按位统计
- 「不用 `+`、`-` 做加法」要用位运算模拟
- 「范围内所有数按位与」只看公共前缀。看着像但不同：「缺失的数」也能用异或，但求和或排序同样可行

下图：LC 260，按 `a ^ b` 的一个 1 位把数组分两组，两个落单数各在一组。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 150">
<text x="170" y="18" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">nums = 1 2 1 3 2 5；a ^ b = 3 ^ 5 = 110，取最低位 010</text>
<rect x="20" y="34" width="140" height="70" rx="3" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="90" y="52" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">这一位为 1</text>
<text x="90" y="74" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">2  3  2</text>
<text x="90" y="94" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">异或 = 3</text>
<rect x="180" y="34" width="140" height="70" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="250" y="52" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--dim,#6b7280)">这一位为 0</text>
<text x="250" y="74" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">1  1  5</text>
<text x="250" y="94" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">异或 = 5</text>
<text x="170" y="128" text-anchor="middle" font-size="11" font-family="sans-serif" fill="currentColor">a ^ a = 0：成对的数抵消，组内只剩落单的那个</text>
</svg>

```python
def single_number(nums):             # LC 136：成对抵消
    ans = 0
    for x in nums:
        ans ^= x                     # a ^ a = 0，a ^ 0 = a
    return ans

def single_number_iii(nums):         # LC 260：两个落单数 a、b
    both = single_number(nums)       # a ^ b，非零
    low = both & -both               # -both 取反加一，& 后只剩最低位的 1；a、b 在这一位不同
    a = 0
    for x in nums:
        if x & low:                  # 只异或这一位为 1 的一组
            a ^= x
    return [a, both ^ a]
```

**要点。**
- 为什么对？：成对的数异或为 `0`，落单的数留下；两个落单数异或非零，在 `low` 这一位上一个是 `1` 一个是 `0`，被分进不同组，各组内成对的数仍抵消。
- LC 137 怎么改？：每一位上 `1` 的个数对 `3` 取余，余数拼回答案；Python 里第 `31` 位为 `1` 要还原成负数。
- LC 371 怎么改？：反复 `a, b = a ^ b, (a & b) << 1`（无进位和、进位）直到进位为 `0`，用 `32` 位掩码模拟补码。
- LC 201 怎么改？：结果是 `left`、`right` 的二进制公共前缀：同时右移到相等，再左移回去。

**易错点。**
- LC 260 随手按 `x & 1` 分组：`[1,2,1,3,2,5]` 的 `a ^ b = 110`，第 `0` 位相同，分不开，得 `[6,0]`，应为 `[3,5]`。
- LC 137 忘了处理符号：`[-4,1,1,1]` 返回 `4294967292`，应为 `-4`。
- LC 371 不加掩码：`a = -1`、`b = 1` 时进位永不消失，死循环。

**它在哪儿。**
- **RAID 5 的奇偶校验：** 校验块是同一条带里所有数据块逐位异或的结果；某块盘坏了，把剩下的数据块和校验块再异或一遍就还原出丢失的块。与本卡同一性质：`a ^ a = 0`，成对的抵消，只剩缺的那个。

**对应题目。** LC 136 只出现一次的数字、LC 137 只出现一次的数字 II、LC 201 数字范围按位与、LC 260 只出现一次的数字 III、LC 371 两整数之和、LC 645 错误的集合、LC 751 IP 到 CIDR
