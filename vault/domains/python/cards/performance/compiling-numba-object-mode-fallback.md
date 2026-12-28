---
id: compiling-numba-object-mode-fallback
node: performance.compiling
type: qa
tags: [grown]
---
## Q
用 `@numba.njit` 编译一个操作字符串或自定义类实例的函数，为什么经常直接报错或者反而比纯 Python 还慢？

## A
Numba 的即时编译擅长的是数值类型（整数、浮点数、NumPy 数组等）及其组合，能为它们生成高效的机器码（nopython 模式）。字符串也能编译，但查找、拼出新串这类操作可能比 CPython 自己的实现还慢；字典要用键值类型固定的 `numba.typed.Dict`。一旦传进它不认识的 Python 对象（普通类的实例、普通 `dict` 等），`@njit`（以及 0.59 起默认 nopython 的 `@jit`）会直接报 TypingError 编译失败；只有显式 `@jit(forceobj=True)` 才退回逐个操作 Python 对象的「object 模式」，这时拿不到 JIT 加速，还多一层调度开销，反而更慢。
