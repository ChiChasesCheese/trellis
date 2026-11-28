---
id: fluency-strings-no-silent-normalization
node: fluency.strings-bytes
type: qa
step: 8
---
## Q
关键词是 `"é"`（一个码点），用户内容里的 `é` 是 `e` 加组合重音（两个码点）。合同只说“忽略大小写的子串匹配”，匹配器该命中吗？想命中要改什么？

## A
**合同没写就不命中；要命中，两边一起规范化，并把它写进合同**

- **`casefold` 不合并码点**：同一个可见字符的两种写法折叠后仍不相等，`"é" in "e\u0301"` 为 `False`；
- **不要悄悄多做**：合同没要求规范化，实现就不加；加了会让原本不命中的内容被拦，行为变了却没有测试在看；写一个测试把“不互认”钉住；
- **产品要认的话**：词表和内容都过同一个 `normalize("NFC", s).casefold()`；只改一边会把漏拦变成随机漏拦；
- **代价**：每次检查多一遍 O(n) 的规范化；`NFKC` 还会把全角 `Ｓｐａｍ`、上标 `²` 并成普通字符，拦得更宽，也更容易误伤，要产品拍板。

```python
import unicodedata

nfc = "é"                                         # 1 个码点
nfd = unicodedata.normalize("NFD", nfc)           # e + U+0301，2 个码点
print(len(nfc), len(nfd), nfc.casefold() in nfd.casefold())   # 1 2 False

fold = lambda s: unicodedata.normalize("NFC", s).casefold()
print(fold(nfc) in fold(nfd), fold(nfd) in fold(nfc))         # True True

print("spam" in "Ｓｐａｍ".casefold())                          # False：全角字母 NFC 也不合并
print("spam" in unicodedata.normalize("NFKC", "Ｓｐａｍ").casefold())   # True
```

**知识点：**字符串与字节（Strings & Bytes）
