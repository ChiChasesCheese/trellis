---
nodes: [q.rate-limiter]
tags: [classic, problem]
---
# Drill: Design a distributed rate limiter

Design rate limiting for a public API platform: per-key quotas, multiple
gateway instances, low added latency.

**Constraints to state and honor**
- 100k req/s across ~20 gateway nodes; p99 added latency budget < 2 ms.
- Quotas per API key and per endpoint; both burst and sustained limits.
- A central store outage must not take the API down.

**Grading points**
- Algorithm choice and memory cost per key ([[bagu-rate-limit-algorithms-1-four-algorithms]], [[hi-c-sd-distributed-rate-limiter-n06-window-algorithms]], [[hi-sdx-fu-rl-three-layers-and-algorithms]], [[hi-sdx-fu-rl-three-layers-and-algorithms]]).
- Local vs centralized enforcement; sync interval vs accuracy trade ([[bagu-distributed-limit-1-redis-lua-quota]], [[hi-sdx-rl-local-first]], [[hi-sdx-rl-check-volume]]).
- Fail-open vs fail-closed when the counter store is down ([[hi-sdx-rl-layer-failure]]).
- Per-key limits alone don't protect the backend — the multi-layer quota model ([[hi-sdx-fu-rl-three-layers-and-algorithms]]).
- What you return on reject and why ([[hi-pt-distributed-rate-limiter-10-multi-rule]]).
- Clock skew effects on window boundaries ([[hi-sdx-fd-timeout-cannot-prove-death]]).
- A single hot key overloading one shard, and why more shards don't fix it ([[hi-sdx-fu-rl-single-key-local-cap]]).

**Solution**: [[solution-rate-limiter]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
