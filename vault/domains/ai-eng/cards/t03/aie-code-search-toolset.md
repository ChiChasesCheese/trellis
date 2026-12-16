---
id: aie-code-search-toolset
node: t03.agentic-retrieval-graphrag
type: qa
step: 3
tags: [实践]
---
## Q
**在大仓库里找代码 · embedding、grep、调用图各管什么，agent 怎么迭代**｜实践 · 必会

agent 被问三个问题：「重试逻辑在哪处理」「`InvoiceTotalError` 在哪里被抛出」「谁调用了 `charge()`」。三个问题各该用什么检索？为什么不是一次 top-k 就完？

## A
| 问题 | 最合适的工具 | 原因 |
|---|---|---|
| 「重试逻辑在哪处理」（用自然语言描述功能） | **embedding 检索** | 代码里可能叫 `backoff`、`attempt`、`resilience`，没有"重试"这个字；按意思找 |
| 「`InvoiceTotalError` 在哪里被抛出」（确切的符号或字符串） | **grep / glob**（精确文本搜索） | 符号名是精确的，grep 又快又便宜，不会漏也不会返回近似项 |
| 「谁调用了 `charge()`」 | **调用图 / 引用查找** | 关系问题；grep 会混进同名的别的函数和注释，调用图按解析后的引用给出 |
| 「这个目录有哪些服务」 | **glob / 目录列表** | 结构问题 |

**为什么不是一次 top-k：** 问题常常要几步才能答：先找到入口，读它，看它 import 了什么，再去读那一个。一次检索不知道下一步要看什么。**agentic retrieval** 就是把这些工具交给 agent，让它循环：搜索 → 读文件 → 顺着 import 或调用继续 → 判断够不够。

```mermaid
flowchart TD
  A["问题"] --> B["选工具搜索"]
  B --> C["读命中的文件"]
  C --> D{"够回答吗？"}
  D -- "否" --> E["顺着 import 和调用继续"]
  E --> B
  D -- "是" --> F["回答并给出路径行号"]
```

**实践上两种方式混用：** 少量固定的背景（仓库的约定说明文件）一开始就放进 context；其余让 agent 用 glob 和 grep 之类的原语**按需**取（just-in-time）。agent 只持有轻量的引用（路径、符号名），需要时才把文件内容读进来，避免一开始就塞满 context。

**要设的上限：** 最大步数和 token 预算；每次工具返回的结果有上限（前 N 个命中），超出时说明"还有 M 处"，让 agent 收窄再搜；否则它会反复大范围搜索。

**索引要新鲜：**
- 每次 push 增量更新索引（只重算改过的文件），每块记它所属的提交；
- 返回给 agent 的块，若它所属提交不是当前检出的版本，agent 应重新读文件而不是相信块里的文字；
- 过期的检索结果会让 agent 对已删除或已改名的函数给出"有把握的错误"评审。

<details class="pt" markdown="1"><summary>出处</summary>

Anthropic 工程博客，主题是 context engineering（给 agent 准备 context 的方法），标题《Effective context engineering for AI agents》（anthropic.com/engineering/effective-context-engineering-for-ai-agents，2026-12-15 读：just-in-time 策略，轻量引用，glob 与 grep 作为导航原语，混合策略）；工具与问题的对应为通用做法

</details>
