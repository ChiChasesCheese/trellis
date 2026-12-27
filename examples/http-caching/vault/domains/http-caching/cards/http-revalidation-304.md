---
id: http-revalidation-304
node: reuse.revalidation
type: qa
step: 1
---
## Q
What travels over the network when a stale copy turns out to be unchanged?

## A
The browser asks with `If-None-Match: "<etag>"`. The server answers `304 Not Modified` with headers and no body, and the stored copy is fresh again.

One round trip, no download.
