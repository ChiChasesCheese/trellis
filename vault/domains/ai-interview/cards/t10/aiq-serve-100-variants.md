---
id: aiq-serve-100-variants
node: t10.multi-adapter-serving
type: qa
step: 2
tags: [面试题, aiei::10.28]
---
## Q
**100 个微调变体 · 怎么部署**｜面试题 · 必会

要在线服务 100 个任务专用的微调变体，你怎么设计？

## A
**一句话：** 共享底座、动态加载 adapter：底座在 GPU 上只放一份，100 个 adapter 放在 CPU 内存或磁盘，热的放 GPU，请求按 adapter ID 路由，同一个 batch 里不同请求可以用不同 adapter。每个变体合并成独立模型只适合同时只服务几个变体的情况。

```mermaid
flowchart TD
  A[请求 带 adapter ID] --> B[路由层]
  B --> C{adapter 在 GPU 上}
  C -->|是| D[调度进 batch]
  C -->|否| E[从内存或磁盘加载]
  E --> D
  D --> F[共享底座 加各自 adapter]
```

**算一笔账（假设 7B，BF16，adapter 为 r = 16 挂全部线性层，约 40M 参数）：**

| 方案 | 权重显存或存储 |
|---|---|
| 100 个合并后的完整模型 | 100 × 13.5 GB ≈ 1.35 TB |
| 一份底座加 100 个 adapter | 13.5 + 100 × 0.08 ≈ 21.5 GB |

- adapter 每个约 80 MB（40M × 2 字节）。从 CPU 内存经 PCIe 搬到 GPU，按 25 GB/s 估算约 3 ms；从 NVMe（约 3 GB/s）读约 27 ms；冷启动要控制在请求预算之内。
- 额外计算：每个 token 的 adapter FLOPs 约 2 × 40M = 80M，底座约 2 × 6.74B = 13.5G，约 0.6%。
- 70B 同样配置：底座 138 GB，一个 adapter 约 414 MB，100 个约 41 GB。

**怎么让不同 adapter 的请求同批：** 底座的矩阵乘对整个 batch 做一次，adapter 的那部分 (x·A)·B 按请求分组算。Punica 的 SGMV kernel 和 S-LoRA 就是做这件事的；S-LoRA 还把 adapter 权重和 KV cache 放进同一个分页内存池统一管理。vLLM（`--enable-lora`、`--max-loras`、`--max-lora-rank`）和 LoRAX 等服务栈已支持。

**什么时候用合并：** 只同时服务几个变体，且对延迟极其敏感：每个变体一个合并模型，零额外开销，但每个占整份显存，不能共享 batch。

**Staff 层：**
- Adapter 驻留要按"热度加容量"设计：GPU 上给 adapter 留固定预算（和 KV cache 竞争显存），其余按 LRU 换入换出；监控缓存命中率和换入延迟。
- 不同 rank 的 adapter 混批，要按最大 rank 对齐或分组，否则 kernel 效率下降，所以限制 `max-lora-rank`。
- 长尾流量：100 个变体里可能只有 5 个承担大部分请求，把热门变体合并部署，冷变体走动态加载。
