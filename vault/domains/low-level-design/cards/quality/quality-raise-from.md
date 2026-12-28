---
id: quality-raise-from
node: quality.errors
type: qa
step: 6
---
## Q
```python
try:
    row = parse_row(line)
except ValueError:
    raise RowFormatError(line)
```
把底层的 `ValueError` 包装成一个更贴合业务语义的 `RowFormatError` 之后重新抛出，这样写丢了什么信息？怎么补上？

## A
原始异常没有丢：Python 会自动把它挂在新异常的 `__context__` 上，traceback 里两段都有，中间写着 “During handling of the above exception, another exception occurred”。丢的是因果关系：读的人分不清这是有意的包装，还是处理 `ValueError` 时又撞上了另一个 bug。

```python
try:
    row = parse_row(line)
except ValueError as exc:
    raise RowFormatError(line) from exc
```
`raise ... from exc` 会把原始异常挂在新异常的 `__cause__` 属性上，traceback 中间那句变成 “The above exception was the direct cause of the following exception”，明确说出 `ValueError` 就是根因。如果确实想彻底隐藏底层细节（比如避免把内部实现暴露给 API 调用方）,可以显式写 `raise RowFormatError(line) from None`,告诉 Python 这是故意为之,而不是忘了带上 `from`。
