---
id: aie-th-clean-dedup-cluster
node: t11.take-home-pipelines
type: qa
step: 2
tags: [面试题]
---
## Q
**清洗与去重 · 精确、语义、模型三层，每家供应商一个限速桶**｜面试题 · 必会

take-home：把 4 个供应商的 1,000 个脏商品数据归一成统一 schema，每家有自己的限速，再用 AI 做重复检测。怎么做？

## A
**一句话：** 先便宜后贵，三层过滤：精确去重，再用 embedding 找候选，最后只让模型判断拿不准的那几对；评测先于逻辑。

```mermaid
flowchart TD
  A["各家原始数据"] --> B["统一 schema + 校验报告"]
  B --> C["精确去重 哈希"]
  C --> D["分块 embedding 候选"]
  D --> E{"相似度区间"}
  E -->|很高| F["直接合并"]
  E -->|拿不准| G["模型判断"]
  E -->|很低| H["不合并"]
```

**归一：**
- 一个目标 schema，每家一个映射函数；转换失败的行进校验报告（行号、字段、原因），不静默丢掉。
- **每家供应商一个令牌桶**，在客户端、异步扇出之前取令牌；另有一个总并发上限。

```python
import asyncio, time

class Bucket:
    def __init__(self, rate, burst, clock=time.monotonic):
        self.rate, self.cap, self.clock = rate, burst, clock
        self.tokens, self.t = burst, clock()

    async def take(self):
        while True:  # no await between check and decrement, so no double spend
            now = self.clock()
            self.tokens = min(self.cap, self.tokens + (now - self.t) * self.rate)
            self.t = now
            if self.tokens >= 1:
                self.tokens -= 1
                return
            await asyncio.sleep((1 - self.tokens) / self.rate)

BUCKETS = {"a": Bucket(50, 5), "b": Bucket(20, 2)}   # one bucket per vendor
SEM = asyncio.Semaphore(8)                            # bound total in flight

async def fetch(vendor, item, call):
    await BUCKETS[vendor].take()      # the vendor's own rate limit
    async with SEM:                   # then the global concurrency bound
        return await call(item)
```

跑 25 个请求，rate 50、burst 5：(25 - 5) / 50 = 0.4 秒，实测 0.40 秒。

**去重的账（假设，不是实测）：** 1,000 个商品全部两两比较是 499,500 对。按品牌等分块，若每块约 20 个：50 块 × 190 对 = 9,500 对。拿不准的区间假设占 5%：约 475 次模型调用。阈值用带标注的小集合调，不要凭感觉。

**Staff 层：**
- 模型判断只放在拿不准的区间：调用次数跟着不确定的对数走（上面是 475 次），而不是跟着商品数的平方走（499,500 对）。
- 候选来自分块加 embedding 相似度，而不是 MinHash：MinHash 只认字面重叠，embedding 还能认出同款的不同写法。

<details class="pt" markdown="1"><summary>追问</summary>

- **没有真实标注怎么评测？** 手标 50 到 100 条，或抽样让人核对模型判断；ARI 与 NMI 也能比较两种聚类算法互相的一致程度。
- **限速桶放客户端还是服务端？** 客户端：供应商的 429 已经是代价，先自己限速。服务端限额变了才靠 429 的重试兜底。

</details>
