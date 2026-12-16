---
id: aie-code-chunking-by-syntax
node: t03.agentic-retrieval-graphrag
type: qa
step: 2
tags: [实践]
---
## Q
**给代码建索引 · 按语法切块，带上路径和符号**｜实践 · 必会

要让 agent 在一个大仓库里检索代码。每 2,000 个字符切一块，会出什么问题？按语法切是怎么做的，每块要带什么元数据？

## A
**按语法切：一个函数（方法）一块，带 `path`、`symbol`、起止行号；因为固定字符窗口会把函数从中间切断，检索回来的块也无从打开。** 固定窗口下， 函数被切成两块，前半块有签名没有函数体，后半块有函数体没有名字；两块都单独回答不了"这个函数做什么"。检索回来的块还不知道来自哪个文件、属于哪个类，agent 没法去打开它。

**做法：** 用解析器得到函数、类、方法的边界。每块带元数据：
- `path`：文件路径（agent 之后要用它打开文件）；
- `symbol`：符号全名，如 `Retry.run`（方法属于哪个类）；
- `start` / `end`：起止行号；
- 装饰器算在函数里（它影响行为，如 `@staticmethod`）。

```python
import ast

def chunk_python(path: str, source: str) -> list[dict]:
    lines, chunks = source.splitlines(), []

    def add(symbol, node):
        start = min([node.lineno] + [d.lineno for d in getattr(node, "decorator_list", [])])
        chunks.append({"path": path, "symbol": symbol, "start": start, "end": node.end_lineno,
                       "text": "\n".join(lines[start - 1 : node.end_lineno])})

    for node in ast.parse(source).body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            add(node.name, node)
        elif isinstance(node, ast.ClassDef):
            for m in node.body:
                if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    add(f"{node.name}.{m.name}", m)
    return chunks
```

对 `svc/retry.py` 里的 `Retry.delay`、`Retry.run` 和模块函数 `handler`，得到三块，行号分别是 4–6、8–9、11–12，各自完整。

**几个实际问题：**
- **embed 的文本前面加一行 `路径::符号`**：路径和类名本身就是语义信息（`billing/invoice.py::Invoice.total`），能让"发票总额怎么算"命中；
- **太长的函数** 超过 embedding 模型的输入上限时，再按语句块切，每段都带同一个符号名；
- **没有函数的内容**（模块顶部的常量、导入、配置文件）按文件头整体放一块；
- **其他语言** 用 tree-sitter 这类多语言解析器拿到同样的节点边界，思路相同。

**别做：** 为了统一，所有文件都按固定字符切。代码的"自然单位"就是符号，切在符号内部等于把信息扔了。

<details class="pt" markdown="1"><summary>出处</summary>

Python 标准库文档《ast》（docs.python.org/3/library/ast.html，2026-12-15 读：节点的 lineno、end_lineno 与 decorator_list）；固定窗口与按结构切分的对比参见 Huyen《AI Engineering》ch6 §Chunking strategy 中"代码用专门的 splitter"

</details>
