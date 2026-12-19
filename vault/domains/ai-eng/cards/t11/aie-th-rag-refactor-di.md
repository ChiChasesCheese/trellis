---
id: aie-th-rag-refactor-di
node: t11.take-home-pipelines
type: qa
step: 4
tags: [面试题]
---
## Q
**重构一个乱的 RAG 应用 · 端点不能变，没有全局状态，不起服务也能测**｜面试题 · 必会

take-home：给你一个混乱的 RAG 应用，要求保留每一个对外端点的行为，去掉全局可变状态，并且不启动任何服务就能跑测试。你按什么顺序做？

## A
**一句话：** 先把端点现在的行为钉成测试，再把模型客户端和向量库从全局变成构造参数，测试里换成 fake。

```mermaid
flowchart TD
  A["端点 + 全局变量"] --> B["钉住当前行为"]
  B --> C["全局 变成 构造参数"]
  C --> D["测试里传 fake"]
  D --> E["测试仍绿 才算重构完"]
```

**依赖注入（dependency injection，对象需要的东西由外部传进来，不在内部创建或读全局）：** 全局的 store 和 LLM 客户端换成 `__init__` 的参数。两个好处：测试传 fake，不联网；两个实例互不共享状态。

```python
class RagService:
    def __init__(self, store, llm):  # dependencies come in, nothing is global
        self.store, self.llm = store, llm

    def ask(self, question):
        docs = self.store.search(question, k=2)
        if not docs:
            return "I don't have that information."  # old endpoint's behaviour
        return self.llm("\n".join(docs) + "\nQ: " + question)

class FakeStore:
    def __init__(self, docs): self.docs = docs
    def search(self, q, k):
        return [d for d in self.docs if q.split()[0] in d][:k]

def test_pins_old_behaviour():
    llm = lambda prompt: "answer from: " + prompt.splitlines()[0]
    svc = RagService(FakeStore(["refunds take 5 days"]), llm)
    assert svc.ask("refunds how long") == "answer from: refunds take 5 days"
    assert svc.ask("shipping when") == "I don't have that information."
```

**顺序为什么不能反：** 先拆全局再写测试，行为变了也没人知道。先钉行为（包括已知的 bug，原样记下，重构后单独修），每改一步重跑。端点的路径、参数、返回结构是对外契约，一个字段都不改。

**Staff 层：**
- 在应用的入口（路由层或 `main`）一处组装真实的 store 和 LLM，端点只拿现成的 service：全局状态就搬到了一个看得见的地方。
- fake 只验证编排逻辑；真实模型和向量库的行为用另一套小评测集量，不要拿 fake 的绿灯当质量。

<details class="pt" markdown="1"><summary>追问</summary>

- **为什么不用 mock 打补丁？** 补丁依赖内部的导入路径，重构一动就坏；构造参数是显式的接口。
- **全局缓存怎么办？** 缓存也是依赖：作为对象传进来，key 里带上租户和模型，两个实例各用各的。

</details>
