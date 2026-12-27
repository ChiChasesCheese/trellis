---
id: http-freshness-max-age
node: reuse.freshness
type: qa
step: 1
---
## Q
A response carries `Cache-Control: max-age=60, s-maxage=600`. How long is it fresh in the browser, and how long at the CDN?

## A
60 seconds in the browser, 600 at the CDN: `s-maxage` counts for shared caches only, and there it wins over `max-age`.
