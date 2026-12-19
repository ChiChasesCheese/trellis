---
id: problems-backend-drills-token-batcher
node: problems.backend-drills.token-batcher
type: qa
step: 1
---
## Q
实现一个按 token 预算的连续批处理调度器（continuous batching，每个 decode 步都能换人的批处理）：`Batcher(max_batch, max_tokens, clock, model)`，`submit(id, prompt, max_new, priority)` 入队，`step()` 在预算内放进排队的请求、给每个在跑的请求生成一个 token、把完成的请求移走，`stats()` 看状态。模型和时钟都是假的。怎么写？

## A
**内存按「提示长度 + 最多新生成长度」预留，请求一进批就占着，直到它完成；放人和移人都只发生在 step 的边界上。**

为什么预留 `prompt + max_new`：KV cache（每个请求为已处理过的 token 存的中间结果，随输出变长而变大）在请求结束前只增不减。只按提示长度预留，输出一长就超出预算，只能中途抢占（preemption，把一个请求踢出批、之后重算或换出再续）。预留最大值最简单，代价是常常多占（`max_new` 设 512，实际 40 个就结束）。

```mermaid
flowchart TD
  A[submit] -->|超过总预算| X[立刻拒绝]
  A --> Q[排队]
  Q --> B{step 开始 放得下?}
  B -->|是| R[进批 占预留]
  B -->|否| W[队首等着]
  R --> D[每步 1 个 token]
  D -->|到 max_new| F[完成 立刻释放]
```

```python
def submit(self, id, prompt, max_new, priority=1):
    if prompt + max_new > self.max_tokens:          # 永远放不下：现在就拒绝
        raise ValueError(f"{id}: needs {prompt + max_new}")
    self.queue.append(Req(id, prompt, max_new, priority, next(self._seq), self.clock()))

def _admit(self):
    while self.queue and len(self.running) < self.max_batch:
        best = min(self.queue, key=self._rank)      # 优先级高的、同级里最老的
        if self.used + best.reserve > self.max_tokens:
            break                                   # 队首放不下就等，不越过它
        self.queue.remove(best)
        self.running.append(best)
        self.used += best.reserve                   # reserve = prompt + max_new

def step(self):
    self._admit()
    for r in list(self.running):                    # 复制一份：循环里要删
        r.out.append(self.model(r))                 # 每个在跑的请求恰好一个 token
        if len(r.out) == r.max_new:
            self.running.remove(r)
            self.used -= r.reserve                  # 下一次 step 的 _admit 就能用这块
            self.done.append(r)
```

`Req` 是个数据类：`id, prompt, max_new, priority, seq`（到达序号）、`t0`（提交时间）、`out`（已生成的 token）和属性 `reserve`。`_rank(r)` 先取 `(r.priority, r.seq)`，数字小的先走。

**例：** `max_tokens=100`，请求 a（提示 40，最多新增 20）和 b（同样）各预留 60，60 + 60 = 120 > 100，所以一步里只有 a 在跑，`used=60`；b 等 a 完成。若只按提示长度算，40 + 40 = 80 都放得下，两个一起长到 120 就超了。

<details class="pt" markdown="1"><summary>追问</summary>

- 为什么 `submit` 就拒绝，不先排着？一个请求单独都放不下，排队只会让它永远等；早拒绝，调用方立刻知道要缩短输入
- 为什么完成就在同一步释放？下一次 `step` 的 `_admit` 才会用到这块预算；先放人再生成，则同一步里完成的请求要等到下一步才让位，一个槽位空转一步

</details>

**知识点：** 连续批处理（Continuous Batching）、准入控制（Admission Control）、预留与抢占（Reservation vs Preemption）
