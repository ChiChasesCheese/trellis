---
id: craft-seams-for-testing-8-spoken-test-agent-loop
node: craft.architecture.seams-for-testing
type: qa
step: 8
---
## Q
**测试接缝 · 面试里被问"怎么测一个智能体循环：没有网络、不睡觉、随机可复现"，怎么答**｜面试

## A
**模型、时钟、`sleep`、随机源全部作为参数注入，换成剧本替身，断言发出的调用和对话记录而不是模型的文字；替身测不到的假设，用少量放在 CI 之外的真模型冒烟测试补。**

1. **注入，不 patch 全局。** 生产给真实默认值；patch 全局绑的是实现细节，实现换函数，测试悄悄失效。
2. **剧本替身模型。** 按顺序吐出回复（含工具调用轮次）的可调用对象；`Mock(side_effect=[…])` 或 `AsyncMock` 同理，列表里的异常会被抛出。剧本用完再调用就报错，"多调了一次"当场变红。
3. **断言调用和对话记录。** 发出了哪些工具调用（名字、参数）、记录结构（谁说话、调用 id 和结果配对、`is_error`）、停止原因；不断言模型的文字。
4. **每个失败分支一个测试。** 未知工具、坏参数、工具超时、步数用完、没有工具调用的直接回答；多种情况塞一个测试，红了不知是哪种。
5. **不真睡，随机可复现。** `sleep` 换成只记参数的函数，毫秒级跑完并能断言每次等待的范围；随机源传 `Random(seed)`，断言区间而不是具体值。
6. **少量真模型冒烟测试放 CI 之外。** pytest 标记 `live`，`addopts = "-m 'not live'"` 默认排除，没密钥就跳过；只断言性质（工具名、参数类型、步数上限）；发现的问题把真实回复存成新剧本用例。

```mermaid
flowchart TD
  A["被测循环"] --> B["模型：<br/>剧本替身"]
  A --> C["工具：<br/>假函数"]
  A --> D["时钟与随机：<br/>注入"]
  B --> E["断言调用<br/>与记录"]
  E ~~~ F
  F["live 冒烟"] --> G["性质断言"]
```

**面试官可能追问：**

- **"为什么不 `mock.patch('time.sleep')`？"** 它测的是"实现用了 `time.sleep`"；换成 `asyncio.sleep` 或 `time.monotonic` 后测试悄悄不再快进，甚至误报通过。参数注入是接口，换实现不用改测试。
- **"`assert_called_once` 和检查对话记录有什么区别？"** 前者验证交互次数，后者验证行为结果；都要，但记录更稳，重构内部调用顺序不会让它红。
- **"怎么验证测试真能抓到 bug？"** 做一次变异：故意让循环不给出错的调用写结果消息，看测试是否变红；没见它红过的不算证明。
- **"并发的工具调用怎么测，不用线程？"** 假工具用 `asyncio.Event` 控制完成顺序，断言结果仍按请求顺序追加，不靠 `sleep` 长短。
- **"live 测试不稳定？"** 不自动重试到绿；跑 N 次断言通过率，或改成更弱但稳定的性质断言。

<details class="pt" markdown="1"><summary>出处</summary>

Python 文档 unittest.mock（side_effect、AsyncMock）：https://docs.python.org/3/library/unittest.mock.html ；pytest 文档 markers：https://docs.pytest.org/en/stable/how-to/mark.html（2026-12-15 读）

</details>
