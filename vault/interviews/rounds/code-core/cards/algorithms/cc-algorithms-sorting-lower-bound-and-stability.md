---
id: cc-algorithms-sorting-lower-bound-and-stability
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 2
---
## Q
"Can anything sort faster than n log n? Design a sort slower than n². Which sorts are stable, and why does it matter?"

## A
**Lower bound by counting orderings, then the way round it.**

- **Bound.** A comparison sort must tell n! orderings apart. Each comparison has two outcomes, so k comparisons separate at most 2^k orderings. Need 2^k >= n!, so k >= log2(n!) ≈ n log2 n. For n = 8: log2(40,320) = 15.3, so at least 16 comparisons; merge sort uses 17.
- **Beating it** means not comparing. Counting sort is O(n + k) for integer keys in 0..k-1; radix sort is O(d(n + k)) for d digits. The bound counts comparisons, so it does not apply.
- **Slower than n²: bogosort.** Shuffle, check, repeat. For distinct items the expected number of shuffles is n!, each O(n) to check. n = 10 is already 3,628,800 shuffles.
- **Stability** means equal keys keep their input order. Merge sort and insertion sort are stable; quicksort and heap sort are not.

```mermaid
flowchart TD
  A["n! orders"] --> B["2 results each"]
  B --> C["k steps: 2^k max"]
  C --> D["need 2^k >= n!"]
  D --> E["k >= log2 n!"]
  E --> F["about n log n"]
```

**Staff level.**
- Stability matters for a second sort key: sort by name, then stably by city, and each city stays in name order. With an unstable sort the name order inside a city is lost.
- Counting sort pays O(k) memory; with a huge key range (64-bit ids) it loses to a comparison sort.

## Q zh
"有没有比 n log n 更快的排序？设计一个比 n² 还慢的排序。哪些排序是稳定的，为什么重要？"

## A zh
**用排列数算下界，再说绕过它的办法。**

- **下界。** 比较排序要分辨 n! 种顺序。每次比较两种结果，k 次最多分出 2^k 种。要 2^k >= n!，即 k >= log2(n!) ≈ n log2 n。n = 8：log2(40,320) = 15.3，至少 16 次比较；归并排序用 17 次。
- **绕过它**就是不比较。计数排序对 0..k-1 的整数键是 O(n + k)；基数排序对 d 位数是 O(d(n + k))。下界数的是比较次数，对它们不适用。
- **比 n² 慢：bogosort。** 打乱、检查、重复。元素互异时期望打乱 n! 次，每次检查 O(n)。n = 10 就是 3,628,800 次。
- **稳定性**指相等的键保持输入顺序。归并和插入排序稳定，快排和堆排序不稳定。

```mermaid
flowchart TD
  A["n! orders"] --> B["2 results each"]
  B --> C["k steps: 2^k max"]
  C --> D["need 2^k >= n!"]
  D --> E["k >= log2 n!"]
  E --> F["about n log n"]
```

**Staff 层。**
- 稳定性在按第二个键再排时才要紧：先按名字排，再稳定地按城市排，每个城市内仍按名字有序。不稳定的排序会丢掉城市内的名字顺序。
- 计数排序要 O(k) 内存；键范围很大（64 位 id）时不如比较排序。
