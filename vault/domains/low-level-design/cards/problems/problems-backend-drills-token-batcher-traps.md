---
id: problems-backend-drills-token-batcher-traps
node: problems.backend-drills.token-batcher
type: qa
step: 3
---
## Q
按 token 预算的批处理调度器，最容易写错的几个地方是什么？一个长提示怎么不让整批的其他请求等？换成真 GPU 又会多出什么？

## A
**四个坑：只预留提示长度；优先级没有老化；队首放不下时去放后面的小请求；长提示一次预填充占满一步。** 每一个都会让系统在平常看着正常，在压力下出错。

**1. 只预留提示长度。** 提示 40、最多新增 20 的请求按 40 预留，两个就是 80，放得下；各自长到 60 时共 120 > 100，超出了内存。没有抢占的调度器此时无路可走。预留 `prompt + max_new`，或者按已有长度预留并在满了的时候抢占。

**2. 优先级没有老化（ageing）。** 严格优先级下，高优先级的请求一直来，低优先级的永远等。让等待时间抵消优先级：

`rank = (priority − 已等待时间 ÷ age_every 取整, 到达序号)`

`age_every = 10` 秒，优先级 3 的请求等 35 秒后 rank 是 3 − 3 = 0，追平最高档。代价：`_rank` 随时间变，不能放进一个静态的堆，每次放人要扫一遍队列（O(n)）；队列到几万时换成「每档一个先进先出队列，老化时把队首升档」。

**3. 队首放不下，却放后面的小请求。** 在跑的占了 60，队首要 80，后面有个只要 10 的：放进去能提高利用率，但队首每次都被插队，大请求永远等不到够大的空位。规则是队首放不下就整个停下，等在跑的完成。

**4. 一个长提示卡住全批（chunked prefill，把长提示切成块、每步只处理一块）。** 提示 2000 token 一次预填充会占满一步，批里其他请求这一步的 decode 都被拖慢。给每步设 token 预算 `step_tokens`，decode 先拿（每个在跑的请求 1 个），剩下的给预填充：

```python
def step(self):
    self._admit()
    budget = self.step_tokens
    ready = [r for r in self.running if self.pre.get(r.id, 0) == r.prompt]
    budget -= len(ready)                           # decode 先拿：每个 1 个
    for r in self.running:
        if r not in ready:                         # 预填充只拿剩下的
            take = min(budget, r.prompt - self.pre.get(r.id, 0))
            self.pre[r.id] = self.pre.get(r.id, 0) + take
            budget -= take
    self.last = self.step_tokens - budget          # 这一步真正处理了多少
    for r in ready:
        r.out.append(self.model(r))                # 完成的移除，同上
```

`step_tokens=8`，一个已在 decode 的请求加一个提示 20 的新请求：第 1 步 1 + 7，第 2 步 1 + 7，第 3 步 1 + 6，处理 7；短请求每步都出 1 个 token，不等长提示。预填充要 3 步（7 + 7 + 6 = 20）才完成，代价是长请求的首 token 更晚。

**换成真 GPU 会多什么。**
- 每步耗时不是常数：随批大小和各请求的上下文总长增长，所以要看每步的耗时分布，不能只看 token 数
- 完成的请求留下空位，下一个请求立刻填进来，这是连续批处理比静态批处理利用率高的原因
- 预算被超（实际输出比预留长，或按已有长度预留）时，要选一个请求抢占：丢掉 KV 重算，或换到主机内存再换回，各有代价

<details class="pt" markdown="1"><summary>追问</summary>

- 老化太快会怎样？`age_every` 小到几秒，优先级就失去意义，所有请求很快同档；按「低档最长能接受的等待」来定
- 预留 `max_new` 太浪费怎么办？按已生成的实际长度增长，满了再抢占；利用率更高，代价是实现抢占和重算

</details>

**知识点：** 防饿死（Starvation）、老化（Ageing）、分块预填充（Chunked Prefill）
