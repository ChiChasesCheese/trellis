---
id: lct-learn-string-our-string-parse
node: string.our-string-parse
type: qa
step: 1
---
## Q
**字符串 › 字符串切分、扫描与校验**｜学习卡

套路是什么？

## A
**场景。**
- 问题：你在写依赖检查脚本，要比较版本 `1.10.2` 和 `1.9` 谁更新。
- 做法：按 `.` 切成段，两边段数不同就把缺的段补成 `0`，再逐段按数字比较，不用手写下标。
- LC 165：比较版本号，就是这个。
- LC 468：验证 IP 地址，同样先切段，每一段只回答一个小问题。
- LC 14：最长公共前缀，按列纵向扫，最短的串用完就停。
- LC 68：文本左右对齐，先贪心定好每行放哪些词，再做格式化。

**一句话。** 这类题没有算法，只有一次干净的扫描：
- 按列纵向扫（`zip(*strs)`）
- 先切段（`split`）再逐段校验
- 贪心定好每行再格式化
- 边界字符（空串、前导零、末行、单词独占一行）在写代码前先列出来

**一眼认出。**
- 题面没有套路名，全是规则细节：「公共前缀」「按固定宽度排版」「用点号分成几段」「判断是不是合法地址」
- 输入要先切成段或列再处理
- 一堆边界：空串、前导零、末行、段数不同
- 编码后要能还原

**例子。** LC 68，`words = ["This","is","an","example"]`，`max_width = 16`。

- 贪心装词：`This`(4) + ` is`(3) + ` an`(3) = 10，再加 ` example` 是 18 > 16，这一行是 `This is an`。
- 空格总数 `16 - 8 = 8`，空档 2 个，`divmod(8, 2) = (4, 0)`：每档 4 个空格，余数 0。
- 得 `This    is    an`；`example` 是最后一行，左对齐补右空格。

```python
def longest_common_prefix(strs):     # LC 14
    size = 0
    for col in zip(*strs):           # 在最短串处自动停
        if len(set(col)) != 1:       # 这一列不全相同
            break
        size += 1
    return strs[0][:size]

def full_justify(words, max_width):  # LC 68
    lines = []
    i, n = 0, len(words)
    while i < n:
        j, used = i + 1, len(words[i])
        while (j < n and
               used + 1 + len(words[j]) <= max_width):
            used += 1 + len(words[j])     # 能放就放
            j += 1
        line = words[i:j]
        if j == n or len(line) == 1:      # 末行或单词行：左对齐
            lines.append(" ".join(line).ljust(max_width))
        else:
            gaps = len(line) - 1
            spaces = max_width - sum(map(len, line))
            q, r = divmod(spaces, gaps)   # 前 r 个缝多一个
            row = ""
            for k, w in enumerate(line[:-1]):
                row += w + " " * (q + (k < r))
            lines.append(row + line[-1])
        i = j
    return lines

def compare_version(version1, version2):   # LC 165
    v1, v2 = version1.split("."), version2.split(".")
    for a, b in zip_longest(v1, v2, fillvalue="0"):
        x, y = int(a), int(b)       # int 去掉前导零
        if x != y:
            return -1 if x < y else 1
    return 0

def valid_ip_address(queryIP):     # LC 468
    def v4(part):
        return (part.isascii() and part.isdigit()  # 仅 ASCII
                and len(part) <= 3
                and (part == "0" or part[0] != "0")  # 无前导零
                and int(part) <= 255)
    def v6(part):
        return (1 <= len(part) <= 4
                and all(ch in hexdigits for ch in part))
    if queryIP.count(".") == 3:
        if all(map(v4, queryIP.split("."))):
            return "IPv4"
    elif queryIP.count(":") == 7:
        if all(map(v6, queryIP.split(":"))):
            return "IPv6"
    return "Neither"
```

**要点。**
- **纵向扫描：** `zip(*strs)` 把每个串同一位置的字符配成一列，最短的串用完自动结束，不用自己管下标越界。
- **先切段再校验：** 版本号、IP 都是“分隔符 + 若干段”，`split` 之后每段只回答一个小问题，整串的规则变成 `all(...)`。
- **贪心装行：** 每行尽量多放词，放不下才换行；格式化只在这一行定下来之后做，两步不混写。
- **补齐用 `zip_longest`：** 两边段数不同时缺的段当 `"0"`，`1.0` 与 `1.0.0` 才相等。

**易错点。**
- **只比前两个串：** `["flower","flow","flight"]` 只比前两个得 `"flow"`，应为 `"fl"`。
- **末行和单词行也拉伸：** `["shall","be"]` 的最后一行会变成 `shall         be`；单词独占一行时 `divmod(空格, 0)` 直接 `ZeroDivisionError`，必须先走左对齐分支。
- **余数给错边：** 余数的空格从左往右各多一个，`example  of text` 对，`example of  text` 错。
- **前导零与非 ASCII 数字：** IPv4 的 `"01"` 非法；`str.isdigit` 对全角数字也为真，要加 `isascii`。

**它在哪儿。**
- **Python `os.path.commonprefix`：** 对一组字符串求最长公共前缀，逐字符比较，不理会路径分隔符，所以可能返回半截目录名（如 `/usr/l`）；要按路径段比较得用 `os.path.commonpath`。与 LC 14 同一个问题，也说明「按字符」和「按段」是两种切法。

**对应题目。** LC 14 最长公共前缀、LC 68 文本左右对齐、LC 165 比较版本号、LC 468 验证 IP 地址、LC 58 最后一个单词的长度、LC 271 字符串的编码与解码
