"""What interview reports ask: the table of concepts a report's words point at, the question bank's counts, and how the
reports are weighed into one frequency per question and concept.

The weighing (scripts/plan_evidence.py writes its result to sources/local/plan/evidence/bank.json, which `load` reads back):

    share(q, c)  = recency- and level-weighted reports of q at company c / all such reports at c
    freq(q)      = sum over company groups g of  w_g * mean over companies c in g of share(q, c)

with groups and weights from the plan config (`targets`), recency a half-life (`half_life_months`), and senior-and-above
reports weighted up. A company's own mix is pulled toward the pooled mix, harder the fewer reports it has.
"""
from __future__ import annotations

import json
from collections import defaultdict
from datetime import date

from . import config

SENIOR = {"SENIOR", "STAFF", "PRINCIPAL", "MANAGER", "SENIOR_MANAGER", "DIRECTOR", "SENIOR_DIRECTOR"}
# what a report's own words say was probed -> concept topics (Chinese and English; lower-case match)
CONCEPTS = {
    "t.idempotency": ["idempot", "exactly once", "exactly-once", "double charg", "duplicate payment", "dedup", "幂等", "重复扣"],
    "t.caching": ["cache", "caching", "redis", "缓存"],
    "t.kafka": ["kafka", "message queue", "queue", "pub/sub", "pubsub", "消息队列"],
    "t.sharding": ["shard", "partition", "分片", "分库"],
    "t.consistent-hashing": ["consistent hash", "一致性哈希"],
    "t.cap": ["consisten", "cap theorem", "replica", "replication", "一致性"],
    "t.contention": ["race condition", "concurren", "lock", "oversell", "contention", "double book", "并发", "超卖"],
    "t.multi-step": ["saga", "two phase", "2pc", "outbox", "distributed transaction", "workflow", "分布式事务"],
    "t.scaling-reads": ["read heavy", "read-heavy", "hot key", "fan-out", "fanout", "feed", "timeline"],
    "t.scaling-writes": ["write heavy", "write-heavy", "high write", "throughput", "batch"],
    "t.realtime": ["websocket", "real time", "real-time", "server-sent", "long poll", "push notification", "实时推送"],
    "t.rdbms": ["sql", "postgres", "mysql", "relational", "transaction", "index"],
    "t.data-modeling": ["schema", "data model", "table", "数据模型"],
    "t.api": ["api design", "rest", "endpoint", "grpc", "pagination", "接口"],
    "t.network": ["load balanc", "dns", "cdn", "tcp", "http"],
    "t.reliability": ["fault", "failure", "retry", "circuit breaker", "availability", "outage", "容错", "重试"],
    "t.numbers": ["estimat", "capacity", "qps", "back of the envelope", "scale", "估算"],
    "t.long-tasks": ["cron", "schedul", "job", "delay", "定时"],
    "t.ranking": ["top k", "top-k", "leaderboard", "ranking", "排行"],
    "t.proximity": ["geo", "location", "nearby", "proximity", "quadtree", "geohash"],
    "t.es": ["search", "elasticsearch", "inverted index", "full text"],
    "t.blobs": ["upload", "s3", "blob", "presigned", "multipart", "chunk", "large file", "大文件"],
    "t.security": ["auth", "oauth", "token", "encrypt", "security", "鉴权"],
    "t.dlock": ["distributed lock", "分布式锁"],
    "t.observability": ["monitor", "alert", "metric", "logging"],
    "t.pay-correctness": ["payment", "psp", "refund", "charge", "支付"],
    "t.pay-ledger": ["ledger", "balance", "wallet", "double entry", "账本", "余额"],
    "t.pay-reconciliation": ["reconcil", "settlement", "对账", "结算"],
    "t.rate-limit": ["rate limit", "throttl", "限流"],
}


def months_ago(d: str) -> float:
    if not d:
        return 24.0
    y, m = int(d[:4]), int(d[5:7])
    t = date.today()
    return max(0.0, (t.year - y) * 12 + t.month - m)


