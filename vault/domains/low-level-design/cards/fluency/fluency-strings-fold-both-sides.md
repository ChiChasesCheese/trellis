---
id: fluency-strings-fold-both-sides
node: fluency.strings-bytes
type: qa
step: 7
---
## Q
屏蔽词表里存了 `"ΟΔΟΣ"`，用户发来 `"ΟΔΟΣΑ"`（希腊文大写）。把关键词和内容都 `lower()` 后做 `in`，命中吗？换成 `casefold()` 呢？关键词在什么时候折叠、内容在什么时候折叠？

## A
**两边用同一个 casefold；关键词在换配置时折叠一次，内容在每次检查时折叠**

- **`lower()` 看位置**：希腊字母 `Σ` 在词尾小写成 `ς`，在词中成 `σ`；`"ΟΔΟΣ".lower()` 是 `"οδος"`，`"ΟΔΟΣΑ".lower()` 是 `"οδοσα"`，子串不命中，漏拦；
- **`casefold()` 不看位置**：两处都折成 `σ`，`"οδοσ"` 在 `"οδοσα"` 里，命中；
- **只折叠一边就等于没折叠**：词表存原样、内容折叠，或反过来，大小写不同的写法都漏；两边必须是同一个函数；
- **折叠的时机**：词表在构造或替换配置时 `strip().casefold()` 一次，之后每次检查只折叠内容；每次检查再折叠一遍词表是白做；
- **内容不 `strip`**：只用折叠串来比较，原文留给调用方。

```python
kw, text = "ΟΔΟΣ", "ΟΔΟΣΑ"
print(kw.lower(), text.lower(), kw.lower() in text.lower())            # οδος οδοσα False
print(kw.casefold(), text.casefold(), kw.casefold() in text.casefold())  # οδοσ οδοσα True

words = tuple(sorted({w.strip().casefold() for w in [" ΟΔΟΣ ", "Spam"]}))   # 换配置时折叠一次
def find(content: str) -> list[str]:
    folded = content.casefold()                                          # 每次检查只折叠内容
    return [w for w in words if w in folded]
print(find("ΟΔΟΣΑ SPAM"))                                                # ['spam', 'οδοσ']
```

**知识点：**字符串与字节（Strings & Bytes）
