---
id: aie-ctx-handle-cap-redact
node: t04.context-engineering
type: qa
step: 4
tags: [实践]
---
## Q
**Context engineering · 句柄、硬上限与脱敏**｜实践 · 必会

摘要不够，模型想看某个分组的原始行；而日志里可能夹着 `Authorization: Bearer ...`。工具怎么做到"按需看原文、永远有上限、不泄密"？

## A
**核心：完整数据留在工具这一侧，模型手里只有一个 handle（句柄，指向数据的短 id）。** 第一次查询返回摘要加句柄，之后模型用第二个工具按句柄翻页或过滤，每次都有字节上限。

三条规则：

- **句柄加分页：** `page(handle, offset, grep, max_lines, max_bytes)`。`grep` 让模型只取包含某个字符串的行，比翻页更省；
- **硬上限加显式截断标记：** 到 `max_bytes` 就停，并返回 `truncated: true`、`remaining: N`、`next_offset`。没有标记，模型会以为这就是全部，据此下结论；标记里的 `remaining` 告诉它还有多少；
- **脱敏发生在文本进入模型之前，而且在过滤之前：** 数据存进句柄时就 `redact()`，`grep` 只能匹配脱敏后的文本。如果先 grep 再脱敏，模型可以拿猜测的子串去 grep，靠"有没有匹配行"一位一位探出密钥。不依赖提示里写"不要泄露密钥"；模型一旦读到密钥，它就可能被复述进回答、写进日志或被注入的指令转发出去。

```python
import re
SECRET = re.compile(
    r"(?i)(bearer\s+[a-z0-9._~+/=-]+|basic\s+[a-z0-9+/=]{8,}"
    r"|[\"']?(?:api[_-]?key|token|secret|password)[\"']?\s*[=:]\s*[\"']?[^\s\"',}]+[\"']?"
    r"|AKIA[0-9A-Z]{16})"
)
def redact(s: str) -> str:
    return SECRET.sub("[REDACTED]", s)

class LogHandles:
    def __init__(self): self._store: dict[str, list[str]] = {}
    def put(self, lines):
        hid = f"logs_{len(self._store) + 1}"
        self._store[hid] = [redact(l) for l in lines]    # 先脱敏再存，grep 碰不到密钥
        return hid
    def page(self, hid, offset=0, grep=None, max_lines=50, max_bytes=4000):
        lines = [l for l in self._store[hid] if grep is None or grep in l]
        out, size = [], 0
        for line in lines[offset:offset + max_lines]:
            if size + len(line.encode()) > max_bytes: break
            out.append(line); size += len(line.encode())
        remaining = len(lines) - offset - len(out)
        return {"lines": out, "truncated": remaining > 0, "remaining": remaining,
                "next_offset": offset + len(out) if remaining else None}
```

验证：放入 500 行 `req {i} Authorization: Bearer abc.def{i} failed` 外加一行 `ok done`，`grep="failed"`、`max_bytes=400` 时返回 10 行、`remaining == 490`，行内是 `Authorization: [REDACTED] failed`；`grep="abc.def7"` 返回空（猜子串探不出密钥）；`Authorization: Basic ...` 和 JSON 里的 `"password": "x"` 也被替换。

```mermaid
sequenceDiagram
  participant M as 模型
  participant T as 日志工具
  M->>T: query(filters)
  T-->>M: 摘要 + handle logs_1
  M->>T: page(logs_1, grep)
  T-->>M: 有上限，已脱敏
  M->>T: page(logs_1, offset=10)
```

**易错：** 模式脱敏抓不全（自定义格式的密钥），所以它是最后一道网，不是唯一一道；最小权限（工具本来就不读密钥表）更根本。日志落盘前的脱敏是另一回事，这里管的是"工具输出送进模型"这一跳。
