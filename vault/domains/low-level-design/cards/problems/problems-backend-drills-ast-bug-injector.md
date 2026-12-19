---
id: problems-backend-drills-ast-bug-injector
node: problems.backend-drills.bug-injector
type: qa
step: 1
---
## Q
给一个 Python 函数造缺陷：用 AST 变换换掉比较运算符、删掉一个 `if`。怎么保证每次只改一个位置、不漏位置，变体的个数怎么数？

## A
**一个 `NodeTransformer` 只改"第 target 个可改的位置"；从 0 开始逐个递增 target，直到没有第 target 个位置，就列完了所有变体。**

```mermaid
flowchart TD
    A[源码解析成 AST] --> B[数可改的位置]
    B --> C[第 k 个位置改一处]
    C --> D[ast.unparse 回源码]
    D --> E[一个候选变体]
    C -->|k 加一| B
```

```python
SWAP = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt, ast.Eq: ast.NotEq, ast.NotEq: ast.Eq}

class Site(ast.NodeTransformer):                 # 只改第 target 个可改的位置
    def __init__(self, kind, target): self.kind, self.target, self.i = kind, target, -1
    def hit(self): self.i += 1; return self.i == self.target
    def visit_Compare(self, node):
        if self.kind == "cmp" and type(node.ops[0]) in SWAP and self.hit():
            node.ops[0] = SWAP[type(node.ops[0])]()
        return self.generic_visit(node)
    def visit_If(self, node):
        if self.kind == "drop_if" and self.hit():
            return node.orelse or ast.Pass()     # 删掉分支，只留 else
        return self.generic_visit(node)

def mutants(src):
    for kind in ("cmp", "drop_if"):
        k = 0
        while True:
            t = Site(kind, k); out = ast.unparse(ast.fix_missing_locations(t.visit(ast.parse(src))))
            if t.i < k: break                    # 没有第 k 个位置了
            yield f"{kind}#{k}", out; k += 1
```

被试函数 `clamp(i, n)`（两个 `if`、两个比较）和 `take(xs, k)`（`while len(out) < k` 里套 `if xs`）共有 6 个候选：`cmp#0`、`cmp#1`、`cmp#2`，`drop_if#0`、`drop_if#1`、`drop_if#2`。测试断言名字列表恰好是这六个。

- **删掉 `if`**：保留 `else` 里的语句；没有 `else` 就换成 `pass`，循环体里这样做会得到死循环
- **只改一处**：多处同时改，测试失败时分不清是哪个改动造成的，也没法给用户一个可以定位的缺陷
- **候选不等于缺陷**：有的改动不改变行为，有的让程序挂起，要跑测试才知道哪些是真缺陷
- **`ast.unparse`**：从语法树回到源码，注释和排版会丢，对造缺陷无所谓

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么先数位置再改，不直接随机改？按序号枚举可复现，同一份源码每次得到同样的候选；要抽样时再对序号抽
- 比较运算符为什么只换成相邻的？`<` 换成 `<=` 是典型的差一错误；换成 `==` 往往一眼就能被测试抓住，价值低

</details>

**知识点：** 抽象语法树（AST）、变异算子（Mutation Operators）、可复现枚举（Deterministic Enumeration）
