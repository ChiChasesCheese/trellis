---
id: lct-learn-data-structures-3-4
node: data-structures.3.4
type: qa
step: 1
---
## Q
**常用数据结构 › 栈 › 合法括号字符串（RBS）**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写代码编辑器，光标停在 `)` 上，要高亮跟它配对的 `(`。
- 做法：从行首往右扫，遇到 `(` 就把它的位置压进栈，遇到 `)` 就弹出栈顶，扫到光标处弹出的那个就是要找的；只有一种括号、只要数量时，栈里全是 `(`，一个计数器就够。
- LC 20：有三种括号，弹出时要比种类
- LC 921：只问最少补几个，用计数器
- LC 1249：要删掉哪几个，栈里存下标

**一句话。** 括号串合法当且仅当每个前缀里 `(` 不少于 `)` 且最后相等：
- 只要数量：用一个计数器
- 要知道谁和谁配对、在哪里：用栈（多种括号栈存字符，要位置栈存下标）

**一眼认出。**
- 只含括号的串，问「合法吗」「最少补几个」「删掉哪些」
- `()[]{}` 多种括号交错时要知道谁跟谁配（栈存字符），只有一种括号且只问数量时一个计数器就够
- 带 `*` 这类通配时，数量不再是一个数而是一个区间

下图：按题目要的信息选工具。

<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 190">
<polygon points="78.0,22.0 87.0,9.5 253.0,9.5 262.0,22.0 253.0,34.5 87.0,34.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="170" y="26.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">只要数量？（合法吗、补几个）</text>
<rect x="18.1" y="90.0" width="103.8" height="70" rx="3" style="fill:var(--chip,rgba(59,111,212,0.12));stroke:var(--accent,#3b6fd4)" stroke-width="1.2"/>
<text x="70" y="106.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">计数器 bal</text>
<text x="70" y="121.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">( 加一，) 减一</text>
<text x="70" y="136.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">前缀 bal ≥ 0</text>
<text x="70" y="151.5" text-anchor="middle" font-size="12" font-family="sans-serif" style="fill:var(--accent,#3b6fd4)">结尾 bal = 0</text>
<polygon points="189.0,80.0 198.0,67.5 292.0,67.5 301.0,80.0 292.0,92.5 198.0,92.5" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="245" y="84.0" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">要知道配对位置？</text>
<rect x="139.0" y="140.0" width="101.9" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="190" y="156.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">栈存字符</text>
<text x="190" y="171.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">) 来了弹栈比对</text>
<rect x="246.6" y="140.0" width="96.9" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>
<text x="295" y="156.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">栈存下标</text>
<text x="295" y="171.5" text-anchor="middle" font-size="12" font-family="sans-serif" fill="currentColor">栈底放哨兵 -1</text>
<path d="M 78.0 22.0 L 70.0 22.0 L 70.0 90.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="70.0,90.0 67.0,83.7 73.0,83.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="58" y="45" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">是</text>
<path d="M 262.0 22.0 L 310.0 22.0 L 310.0 50.0 L 245.0 50.0 L 245.0 67.5" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="245.0,67.5 242.0,61.2 248.0,61.2" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="322" y="40" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">否</text>
<path d="M 245.0 92.5 L 245.0 112.0 L 190.0 112.0 L 190.0 140.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="190.0,140.0 187.0,133.7 193.0,133.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="170" y="108" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">否：多种括号</text>
<path d="M 245.0 92.5 L 245.0 112.0 L 295.0 112.0 L 295.0 140.0" fill="none" stroke-width="1.2" stroke="currentColor"/>
<polygon points="295.0,140.0 292.0,133.7 298.0,133.7" fill="currentColor" stroke="currentColor" stroke-width="0.5"/>
<text x="305" y="108" text-anchor="middle" font-size="11" font-family="sans-serif" style="fill:var(--dim,#6b7280)">是：长度</text>
</svg>

```python
def is_valid(s):                     # LC 20：三种括号
    pair = {')': '(', ']': '[', '}': '{'}
    st = []
    for ch in s:
        if ch not in pair:
            st.append(ch)            # 左括号入栈
        elif not st or st.pop() != pair[ch]:   # 先判空，再比配对
            return False
    return not st                    # 还有未配对的左括号：非法

def min_add(s):                      # LC 921：只要数量，用计数器
    add = bal = 0                    # add：缺的 (，bal：待配对的 (
    for ch in s:
        if ch == '(':
            bal += 1
        elif bal:
            bal -= 1                 # 配对
        else:
            add += 1                 # 多余的 )：前面补一个 (
    return add + bal                 # 剩下的 ( 各补一个 )
```

**要点。**
- 为什么对？：每个 `)` 与左边最近的未配对 `(` 配对，`bal >= 0` 保证它存在，配对不交叉，所以配对关系唯一确定；只有一种括号时栈里全是 `(`，一个整数 `bal` 就够。
- LC 1249 怎么改？：栈存下标，标记多余的 `)` 和扫完剩下的 `(`，最后统一删。
- LC 1614、LC 1963 怎么改？：同一个 `bal`。1614 在每个 `(` 之后取 `bal` 的最大值就是深度；1963 配不上的 `)` 记 `add`，一次交换修两个，答案 `(add + 1) // 2`。
- LC 678 怎么改？：`*` 让未配对数变成区间 `[lo, hi]`，`lo` 按 `*` 当 `)`、`hi` 按 `*` 当 `(` 更新，`hi < 0` 失败，`lo` 截回 `0`，最后 `lo == 0`。

**易错点。**
- LC 20 先弹栈再判空：`"]"` 栈空时 `pop` 抛错；`"([)]"` 应得 `False`，`"("` 应得 `False`（要检查栈空）。
- LC 921：`")("` 应得 `2`，多余的 `)` 与剩下的 `(` 都要补。
- LC 678 不把 `lo` 截回 `0`：`"(*)("` 应得 `False`，不截断会误判为 `True`。

**它在哪儿。**
- **CPython 词法分析器（`Parser/lexer/lexer.c`，3.13 及更早在 `Parser/tokenizer.c`）：** 括号内的换行不算语句结束，所以它记着当前开着哪些括号；遇到 `)` 而最近一个开着的是 `[` 时报 `closing parenthesis ')' does not match opening parenthesis '['`（开括号在另一行时还会加 `on line N`）。能指出「哪种括号不配」，说明存的是字符而不是一个计数。
- **XML 解析器（如 Expat）：** XML 1.0 规定结束标签必须与最近一个未关闭的开始标签同名（Element Type Match），所以解析器维护一个开标签栈，`</b>` 来了就和栈顶比；这就是多种括号的「栈存字符」，标签名相当于括号种类。
- **正则表达式的局限：** 括号可以嵌套任意深，要记住「已经开了几层」，有限状态机（传统正则）记不住无界的层数，所以匹配不了任意深的括号；需要栈（下推自动机）或 PCRE 的递归 `(?R)` 扩展。这是「一个整数或一个栈」的理论原因。

**对应题目。** LC 20 有效的括号、LC 921 使括号有效的最少添加、LC 678 有效的括号字符串、LC 1249 移除无效的括号、LC 1963 使字符串平衡的最小交换次数、LC 1614 括号的最大嵌套深度、LC 856 括号的分数、LC 1190 反转每对括号间的子串
