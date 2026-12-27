---
id: boundaries
node: basics.code
type: qa
---
## Q
**边界｜Boundaries** 短语和代码行在边界上怎么处理？

## A
- 一二三四五六七八九十一二三四五六七八九十一二三四，说明甲
- 一二三四五六七八九十一二三四五六七八九十一二三四五，说明乙
- 一二三四五六七八九十一二三四五六七八九十一二三四五六七八，说明丙

```python
def fits(a, b):
    c = compute(a, b)  # 12345678901234567
    d = compute(a, b)  # 123456789012345678901234567
    return c, d
```
