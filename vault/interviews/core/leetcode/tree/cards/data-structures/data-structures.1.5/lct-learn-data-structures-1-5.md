---
id: lct-learn-data-structures-1-5
node: data-structures.1.5
type: qa
step: 1
---
## Q
**常用数据结构 › 前缀和 › 进阶**｜学习卡

套路是什么？

## A
**一句话。** 前缀和的“和”可以换成任何可逆的运算：前缀积、前缀计数、前缀 / 后缀各存一份；预处理一遍 `O(n)`，之后“除掉自己”或“任意区间”都是两个预处理值的组合，`O(1)`。

**例子。** LC 238，`nums = [1,2,3,4]`，答案 `ans[i]` = 左边所有数的积 × 右边所有数的积。

- 从左到右把前缀积写进 `ans`：`[1, 1, 2, 6]`（`ans[i]` 是 `i` 左边的积）。
- 从右往左乘上滚动的后缀积 `suf`（初始 1）：`i=3` 乘 1，`suf` 变 4；`i=2` 乘 4，`suf` 变 12；`i=1` 乘 12，`suf` 变 24；`i=0` 乘 24。
- 结果 `[24, 12, 8, 6]`；`ans[2] = 2 × 4 = 8`。

```python
def product_except_self(nums):     # LC 238
    n = len(nums)
    ans = [1] * n
    for i in range(1, n):            # 先写前缀积
        ans[i] = ans[i - 1] * nums[i - 1]
    suf = 1
    for i in range(n - 1, -1, -1):   # 再乘上滚动的后缀积
        ans[i] *= suf
        suf *= nums[i]
    return ans

class ProductOfNumbers:            # LC 1352
    def __init__(self):
        self.pre = [1]         # 最近一个 0 之后的前缀积
    def add(self, num):
        if num == 0:
            self.pre = [1]     # 之前的前缀作废
        else:
            self.pre.append(self.pre[-1] * num)
    def getProduct(self, k):
        if k >= len(self.pre):  # 跨过了最近的 0
            return 0
        return self.pre[-1] // self.pre[-1 - k]

def ways_to_make_fair(nums):   # LC 1664
    n = len(nums)
    pre = [[0, 0] for _ in range(n + 1)]  # 前 i 个里偶、奇下标的和
    for i, x in enumerate(nums):
        pre[i + 1] = pre[i][:]
        pre[i + 1][i % 2] += x
    ans = 0
    for i in range(n):
        # 左边 [0,i) 奇偶不变；右边 (i,n) 的奇偶互换
        even = pre[i][0] + pre[n][1] - pre[i + 1][1]
        odd = pre[i][1] + pre[n][0] - pre[i + 1][0]
        ans += even == odd
    return ans
```

**要点。**
- **“除掉自己”不用除法：** 总积除以 `nums[i]` 遇到 `0` 就崩；左边的积乘右边的积不需要除法，也适合不允许除法的题。
- **一遍滚动代替一张表：** 后缀积不单独开数组，从右往左边走边乘，额外空间 `O(1)`（不计输出）。
- **除法是前缀的逆运算：** 区间积 = 两个前缀积相除，和区间和 = 两个前缀和相减同构；前提是中间不能有 `0`，所以遇到 `0` 要重置。
- **前缀按类别分开存：** LC 1664 偶、奇下标各一份前缀和；删掉 `i` 后右边的奇偶互换，所以右边的偶数位和 = 总的奇数位和 - 前 `i+1` 个的奇数位和。

**易错点。**
- **总积除以自己：** `[0,1,2]` 总积是 0，每个位置都除出 0 或除以零，正确答案是 `[2,0,0]`。
- **前缀积没清零：** LC 1352 里 `add(0)` 后不重置，之后的 `getProduct` 会跨过 0 却返回非零，要在 `k >= len(pre)` 时返回 0。
- **右边奇偶没互换：** LC 1664，`nums = [1,1,1]` 应得 `3`，删掉任何一个剩 `[1,1]`，两边都是 1；右边仍按原奇偶算会得 `2`。

**对应题目。** LC 238 除自身以外数组的乘积、LC 1352 最后 K 个数的乘积、LC 1664 生成平衡数组的方案数、LC 2055 蜡烛之间的盘子
