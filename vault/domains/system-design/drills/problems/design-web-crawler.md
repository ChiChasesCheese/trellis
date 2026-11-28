---
nodes: [q.web-crawler]
tags: [problem]
---
# Drill: Design a polite, distributed web crawler

Design a crawler that discovers and fetches 10 billion pages over a 30-day cycle, starting
from a set of seed URLs, without overwhelming any single site and without getting stuck in
pathological link structures.

**Constraints to state and honor**
- Never exceed a per-host request rate the target site can tolerate; honor robots.txt disallow rules.
- Never re-crawl a URL already seen, and recognize near-duplicate content reached via different URLs.
- Handle sites with effectively infinite link structures (e.g. calendar pages) without burning the whole crawl budget on one host.
- Re-crawl already-fetched pages at a rate proportional to how often they actually change, not a single fixed interval for everyone.

**Grading points**
- Designs a URL frontier that gives both priority ordering and per-host isolation without needing one physical queue per discovered host ([[hi-sdx-fu-crawler-mercator-queues]]).
- Computes why the number of distinct hosts that must be in flight at once, not raw fetch QPS, sets the real machine-count floor under a politeness constraint ([[hi-sdx-fu-crawler-politeness-bounds-scale]]).
- Chooses a Bloom filter for URL-seen deduplication and justifies it by the false-positive/false-negative asymmetry rather than just citing "it saves memory" ([[hi-c-sd-web-crawler-n13-dedup]]).
- Treats URL-level dedup and content-level near-duplicate detection as two separate mechanisms, not one ([[hi-pt-web-crawler-design-9-content-dedup]]).
- Does not treat robots.txt `Crawl-delay` as an authoritative throttle, and explains why with a real standards citation ([[hi-c-sd-web-crawler-n09-robots]]).
- Detects spider traps using both URL pattern similarity and content similarity together, not a single fixed max-depth cutoff ([[hi-pt-web-crawler-design-10-crawler-trap]]).
- Correctly argues that DNS is not the bottleneck at this scale once per-host caching is in place, and doesn't over-engineer it ([[hi-sdx-fu-crawler-dns-not-bottleneck]]).
- Recognizes that no amount of added fetcher capacity can raise the sustainable rate against one popular host, and that scaling further means increasing host breadth, not per-host rate ([[hi-sdx-fu-crawler-politeness-bounds-scale]]).

**Solution**: [[solution-web-crawler]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
