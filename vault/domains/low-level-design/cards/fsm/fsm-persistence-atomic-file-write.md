---
id: fsm-persistence-atomic-file-write
node: fsm.persistence
type: qa
step: 6
---
## Q
检查点写成 JSON 文件，写到一半进程被杀，下次启动读到半截内容。怎么写文件才不会出现半截检查点？读的时候还要防什么？

## A
**写临时文件、`fsync`、再 `os.replace`；读时校验，坏了就当没有检查点**

- **直接覆盖的问题**：打开即截断，写到一半被杀，旧检查点已经没了，新的又不完整；
- **三步写法**：同一目录下写临时文件，`flush` 加 `os.fsync` 把内容落盘，再 `os.replace(临时, 正式)`；读者看到的要么是旧文件，要么是新文件；
- **`os.replace` 要求同一文件系统**，所以临时文件放在目标所在的目录，不放 `/tmp`；
- **不 `fsync` 的后果**：断电后文件名在，内容可能是空的；要连“改名这件事”也持久，还要对所在目录再 `fsync` 一次；
- **读也要设防**：JSON 解析失败、缺字段、数值越界，都当作这份检查点不存在，从头开始（或退回你另外留的上一份），不要用一半的数据去恢复。

```python
import json, os, tempfile

def save(path, obj):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path))   # 同目录
    with os.fdopen(fd, "w") as f:
        json.dump(obj, f); f.flush(); os.fsync(f.fileno())  # 内容先落盘
    os.replace(tmp, path)                                    # 原子换名

d = tempfile.mkdtemp(); p = os.path.join(d, "ck.json")
save(p, {"v": 1}); save(p, {"v": 2})
print(open(p).read(), os.listdir(d))                         # {"v": 2} ['ck.json']：没有临时文件残留

open(p, "w").write('{"v":')                                  # 模拟直接覆盖时被杀
try: json.load(open(p))
except json.JSONDecodeError as e: print("半截文件:", e.msg)    # 半截文件: Expecting value
```

**知识点：**持久化与恢复（Persistence & Resume）
