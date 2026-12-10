---
id: alpha-mermaid-1
node: media.mermaid
---
## Q
流程
## A
```mermaid
graph TD
  A[client] --> B{cache}
  B -->|miss| C[(db)]
```

`Map<K, V>` 里的 `<K, V>` 保持原样。
