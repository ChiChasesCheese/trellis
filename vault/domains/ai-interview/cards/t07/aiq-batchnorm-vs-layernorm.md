---
id: aiq-batchnorm-vs-layernorm
node: t07.layernorm-rmsnorm-batchnorm-normalization
type: qa
step: 1
tags: [面试题, aiei::6.4]
---
## Q
**Normalization · BatchNorm 与 LayerNorm**｜面试题 · 必会

BatchNorm 和 LayerNorm 有什么区别？为什么 transformer 用 LayerNorm？

## A
**一句话：** 归一化就是把一组数调成均值 0、方差 1，再用可学的 γ、β 缩放平移，让每层输入的尺度稳定、梯度好走。两者的区别是**在哪个方向上统计**：BatchNorm 沿 batch 维，对同一特征跨样本求均值方差；LayerNorm 沿特征维，只对单个 token 自己的 d 个数求。

```
张量：B 个样本（行）× d 个特征（列）
BatchNorm：每一列单独算 μ、σ（跨 B 个样本）
LayerNorm：每一行单独算 μ、σ（跨 d 个特征）

LN(x) = γ ⊙ (x − μ) / √(σ² + ε) + β      μ、σ² 取自这一个 token 的 d 个值
```

| 维度 | BatchNorm | LayerNorm |
|---|---|---|
| 统计沿 | batch | 特征 |
| 依赖同批别人 | 是 | 否 |
| 推理 | 用训练时的滑动平均 | 同样公式现算 |
| 常用于 | CNN | transformer |

**transformer 为什么不用 BatchNorm：**
- **变长序列：** 一个 batch 里长度不同，padding 位置是假数据，混进列统计会污染均值方差。
- **batch 很小或为 1：** 在线服务常常是 batch = 1，统计量没有意义；训练时单卡的 micro-batch 也常常很小，估计噪声大。
- **训练和推理不一致：** BatchNorm 推理用滑动平均，和训练时每个 batch 的真实统计有差距；LayerNorm 两边完全相同。
- **请求之间互相影响：** 服务端同一批里混着不同用户的请求，如果归一化依赖同批，一个请求的输出会随别人而变。

**Staff 层：**
- 数据并行训练时 BatchNorm 要在设备间同步统计量才准，每层多一次通信；LayerNorm 是纯本地计算，不产生通信。
- BatchNorm 在 CNN 视觉里仍然好用（batch 大、输入尺寸固定）；但 ViT、ConvNeXt 也改用了 LayerNorm，说明方向已经偏向「不依赖 batch」。
- 参数量：每个 LayerNorm 有 γ 和 β 共 2d 个参数，相对一层几亿参数可忽略；它的成本在显存读写而不在算力，所以会和相邻的操作融合成一个 kernel。
