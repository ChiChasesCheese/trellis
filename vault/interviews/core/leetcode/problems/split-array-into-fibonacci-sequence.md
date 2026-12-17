---
slug: split-array-into-fibonacci-sequence
---
## Q
**LC 842 将数组拆分成斐波那契序列**｜Medium

数字字符串 `num`，拆成至少 3 个非负整数，每个不含前导零（`0` 本身可以）、都不超过 `2^31 - 1`，且 `f[i] + f[i+1] = f[i+2]`。返回任意一种拆法，没有返回 `[]`。

## A
**一句话。** 回溯枚举每一段的长度；前两段确定后后面的值被唯一确定，不符就剪枝，超过和就停止加长。

```python
def split_into_fibonacci(num):
    n, path = len(num), []
    def dfs(i):                  # 还要切 num[i:]；找到一种就返回 True
        if i == n:               # 【核心】收答案：用完且至少 3 个数
            return len(path) >= 3
        for j in range(i + 1, n + 1):
            if num[i] == "0" and j > i + 1:
                break            # 【剪枝】前导零：只能单独一个 0
            x = int(num[i:j])
            if x >= 2 ** 31:
                break            # 【剪枝】超出范围，更长也不行
            if len(path) >= 2:
                s = path[-1] + path[-2]
                if x > s:
                    break        # 【剪枝】再加长只会更大
                if x < s:
                    continue     # 【剪枝】还不够，加长
            path.append(x)       # 【核心】选
            if dfs(j):           # 【核心】往下走：成功就一路返回，不撤销
                return True
            path.pop()           # 【核心】撤销
        return False
    return path if dfs(0) else []
```

**复杂度。** 时间 `O(n²)`（前两段枚举后后续唯一），空间 `O(n)`。

**易错点。**
- 前导零判断漏掉：`"0123"` 把 `"01"` 当成 `1`，得 `[1,2,3]`，应为 `[]`；`"0"` 本身才合法。
- 不限制 `2^31 - 1`：数字过长时 `int` 很大，既慢又不合法。
- 超过和之后仍继续加长：只会更大，应 `break`。

**追问。**
- 为什么复杂度近似平方？：前两段长度确定，后面每段长度由和唯一决定，不再分叉。

**同模式。** LC 306 累加数、LC 93 复原 IP 地址、LC 131 分割回文串
