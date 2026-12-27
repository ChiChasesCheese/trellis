---
id: http-who-shared-cache
node: basics.who
type: qa
step: 1
---
## Q
Why must a response with one user's data not sit in a shared cache?

## A
A shared cache (a CDN, a company proxy) answers many users from one stored copy, so the next user could get the first one's page.

`Cache-Control: private` keeps it in the browser's own cache only.
