---
id: aiq-react-loop
node: t03.decomposition-prompt-chaining
type: qa
step: 3
tags: [讲解]
---
## Q
**ReAct · 从 prompt 到 agent**｜讲解 · 必会

模型自己决定要检索什么、调用什么工具时，prompt engineering 变成了什么？ReAct 循环是怎么工作的？

## A
**一句话：** ReAct（Reason + Act）把推理（Thought）和行动（Action）交替放进同一个 prompt：模型想一步，调用一个工具，读结果（Observation），再想下一步，直到能回答。每一轮的三元组都**追加进不断变长的上下文**。

```mermaid
flowchart TD
  A[问题] --> B[Thought 想下一步]
  B --> C[Action 调工具]
  C --> D[Observation 读结果]
  D --> E{够回答了?}
  E -->|否| B
  E -->|是| F[最终答案]
```

**和 prompt chaining 的区别：** chaining 的步骤由你写死，ReAct 的步骤数和顺序由模型在运行时决定。灵活，但也更难预测。

**为什么比单独推理或单独调用工具好：** 只推理会编造事实；只调用不推理，不知道下一步查什么。两者交替，推理指导行动，行动结果纠正推理。

**Staff 层：**
- **上下文单调增长：** 每轮把工具返回的全文追加进去，十几轮就占满窗口，且旧信息会干扰新判断。要截断工具输出、摘要旧步骤。
- **必须有硬终止：** 最大步数、总成本、总耗时由代码强制，不能只写在 prompt 里。模型可能反复调用同一个工具。
- **工具输出是不可信输入：** 网页、文档里的指令会混进上下文，要当作可能带注入的数据处理。
- 现在多数 API 把 Thought/Action/Observation 这个格式换成了原生的 tool calling，模型输出结构化的调用，但循环的逻辑相同。
