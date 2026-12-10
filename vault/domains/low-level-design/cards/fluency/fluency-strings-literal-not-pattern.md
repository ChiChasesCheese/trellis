---
id: fluency-strings-literal-not-pattern
node: fluency.strings-bytes
type: qa
step: 9
---
## Q
有人想用正则实现关键词匹配，直接 `re.search(keyword, content)`。词表里有 `"c++"` 和 `"a.c"`，内容是 `"abc"`。会发生什么？字面子串匹配和这个比，约定了什么？

## A
**关键词是字面量，不是模式；要用正则就先 `re.escape`**

- **`.` 通配**：`re.search("a.c", "abc")` 命中，`"a.c" in "abc"` 为 `False`；
- **`+` 是量词**：`"c++"` 在 Python 3.11 起合法（占有量词，possessive quantifier），只要内容里有一个 `c` 就命中；更早的版本直接抛 `re.error`；管理员配置一个词就能让服务拦掉大半内容，或在启动时崩溃；
- **转义之后就是字面量**：`re.escape("c++")` 得到 `c\+\+`；
- **字面子串还是子串**：`"ass" in "class"` 为 `True`；合同写“子串匹配”就接受它，不要自作主张加 `\b`——那样 `"c++"` 后面跟空格也找不到词边界；
- **字面量的好处**：不需要转义，不会被配置里的特殊字符破坏，也不会有正则的最坏回溯；词表很大时可以换成 Aho–Corasick 一类的多模式自动机，结果必须与逐个 `in` 完全一致。

```python
import re

print(re.search("a.c", "abc") is not None, "a.c" in "abc")            # True False
print(re.search("c++", "abc"))                                        # <re.Match object; span=(2, 3), match='c'>
print(re.search(re.escape("c++"), "abc"), re.search(re.escape("c++"), "i like c++"))
# None <re.Match object; span=(7, 10), match='c++'>
print(re.search(r"\bc\+\+\b", "i like c++ a"))                        # None：+ 后面没有词边界
print("ass" in "class")                                               # True：字面子串
```

**知识点：**字符串与字节（Strings & Bytes）
