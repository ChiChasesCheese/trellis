---
id: aiq-hallucination-detection
node: t05.hallucination
type: qa
step: 2
tags: [面试题, aiei::5.10]
---
## Q
**Hallucination · 生产检测**｜面试题 · 必会

在生产系统里怎么检测 hallucination？怎么变成可监控的指标？

## A
**一句话：** 四种方法组合：claim decomposition、NLI、LLM judge、self-consistency。前三种拿输出对照来源，第四种只看多次生成是否一致。线上聚合为 hallucination rate：含至少一条无依据声明的回答占抽样回答的比例。

```mermaid
flowchart TD
  A[抽样线上回答] --> B[拆成原子声明]
  B --> C[对照来源逐条判]
  C --> D[回答含无依据声明?]
  D --> E[统计 rate]
  E --> F[超阈值告警]
```

| 方法 | 做法 | 适用 |
|---|---|---|
| 声明分解 | 拆成原子声明，逐条验证 | 长文本 |
| NLI | 判蕴含、矛盾、中立 | 摘要、RAG |
| Judge | 强模型读来源和回答 | 最常用 |
| 自洽 | 多次采样看是否一致 | 无来源 |

- **Claim decomposition**（如 FActScore）：把「莫扎特生于 1756 年」「作曲超过 600 部」这样的原子声明拆出来，逐条对照知识源，结果是被支持声明的比例。能抓住「整体对、夹着一句错」的回答。
- **NLI**（natural language inference）：给定来源和声明，分类为 entailment、contradiction、neutral。
- **Self-consistency**：5 次里 3 次说 Paris、2 次说 London，说明模型不确定。它只说明不稳定，不证明真假；模型也可能稳定地错。

**Staff 层：**
- 估计比例要有样本量：想把 2% 的 rate 估到 ±1 个点（95% 置信），需要约 1.96²×0.02×0.98/0.01² ≈ 753 条标注样本。样本少时别看周环比的小波动。
- Judge 本身要先标定：拿 100–200 条人工标注的回答测 judge 的 precision 和 recall，否则 rate 数字无法解释；对罕见事件，抽样要**分层**（高风险类别过采样）。
- 同时看**覆盖**：judge 只看被引用的 chunk 还是整个检索结果，会影响漏判；NLI 对长来源要先切段。
- 能确定性校验的东西（引用是否存在、数字是否出现在来源里）先用规则，judge 留给语义判断。
