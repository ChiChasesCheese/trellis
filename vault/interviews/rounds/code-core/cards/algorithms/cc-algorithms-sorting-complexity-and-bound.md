---
id: cc-algorithms-sorting-complexity-and-bound
node: algorithms.sorting-and-noisy-comparison
type: qa
step: 1
---
## Q
"Insertion sort is O(n²). How do you get below n²? What is quicksort's worst case?" Answer each in one breath.

## A
**Claim first, then the count, then check n = 8.**

- **Why insertion sort is quadratic.** Each swap removes exactly one inversion (a pair out of order). A reversed array has n(n-1)/2 inversions (28 for n = 8), a random one about n(n-1)/4 (14, checked over all 8! orders), a sorted one 0, so about n steps.
- **Below n²: merge sort.** Split, sort halves, merge. T(n) = 2T(n/2) + O(n): log2 n levels, each at most n comparisons. For n = 8: 3 levels, at most 17 comparisons (n log2 n - n + 1). Heap sort is also O(n log n); quicksort only on average.
- **Quicksort worst case O(n²).** The pivot is always the smallest or largest. First-element pivot on sorted input does (n-1) + (n-2) + ... = n(n-1)/2 comparisons.
- **Fixes:** random pivot, median of three, or introsort (fall back to heap sort when recursion gets deep).

```mermaid
flowchart TD
  A["8 items"] --> B["split 4 + 4"]
  B --> C["split 2 + 2"]
  C --> D["split 1 + 1"]
  D --> E["merge <= 8 each"]
```

**Staff level.**
- Insertion sort costs n plus the inversions, so it wins on nearly sorted or tiny inputs; real sorts finish short runs with it.
- With a first-element pivot, sorted or reversed input, which real data often is, triggers the worst case. A random pivot needs astronomically bad luck.

## Q zh
"插入排序是 O(n²)，怎么做到比 n² 更快？快排最坏情况是什么？" 每问一口气答完。

## A zh
**先说结论，再给计数，最后用 n = 8 验算。**

- **插入排序为什么是平方。** 每次交换恰好消掉一个逆序对（一对顺序反了的元素）。倒序数组有 n(n-1)/2 个逆序对（n = 8 时 28），随机数组约 n(n-1)/4（14，对 8! 种排列全部验证过），已排好的为 0，约 n 步。
- **比 n² 快：归并排序。** 切两半，各自排好，再合并。T(n) = 2T(n/2) + O(n)：log2 n 层，每层最多 n 次比较。n = 8：3 层，最多 17 次比较（n log2 n - n + 1）。堆排序也是 O(n log n)；快排只是平均如此。
- **快排最坏 O(n²)。** 枢轴总是最小或最大。对已排序数组取第一个元素当枢轴，比较 (n-1) + (n-2) + ... = n(n-1)/2 次。
- **对策：** 随机枢轴、三数取中，或 introsort（递归太深就换堆排序）。

```mermaid
flowchart TD
  A["8 items"] --> B["split 4 + 4"]
  B --> C["split 2 + 2"]
  C --> D["split 1 + 1"]
  D --> E["merge <= 8 each"]
```

**Staff 层。**
- 插入排序的代价是 n 加逆序对数，所以在近乎有序或很小的输入上最快；真实的排序库用它收尾短区间。
- 取第一个元素当枢轴时，已排序或倒序的输入（真实数据常如此）就触发最坏情况；随机枢轴要运气极差才会遇到。
