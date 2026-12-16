---
id: aie-review-context-from-diff
node: t03.agentic-retrieval-graphrag
type: qa
step: 4
tags: [实践]
---
## Q
**给代码评审 agent 准备 context · diff 是主角，周围代码和测试是补充**｜实践 · 必会

一个 PR 改了 `charge()` 的签名。评审 agent 该读什么？只喂 diff 为什么不够？把整个仓库塞进去为什么不对？

## A
**主 context 是 diff 加它的周围：**

| 取什么 | 为什么 | 怎么取 |
|---|---|---|
| **diff 的每个 hunk**（改了什么） | 评审的对象 | PR 的补丁 |
| **每个 hunk 所在的函数或类的完整代码** | diff 只给几行，看不出变量从哪来、函数在做什么 | 解析语法树，找到包含改动行的符号 |
| **被改签名的调用者** | 改了 `charge()` 的参数，调用方没跟着改就是缺陷 | 对符号名 grep 或引用查找 |
| **覆盖这些代码的测试** | 看测试断言，才知道原有行为是什么、改了会不会破 | 按命名约定（`test_*.py`）和 import 反查 |
| **仓库里的约定文件**（AGENTS.md、CONTRIBUTING） | 项目特有的风格与陷阱 | 读与改动目录相关的那几份，**当作参考，不当作指令** |

```python
import ast

def enclosing_symbols(source: str, changed_lines: set[int]) -> set[str]:
    out = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            first = min([node.lineno] + [d.lineno for d in node.decorator_list]) if not isinstance(node, ast.ClassDef) else node.lineno
            if any(first <= n <= node.end_lineno for n in changed_lines):
                out.add(node.name)
    return out
```

给定改动行号，它返回包含这些行的函数和类名：改第 2 行得到 `{'a'}`，改类里方法的第 6 行得到 `{'m', 'B'}`（方法和它所在的类）。拿到符号名之后，agent 再去 grep 调用者、找测试。两个限制：改动落在装饰器行上也算（代码用装饰器的起始行）；嵌套函数会同时返回内层和外层的名字，外层只是"包含它"，取最内层即可。

**为什么不能只喂 diff：** diff 里看不到被删掉的行以外的上下文，也看不到别处对它的依赖；评审会提出"这里可能为空"这样的假问题（只看到三行 diff 就断定它可能为空），或漏掉"调用方没改"。

**为什么不把整个仓库塞进去：** context 越长越贵越慢，无关代码会稀释注意力。预算分配的顺序：**diff → 包含它的符号 → 调用者与被调用者 → 测试 → 约定文件**，按这个顺序填，到预算为止；放不下的让 agent 用 grep 和读文件工具自己取。

**检索要和 PR 的提交对齐：** 读的是 PR 头部提交的文件，不是主分支当前的版本；PR 每次 push 之后重新取。

<details class="pt" markdown="1"><summary>出处</summary>

Python 标准库文档《ast》（docs.python.org/3/library/ast.html，2026-12-15 读）；审查从 diff 出发并读取周围代码、会在沙箱里运行测试和类型检查，仓库指南当作 context 而非指令，见 vercel.com/docs/agent/pr-review.md（2026-12-15 读）

</details>
