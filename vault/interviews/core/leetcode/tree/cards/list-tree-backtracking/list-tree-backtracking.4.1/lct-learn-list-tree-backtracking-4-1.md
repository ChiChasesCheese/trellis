---
id: lct-learn-list-tree-backtracking-4-1
node: list-tree-backtracking.4.1
type: qa
step: 1
---
## Q
**链表、二叉树与回溯 › 回溯 › 子集型回溯**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在给应用的 `n` 个功能开关做测试，要把「哪些开关打开」的每种组合各跑一遍，不漏也不重复。
- 做法：一个开关一个开关往下走，每个开关选开或关，走到底就是一种组合；共享一个 `path`，进分支时加、回来时撤销。
- LC 78：列出所有组合
- LC 784：里每个字母「原样或换大小写」二选一
- LC 39：同一个数可以重复选，凑够目标和
- LC 1239：每个字符串选或不选，限制是选出来的字母不能重复

**一句话。** 回溯是搜索树上的 DFS：共享一个 `path`，进分支时加元素，回来时撤销。子集型有两个等价视角：
- 输入视角：对每个元素「选或不选」
- 答案视角：枚举「下一个选哪个」且只往后选，每个子集恰好出现一次

**一眼认出。**
- 要「所有子集」「所有组合」「所有选法」
- `[1,2]` 与 `[2,1]` 算同一种
- `n` 较小（二十以内），指数级也能跑
- 每个元素只有选或不选
- 看着像但不是：顺序有区别、每个位置要从剩下的里挑，是排列型回溯

下图：答案视角的搜索树，nums = [1,2,3]；每个节点都记一次答案，只往后选所以不重复。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 182">
<line x1="157.8" y1="28.8" x2="92.2" y2="65.2" stroke-width="1.2" stroke="currentColor"/>
<line x1="175.2" y1="35.0" x2="184.8" y2="59.0" stroke-width="1.2" stroke="currentColor"/>
<line x1="182.7" y1="27.8" x2="267.3" y2="66.2" stroke-width="1.2" stroke="currentColor"/>
<line x1="72.8" y1="84.0" x2="57.2" y2="110.0" stroke-width="1.2" stroke="currentColor"/>
<line x1="87.2" y1="84.0" x2="102.8" y2="110.0" stroke-width="1.2" stroke="currentColor"/>
<line x1="190.0" y1="86.0" x2="190.0" y2="108.0" stroke-width="1.2" stroke="currentColor"/>
<line x1="50.0" y1="136.0" x2="50.0" y2="148.0" stroke-width="1.2" stroke="currentColor"/>
<circle cx="170" cy="22" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="170" y="26" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">{}</text>
<circle cx="80" cy="72" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="80" y="76" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">1</text>
<circle cx="190" cy="72" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="190" y="76" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">2</text>
<circle cx="280" cy="72" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="280" y="76" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">3</text>
<circle cx="50" cy="122" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="50" y="126" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">12</text>
<circle cx="110" cy="122" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="110" y="126" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">13</text>
<circle cx="190" cy="122" r="14" stroke="currentColor" style="fill:var(--chip,rgba(59,111,212,0.12))" stroke-width="1.2"/>
<text x="190" y="126" text-anchor="middle" font-size="10" font-family="sans-serif" fill="currentColor">23</text>
<circle cx="50" cy="162" r="14" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="50" y="166" text-anchor="middle" font-size="10" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">123</text>
<text x="235" y="120" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">只往后选</text>
<text x="235" y="136" text-anchor="start" font-size="11" font-family="sans-serif" fill="currentColor">每个节点 = 一个子集</text>
<text x="235" y="152" text-anchor="start" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">共 2³ = 8 个</text>
</svg>

```python
def subsets(nums):                   # LC 78：答案视角
    ans, path = [], []
    def dfs(i):                      # 从 nums[i:] 里选下一个
        ans.append(path.copy())      # 【核心】收答案：每个节点都是一个子集
        for j in range(i, len(nums)):
            path.append(nums[j])     # 【核心】选
            dfs(j + 1)               # 【核心】往下走：只往后选，不重复
            path.pop()               # 【核心】撤销
    dfs(0)
    return ans
```

**另一种视角：选或不选。** 同一个 `path`，只是每层只决定 `nums[i]` 要不要。

```python
def subsets(nums):                   # LC 78：输入视角
    ans, path = [], []
    def dfs(i):                      # 决定 nums[i] 选不选
        if i == len(nums):           # 【核心】收答案：叶子是一个子集
            ans.append(path.copy())
            return
        dfs(i + 1)                   # 不选
        path.append(nums[i])         # 【核心】选
        dfs(i + 1)                   # 【核心】往下走
        path.pop()                   # 【核心】撤销
    dfs(0)
    return ans
```

**要点。**
- 统一模板是什么？：`【核心】收答案` → 枚举这一步的候选 → `【剪枝】` 不可能出答案的就跳过或 `break` → `【核心】选`、`往下走`、`撤销`。子集、组合、排列只差枚举范围和剪枝条件。
- 为什么对？：输入视角的搜索树深度 `n`，根到叶子的路径唯一对应一个子集；答案视角把输入视角里「连续若干个不选」折叠成 `for` 循环，下标递增的挑选顺序固定，所以不重不漏；`path` 是共享对象，所以收集要拷贝、离开要恢复。
- LC 39 怎么改？：答案视角，递归传 `j` 而不是 `j + 1`（同一个数可再选），循环从 `i` 起（不出现顺序不同的重复），先排序，`candidates[j] > left` 就 `break`，`left == 0` 时收集。
- LC 784 怎么改？：输入视角，每个字母「原样 / `swapcase`」二选一，数字只有一种，翻转后要翻回来。
- LC 1239 怎么改？：状态是字母掩码，选串前检查 `used & m == 0`，每个节点更新最大长度；自身有重复字母的串要先剔除。

**易错点。**
- 收集时不拷贝：`[1,2]` 应得 `[[],[1],[2],[1,2]]`，`ans.append(path)` 得到四个空列表。
- LC 39 传 `j + 1`：`[2,3,6,7]`、`target = 7` 应得 `[[2,2,3],[7]]`，会得 `[[7]]`；没排序就 `break`：`[3,2]`、`target = 2` 会漏掉 `[2]`。
- LC 1239 不剔除自带重复字母的串：`["aa","bb"]` 应得 `0`。

**它在哪儿。**
- **Python `itertools.combinations`：** 按输入里的位置，每个元素只用一次，输出按位置的字典序，同一个组合不会以不同顺序出现两次。与「只往后选」同理：选定的下标严格递增，顺序就固定了。文档里的 `powerset` 配方就是对每个大小 `r` 各调一遍它再串起来。

**对应题目。** LC 39 组合总和、LC 784 字母大小写全排列、LC 1239 串联字符串的最大长度、LC 78 子集
