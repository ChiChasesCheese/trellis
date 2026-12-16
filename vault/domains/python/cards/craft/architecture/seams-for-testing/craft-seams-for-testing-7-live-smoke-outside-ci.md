---
id: craft-seams-for-testing-7-live-smoke-outside-ci
node: craft.architecture.seams-for-testing
type: qa
step: 7
---
## Q
**测试接缝 · 替身测不到的东西：少量真模型冒烟测试，放在 CI 之外**｜架构

循环的所有测试都用剧本替身模型，全部通过。上线后发现真实模型把工具参数写成了字符串 `"2"`，而剧本里写的永远是整数 `2`。替身永远测不到这类问题。怎样补上，又不让每次提交都花钱、联网、时绿时红？

## A
**要点。** 替身测**你的代码**，真模型冒烟测试测**你对模型的假设**。后者数量少（几个到十几个），用 pytest 标记（marker）隔离，默认不跑，没有密钥就自动跳过，只断言性质，不断言措辞。

```mermaid
flowchart TD
  A["每次提交的 CI"] --> B["只跑替身测试"]
  C["本地或每晚"] --> D["pytest -m live"]
  D --> E["断言性质"]
  D --> F["失败变成剧本用例"]
```

`pyproject.toml`（默认排除 `live`）：

```toml
[tool.pytest.ini_options]
markers = ["live: calls a real model; costs money, needs a key, never runs in CI"]
addopts = "-m 'not live'"
```

```python
import os, pytest

pytestmark = pytest.mark.live                      # 整个文件都是 live

@pytest.fixture
def api_key():
    key = os.environ.get("MODEL_API_KEY")
    if not key: pytest.skip("MODEL_API_KEY not set")   # 没密钥：跳过，不是失败
    return key

def test_calls_the_right_tool(api_key):
    result = run_agent_with_real_model(api_key, "What is 2 + 3?", tools=TOOLS, max_steps=3)
    calls = [c for m in result["messages"] if m["role"] == "assistant" for c in m["tool_calls"]]
    assert calls and calls[0]["name"] == "add"                   # 性质：选对了工具
    assert all(isinstance(v, int) for v in calls[0]["arguments"].values())   # 性质：参数类型
    assert result["stop"] == "final"                              # 性质：在步数内结束
```

`pytest -q` 只跑快速测试（本地实测：`1 passed, 1 deselected`）；`pytest -m live` 才跑真实的那个，没有设置密钥时报 `1 skipped`。

**为什么这样做。**

- **标记 + `addopts`**：默认命令行为安全的那一种；要花钱的测试必须显式要求。没有这一层，新同事跑一次 `pytest` 就产生账单。
- **断言性质，不断言措辞**：真模型每次回复不同，"回答里含有 5"会因为它写成"五"而红。性质是工具名、参数类型、停止原因、步数上限。
- **失败了怎么办**：把那次真实回复**原样存成**剧本里的一条，加进替身测试（上面"字符串 `"2"`"那种）。真实世界里发现的问题，变成永久的、确定的回归测试；冒烟测试只负责发现，不负责防回归。
- **不要重试到绿**：给冒烟测试加自动重试会掩盖"模型有时选错工具"这个真实信号；要容忍波动，就跑 N 次断言通过率，比如 5 次里至少 4 次。
- **数量克制**：每个 live 测试都花钱并且可能波动。选最能暴露假设错误的几个：一次工具调用的完整往返、一次结构化输出、一次超长输入。

<details class="pt" markdown="1"><summary>出处</summary>

pytest 文档：自定义 markers 与 `addopts`、`pytest.skip`（https://docs.pytest.org/en/stable/how-to/mark.html 、https://docs.pytest.org/en/stable/reference/customize.html ，2026-12-15 读）。配置片段在本地 pytest 上运行验证。

</details>
