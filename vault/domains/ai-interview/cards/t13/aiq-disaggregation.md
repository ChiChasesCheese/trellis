---
id: aiq-disaggregation
node: t13.prefill-decode-disaggregation-chunked-prefill
type: qa
step: 2
tags: [面试题, aiei::13.17]
---
## Q
**Prefill/decode disaggregation · 值不值得**｜面试题 · 加分

什么情况下值得把 prefill 和 decode 拆到两组 GPU 上？它的代价是什么？怎么判断该不该上？

## A
**一句话：** prefill 吃算力、decode 吃带宽，放在同一批卡上互相干扰（长 prefill 拖 TPOT，decode 占着显存拖 TTFT），也没法各自选最合适的并行方式和硬件。拆开后各自独立扩缩容、各自调优，代价是 prefill 完要把 KV cache 通过网络搬到 decode 卡上。

```mermaid
flowchart TD
  A[请求] --> B[Prefill 池 算力型]
  B --> C[KV cache 经网络传输]
  C --> D[Decode 池 带宽型]
  D --> E[流式输出]
  F[调度器] --> B
  F --> D
```

**传输开销要算：** 70B（GQA）4K prompt 的 KV 是 1.34 GB：

| 链路 | 带宽 | 传 1.34 GB |
|---|---|---|
| NVLink（节点内） | 约 450 GB/s | 约 3 ms |
| 400 Gb/s 网卡 | 约 50 GB/s | 约 27 ms |
| 100 Gb/s 网卡 | 约 12.5 GB/s | 约 107 ms |

和 prefill 本身的几百毫秒到几秒相比，节点内、高速互联下可以接受；慢网络下传输会吃掉收益。

**什么时候值得：**
- 规模大，prefill 和 decode 的负载比例经常变，混合部署一直在互相干扰；
- 有严格的 TTFT 和 TPOT 双 SLO，chunked prefill 调不到同时满足；
- 输入长、输出相对短或相反，两段需要不同比例的卡。

**什么时候不值得：** 并发低、模型小、网络慢；先用 chunked prefill 和 prefix caching。

**Staff 层：**
- 新增的失败模式：KV 传输失败或慢、两个池容量失衡（prefill 池空闲而 decode 池排队）、一边宕机要重算。要监控传输时延和两池队列，并能按负载比例动态调整池大小。
- prefix cache 命中率高时，要让请求落到持有缓存的 prefill 节点，调度要感知缓存位置。
- 判断收益用对比实验：同样的卡数，混合部署 vs 分离，在相同 SLO 下比较每卡 goodput。
