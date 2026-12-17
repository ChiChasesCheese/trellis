---
id: aiq-rag-pipeline-failures
node: t04.rag-pipeline
type: qa
step: 1
tags: [面试题, aiei::4.3]
---
## Q
**RAG pipeline · 端到端与失败点**｜面试题 · 必会

从头到尾讲一遍 RAG pipeline。每一段典型的失败是什么？

## A
**一句话：** 离线：文档 → 切块 → embedding → 存进向量库。在线：query → 同一个 embedding 模型 → 检索 → 重排 → 拼 prompt → 生成。多数线上事故出在检索，生成之前就错了。

```mermaid
flowchart TD
  A[文档] --> B[切块]
  B --> C[embedding]
  C --> D[向量库]
  Q[query] --> E[同一个模型]
  E --> D
  D --> R[重排]
  R --> G[拼 prompt 生成]
```

| 阶段 | 典型失败 |
|---|---|
| 解析 | PDF 表格、页眉页脚变成乱码，错误在入口就写进了索引 |
| 切块 | 一句话被切断；块太小缺上下文，太大稀释相关度 |
| embedding | 领域术语、ID、错误码表示不好；入库和查询用了不同模型或不同预处理 |
| 检索 | metadata 过滤写错、top-k 太小、缺少 BM25 |
| 重排和拼装 | 重复块挤占预算；证据放在 prompt 中间被忽略 |
| 生成 | 证据对了但模型没照着答，或把无关块当权威 |

**Staff 层：**
- 入库和查询的 embedding 模型、归一化、文本清洗必须完全一致；换 embedding 模型等于整库重建。
- 每一段都要能单独度量：解析看抽样人工检查，检索看 recall@k，生成看 faithfulness（回答是否忠于检索到的内容）。只看最终答案，分不出是哪一段坏了。
- 最常见的静默失败是**索引过期**和**权限过滤漏了**，都不会报错，只会答错。
