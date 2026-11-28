---
nodes: [t.kafka]
url: https://web.archive.org/web/2024/https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying
tags: [canonical]
---
# The Log: What every software engineer should know (Jay Kreps)

The single most influential essay behind Kafka, CDC, and stream processing.
(LinkedIn deleted the original URL; this is the Internet Archive copy.)
Kreps (Kafka's creator) argues the append-only log is the unifying abstraction
for replication, messaging, and derived data.

**Extract on read:**
- Why a log subsumes both messaging and replication (state-machine replication).
- Logs as the source of truth; databases and caches as materialized views.
- How log compaction reconciles "infinite retention" with bounded storage.

Related cards: [[hi-sdx-q-log-vs-broker-queue]], [[hi-c-sd-kafka-x04-commit-timing]], [[hi-c-sd-change-data-capture-y01-debezium-outbox]]

%% trellis:begin %%
## Source
[Open the original ↗](https://web.archive.org/web/2024/https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying)

## Archived copy
![[the-log-jay-kreps-clip]]
%% trellis:end %%
