---
id: pl-errors-panics-table
node: errors.panics
type: qa
step: 5
---
## Q
C++、Go、Java、Rust、Python 各自如何表示和处理「不可恢复」的错误？取舍是什么？

## A
| 语言 | 选择 | 换来 | 代价 |
|---|---|---|---|
| C++ | 没有独立的 panic：`assert`（失败则 `abort`）和 `std::terminate`（未捕获的异常、从声明不抛异常的 `noexcept` 函数抛出时调用）；进程终止，不保证运行析构 | 机制极简，终止即快速失败；`abort` 之后留下 core dump | `assert` 在定义了 `NDEBUG`（发布构建常用的宏）的构建里被整个删掉，同一个 bug 在测试里崩溃、上线后悄悄继续；没有按线程隔离，终止的是整个进程 |
| Go | `panic` 加 `defer`/`recover`，未捕获则终止整个进程 | 机制简单；框架可在边界 `recover` 保护服务 | 一个 goroutine 的 panic 会拖垮整个进程；`recover` 容易被滥用成异常 |
| Java | 异常体系里的 `Error` 与 `RuntimeException`，没有独立的 panic | 统一机制，可在任意层捕获 | 区分靠约定（不要捕获 `Error`），容易 `catch (Throwable)` 吞掉严重问题 |
| Rust | `panic!` 默认展开，可配置为 abort，按线程终止 | 清理有保证；`abort` 模式更小更快 | 展开增加二进制体积；展开到 `extern "C"` 边界会直接中止进程（1.81 起），要跨界得用 `extern "C-unwind"` |
| Python | `BaseException` 与 `Exception` 两层 | `SystemExit` 等不被 `except Exception` 拦截 | 裸 `except` 会拦住一切，包括 `Ctrl+C` |

逻辑：这五种选择体现了对「crash 的粒度」的态度。C++ 取最粗的一档：直接终止整个进程，也不提供 `recover` 这样的拦截；它把「不可恢复」交给 C 留下的 `assert` 和 `abort`，所以快速失败的纪律完全来自团队约定，而不是语言机制。Go 与 Rust 都认为 panic 是 bug，不是错误处理的一部分，区别在于终止的范围：Rust 默认终止线程，Go 终止进程（任何 goroutine 里没处理的 panic 都会让整个程序退出）；Java 与 Python 更宽松，把严重问题放进同一套异常机制，用类层次区分，靠约定遵守。

选型含义：对长期运行的服务，Go 的「一个 panic 拖垮整个进程」要求你在每个 goroutine 的入口处加 `recover` 保护；Rust 的线程隔离让你可以用线程池隔离风险。
