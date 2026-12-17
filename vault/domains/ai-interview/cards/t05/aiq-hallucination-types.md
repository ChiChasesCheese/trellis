---
id: aiq-hallucination-types
node: t05.hallucination
type: qa
step: 1
tags: [面试题, aiei::5.9]
---
## Q
**Hallucination · 两条轴**｜面试题 · 必会

模型一本正经地编造内容。你怎么给 hallucination 分类？分类为什么影响检测方法？

## A
**一句话：** 两条轴。**对来源**：intrinsic（与给定材料矛盾）还是 extrinsic（材料里没有的新增内容）；**对世界**：factual（客观上错）还是 faithfulness（不被给定上下文支持，不论真假）。

| 类型 | 例子 |
|---|---|
| Intrinsic | 材料写 200 名患者，摘要写 500 |
| Extrinsic | 摘要多出「由某机构资助」，材料没提 |
| Factual | 「德国首都是巴黎」 |
| Faithful 缺失 | 说了真事，但上下文里没依据 |

```mermaid
flowchart TD
  A[一句生成内容] --> B{有给定来源?}
  B -->|有| C{与来源矛盾?}
  B -->|无| D[对照世界知识]
  C -->|是| E[Intrinsic]
  C -->|否| F{来源里有依据?}
  F -->|无| G[Extrinsic]
  F -->|有| H[忠实]
```

**为什么分类重要：** 检测所用的证据不同。Factual 要拿知识库、搜索或检索结果核对；faithfulness 只需拿指定的那份文档核对，是 RAG 和摘要的核心问题。

**Staff 层：**
- RAG 里要把「extrinsic 但为真」也算失败：模型用自身记忆补了一句正确的话，上线后知识过期它就变成错误，而且你无法从文档审计它。通常要求「答案只来自检索内容」。
- 严重度分级：数字、日期、引用、人名的错比措辞的错代价高。指标里按类型加权，不要把所有 hallucination 当一类。
- 引用类（虚构的论文、判例、API）可以**确定性地**检查：用链接解析或数据库查是否存在，比让 judge 判断便宜且准。
