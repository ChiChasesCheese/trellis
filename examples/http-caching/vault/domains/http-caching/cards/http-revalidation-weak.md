---
id: http-revalidation-weak
node: reuse.revalidation
type: qa
step: 2
---
## Q
What does the `W/` in `ETag: W/"abc"` promise, and what not?

## A
Weak: the two versions mean the same, but their bytes may differ. Good enough for a page; not for joining parts of a file (range requests), which need a strong one.
