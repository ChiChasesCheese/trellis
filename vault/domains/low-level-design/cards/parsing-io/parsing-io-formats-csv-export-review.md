---
id: parsing-io-formats-csv-export-review
node: parsing-io.formats
type: qa
step: 5
---
## Q
评审里拿到一个导出 CSV 的函数：逐行把字段用逗号拼成一个大字符串再返回。"Spot issues with this code"：你按什么顺序说，每一条配什么测试？

## A
**先说会让数据变错的，再说会被攻击的，最后说规模；每条给一个触发输入和一条修前红修后绿的测试。**

```python
def to_csv_bad(rows):
    out = ""
    for r in rows:
        out += ",".join(str(v) for v in r) + "\n"   # 不加引号；None 变成 "None"；字符串越拼越慢
    return out
```

| 顺序 | 问题 | 触发输入 | 修法 |
|---|---|---|---|
| 1 | 引号 | `a,b`、`say "hi"`、含换行的字段 | `csv.writer`，`"` 写成 `""` |
| 2 | 空与缺失 | `None` 和 `""` | 约定一种写法，并写进测试 |
| 3 | 公式注入 | `=SUM(A1)`、`-5` 字符串 | 前缀 `'` |
| 4 | 编码 | `café` 在表格软件里乱码 | `utf-8-sig`，`newline=""` |
| 5 | 内存 | 百万行 | 边写边流出 |

- **空值**：`None` 写成空字段，`""` 也是空字段，读回来无法区分；要区分就让 `None` 写成 `\N` 之类的约定值，并在读的一侧同样处理。重点是说出"这里丢了信息"
- **注入**：首字符是 `=`、`+`、`-`、`@`、制表符、回车、换行时，表格软件把单元格当公式执行；对不可信的文本在导出时加前缀 `'`。代价：真正以 `-` 开头的文本多了一个字符，数字类型不处理。OWASP 提醒前缀和加引号在 Excel 重新保存再打开后不一定可靠；更稳的做法是整格加引号并以制表符开头，代价是制表符留在数据里，程序化导入时要去掉
- **编码**：Excel 打开无 BOM 的 UTF-8 常把中文变成乱码，`utf-8-sig` 会写入 BOM；小数点的区域差异用 `str(float)` 回避，不要用本地化格式
- **流式**：`writer.writerow` 一行一行写进文件对象，内存里只有一行；返回大字符串则整份数据驻留，还要再拷一次

```python
def _safe(v):
    if v is None: return ""                          # 约定：None 是空字段
    s = str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r", "\n") else s
def write_csv(rows, fp):                             # fp 以 newline="" 打开
    w = csv.writer(fp, lineterminator="\r\n")
    for r in rows:
        w.writerow(_safe(v) if isinstance(v, str) or v is None else v for v in r)
```

三条测试：`[["a,b", 'say "hi"', "l1\nl2"]]` 写出再用 `csv.reader` 读回要完全相等；`[["=SUM(A1)", "-5"]]` 读回是 `["'=SUM(A1)", "'-5"]`，而数字 `-5` 不变；`utf-8-sig` 文件的前三个字节是 `EF BB BF`。

<details class="pt" markdown="1"><summary>追问</summary>

- 用库就够了吗？库解决引号和换行，解决不了空值约定、注入、BOM
- 全角的 `＝` 呢？OWASP 提到某些区域设置会把全角字符也当公式，高风险场景要一并检查

</details>

**知识点：** CSV 与 JSON 的稳健读写（CSV & JSON）、输入输出安全（I/O Safety）、流式处理（Streaming）
