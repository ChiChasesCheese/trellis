---
id: http-freshness-heuristic
node: reuse.freshness
type: qa
step: 2
---
## Q
The server sends `Last-Modified` but nothing about freshness. May a cache still reuse the response without asking?

## A
Yes. It may guess a lifetime; a common guess is 10% of the time since `Last-Modified`.

That is why a page changed yesterday can look old today although nobody asked for caching. Say what you want: send `Cache-Control`.
