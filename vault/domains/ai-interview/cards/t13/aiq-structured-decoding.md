---
id: aiq-structured-decoding
node: t13.decoding-strategies-decode-time
type: qa
step: 3
tags: [讲解]
---
## Q
**Structured decoding · 强制输出格式**｜讲解 · 必会

要求模型输出必须是合法 JSON，或者必须匹配某个 schema 和正则。只靠 prompt 写「请输出 JSON」为什么不够？constrained decoding 怎么在解码阶段保证格式？

## A
**一句话：** 每一步解码前，根据已生成的前缀算出「哪些 token 还能走到合法输出」，其余 token 的 logit 设为 −∞（概率 0），在剩下的里面采样。格式在构造上就合法，不靠模型自觉。

```mermaid
flowchart TD
  A[schema / 正则 / 语法] --> B[编译成状态机]
  B --> C[当前前缀所处的状态]
  C --> D[算出允许的 token 集合]
  D --> E[非法 logit 置 -inf]
  E --> F[采样]
  F --> C
```

**例子：** 分类器只允许 positive | negative | neutral。已经生成 `ne` 时，只有能续成 `negative` 或 `neutral` 的 token 留下，其余全部屏蔽。

**Staff 层：**
- prompt 要求格式只能把非法输出概率降到很低，不是零。1% 的失败率在每天百万次调用下就是上万次解析错误，所以要么重试，要么在解码层保证。
- 难点在 tokenizer：一个 token 可能横跨多个语法符号（比如 `"},{"`），引擎要对词表里每个 token 预先算它在各状态下是否合法，否则每步扫 10 万个词会拖慢 TPOT。成熟引擎把这张表在编译 schema 时一次建好，之后每步只查表。
- 代价与风险：约束把分布硬砍成合法子集，若 schema 逼模型在不知道答案的字段里填值，它会编一个合法但错误的值；字段顺序也会影响质量（先写 reasoning 再写 answer，比反过来好）。要为「不知道」留 null 或 unknown 选项。
- 它保证语法合法，不保证语义正确，下游仍要校验取值范围和业务规则。
