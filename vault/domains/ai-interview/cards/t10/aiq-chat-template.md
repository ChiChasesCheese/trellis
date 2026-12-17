---
id: aiq-chat-template
node: t10.chat-template-example-packing
type: qa
step: 1
tags: [面试题, aiei::10.22]
---
## Q
**Chat template · 样本怎么格式化**｜面试题 · 必会

做 instruction tuning 时，一条多轮对话怎么变成训练序列？格式不一致会出什么问题？

## A
**一句话：** 用 chat template 把角色和内容拼成一条带特殊 token 的文本，再分词。训练和推理必须用**同一个模板**，一个字符不同模型也可能表现下降，因为模型学到的是"这些分隔符之后该说什么"。

```
<|im_start|>system
You are a support agent.<|im_end|>
<|im_start|>user
Where is my order?<|im_end|>
<|im_start|>assistant
Please send the order ID.<|im_end|>
```

（`<|im_start|>` 这套是 ChatML 风格；不同模型家族的角色标记各不相同。）

**要决定的几件事：**
- system prompt：放不放。放，就在训练里也放，推理才稳定；要让模型能在没有 system 时工作，就混一部分无 system 的样本。
- 多轮：按轮次拼接，只对 assistant 轮算 loss。
- 特殊 token：模板里的角色标记和结束符要在 tokenizer 里是**单个 token**；新增 token 要同步扩 embedding，并且这些新 embedding 是随机初始化的，只训练少量附加参数的方法里，要把这些新 embedding 单独设为可训练。
- tool call 和返回值：给它们专门的角色或标记，格式固定。

**训练、推理不一致的典型事故：**
- 推理服务端自己拼 prompt，漏了生成起点 `<|im_start|>assistant\n`，或多加一个换行。
- 用 base 模型的模板去训 instruct 模型，或反过来。
- 训练模板有 system，线上调用没有传。

**Staff 层：**
- 用 tokenizer 自带的 `apply_chat_template` 生成训练和推理两侧的文本，不要手写字符串；把渲染结果的 token id 做成一个回归测试。
- 换底座版本后模板常有变化（加了 tool 标记、改了结束符），旧数据要重新渲染，不是重新训练就能解决。
