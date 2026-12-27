---
id: http-variants-vary
node: reuse.variants
type: qa
step: 1
---
## Q
The same URL is sent gzipped or not, depending on the client. What keeps a cache from giving the wrong one?

## A
`Vary: Accept-Encoding`: the cache keys the stored response by that request header too.

`Vary: User-Agent` does the same for thousands of values, and the cache hardly ever hits.