def report_weight(r: dict, half_life: float) -> float:
    w = 0.5 ** (months_ago(r.get("approxAskedOn") or "") / half_life)
    return w * (1.2 if r.get("level") in SENIOR else 1.0)


def source_agreement(a: dict[str, float], b: dict[str, float]) -> dict:
    """Spearman rank correlation of two frequency indexes over the covered topics both contain, plus top-20 overlap."""
    keys = [k for k in a if k in b and not k.startswith("uncovered:")]
    if len(keys) < 3:
        return {"n": len(keys), "rho": 0.0, "top20_overlap": 0}
    ra = {k: i for i, k in enumerate(sorted(keys, key=lambda k: -a[k]))}
    rb = {k: i for i, k in enumerate(sorted(keys, key=lambda k: -b[k]))}
    n = len(keys)
    rho = 1 - 6 * sum((ra[k] - rb[k]) ** 2 for k in keys) / (n * (n * n - 1))
    top = lambda d: {k for k in sorted((k for k in d if not k.startswith("uncovered:")), key=lambda k: -d[k])[:20]}
    return {"n": n, "rho": rho, "top20_overlap": len(top(a) & top(b))}


def group_of(company: str, targets: dict) -> str:
    for g, spec in targets.items():
        if company in spec.get("companies", []):
            return g
    return "others"


SHRINK = 30.0  # pseudo-reports: a company's mix is pulled toward the pooled mix, harder the fewer reports it has


def mixed_index(per_company: dict[str, dict[str, float]], targets: dict) -> tuple[dict[str, float], dict]:
    """per_company[c][key] = weighted reports; returns key -> sum_g w_g * mean_{c in g} share(key, c), where each
    company's share is shrunk toward the pooled share (empirical Bayes): (n_qc + SHRINK * p_q) / (n_c + SHRINK).
    A company with 9 reports then nudges the pooled mix instead of overwriting it."""
    pooled = defaultdict(float)
    for rows in per_company.values():
        for k, v in rows.items():
            pooled[k] += v
    z = sum(pooled.values()) or 1.0
    prior = {k: v / z for k, v in pooled.items()}
    by_group = defaultdict(list)
    for c, rows in per_company.items():
        total = sum(rows.values())
        if total > 0:
            by_group[group_of(c, targets)].append(
                {k: (rows.get(k, 0.0) + SHRINK * p) / (total + SHRINK) for k, p in prior.items()})
    out = defaultdict(float)
    used = {}
    for g, shares in by_group.items():
        w = targets.get(g, {}).get("weight", targets.get("others", {}).get("weight", 0.1))
        used[g] = {"companies": len(shares), "weight": w}
        for s in shares:
            for k, v in s.items():
                out[k] += w * v / len(shares)
    return dict(out), used


def load() -> dict | None:
    """The evidence bank plan_evidence.py wrote, or None before it has run."""
    return json.loads((config.EVIDENCE / "bank.json").read_text(encoding="utf-8")) if (config.EVIDENCE / "bank.json").exists() else None


class WordShares(dict):
    """term -> the share of report descriptions and titles that use it (lower-case substring), worked out when first asked."""

    def __init__(self, texts: list[str]):
        super().__init__()
        self.texts = texts

    def __missing__(self, term: str) -> float:
        share = self[term] = sum(1 for d in self.texts if term in d) / max(1, len(self.texts))
        return share

    def get(self, term: str, default: float = 0.0) -> float:
        return self[term]


def word_shares() -> dict[str, float]:
    """For the terms cards use: how many system-design reports use each. Empty without the question bank."""
    if not config.REPORT_BANK.exists():
        return {}
    bank = json.loads(config.REPORT_BANK.read_text(encoding="utf-8"))
    texts = [(r.get("description") or "").lower() for q in bank
             if q["defaultInterviewType"] in ("SYSTEM_DESIGN", "OBJECT_ORIENTED_DESIGN") for r in q["upvotes"] if r.get("description")]
    return WordShares(texts + [(q["title"] or "").lower() for q in bank])
