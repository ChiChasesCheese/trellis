---
id: contextmanager-cm-is-single-use
node: iteration.context-managers
type: qa
source: python-docs
---
## Q
用 `@contextmanager` 创建的上下文管理器实例（如 `cm = my_ctx()`）能不能被两个不同的 `with cm:` 块各用一次？

## A
不能，它是一次性（single-use）的：第一次 `with cm:` 结束后，底层生成器已经跑到 yield 之后的清理代码并耗尽。第二次再 `with cm:` 会重新调用它的 `__enter__()`，但 `__enter__()` 第一次就删掉了保存下来的调用参数，再删一次直接抛 `AttributeError`，还轮不到去碰那个已经耗尽的生成器。要重复使用，需要每次都重新调用工厂函数产生一个新的生成器实例，而不是复用同一个 `cm`。
