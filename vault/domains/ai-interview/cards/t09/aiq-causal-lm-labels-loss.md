---
id: aiq-causal-lm-labels-loss
node: t09.batching-loss-mask
type: qa
step: 2
tags: [面试题, aiei::9.4]
---
## Q
**Causal LM · attention mask、labels 与 loss 怎么构造**｜面试题 · 必会

自回归语言模型训练时，attention mask、labels 和 loss 各是怎么构造的？padding 和 prompt 部分怎么处理？

## A
**一句话：** 两种 mask 管两件事：attention mask（含 causal mask）决定「能看谁」，label 里的 −100 决定「哪些位置算 loss」。labels 是 input 错开一位，位置 t 的 logits 预测位置 t+1 的 token。

| | 作用 | 取值 |
|---|---|---|
| padding mask | 不要看 padding | 真实 token=1，padding=0 |
| causal mask | 不要看未来 | 下三角矩阵 |
| label −100 | 这个位置不算 loss | PyTorch 交叉熵默认 ignore_index |

```
input_ids : [BOS, 我, 爱, 茶, EOS, PAD]
labels    : [ 我, 爱, 茶, EOS, −100, −100]     # 左移一位，padding 填 −100
```

- **shape：** logits 是 [B, S, V]（batch、序列长度、词表大小）。展平成 [B·S, V] 和 [B·S] 后做交叉熵，`ignore_index=−100` 的位置跳过，对剩下的有效位置取平均。
- **谁来移位：** 有的框架要你自己移，有的接收 labels = input_ids 并在模型里移；两边各移一次是常见的 off-by-one bug，loss 会异常低（模型在预测自己看到的那个 token）。
- **prompt 不算 loss：** 指令微调时把 prompt 部分的 label 设成 −100，只在 response 上算。

**Staff 层：**
- logits 张量大得惊人：B=4、S=4,096、V=128,256 时，FP32 是 4×4,096×128,256×4 B ≈ 8.4 GB（BF16 约 4.2 GB），loss 里还要再存一份 softmax 中间量。大词表训练常用 fused / chunked cross-entropy，按块算 loss 而不物化完整 logits。
- 有 padding 和 −100 时，要按「有效 token 数」平均；做 gradient accumulation（攒多个 micro-batch 的梯度再更新一次）时若每个 micro-batch 各自求平均再平均，有效 token 数不同的 micro-batch 权重会错。
- 排错最快的检查：取一个 batch，把 labels 里非 −100 的 id 解码回文本，应该恰好是「下一个 token」那段，且不含 prompt 和 padding。
