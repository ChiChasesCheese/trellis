---
title: Millennium · HackerRank 模拟题
tags:
  - company/millennium
---

# HackerRank 模拟题

每道题一个文件：开头是题面、分阶段的做法和要点，中间是参考答案，后面是测试。一个阶段对应一个或几个测试，按阶段顺序做。

## 模拟卷的结构（6 题）

| 题号 | 类型 | 可选语言 |
|---|---|---|
| Q1 | DevOps | 在 Ubuntu 机器上操作，有 sudo |
| Q2 | 编程 | 14 种，含 Python 3、Java、C++、Go |
| Q3–Q4 | 编程 | 只有 Python 3 |
| Q5–Q6 | 编程 | C++、C++14、C++20、Java 8、Python 3 |

## 考场环境

| 项 | 值 |
|---|---|
| Python 3 | 3.14.2，时限 10 秒，内存 512 MB |
| Java 8 | OpenJDK 8u472，时限 4 秒 |
| C++ | G++ 8.3.0，时限 2 秒 |
| DevOps 题的机器 | Ubuntu 24.04 LTS |

## 怎么跑

第一次先在本目录执行 `uv sync`（Python 3.14 加 pytest）。DevOps 题的测试在 Docker 的 Ubuntu 24.04 容器里执行，第一次会花一分钟左右装软件包，之后两三秒。

```bash
uv run pytest                                   # 所有题的参考答案
uv run pytest q1_devops_hello_puppet.py         # 一道题
ANSWER=work/hellopuppet.pp uv run pytest q1_devops_hello_puppet.py   # 测自己写的
```

自己写的文件放 `work/`，这个目录不进 git。

## 题目

| 文件 | 类型 | 题 | 目标用时 |
|---|---|---|---|
| `q1_devops_hello_puppet.py` | DevOps | Hello Puppet：写一个 manifest，执行后生成指定内容的文件 | 10 分钟 |
