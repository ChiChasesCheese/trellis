"""Build SKILL_MAP.md from the leaf data. Run: uv run --with pyyaml python skillmap_build.py"""
import os, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
import leaves as LV, data5
LEAVES = LV.LEAVES
OUT = os.path.join(os.path.dirname(__file__), "..", "SKILL_MAP.md")

AREAS = [
 ("F", "Foundations for a backend engineer: how an LLM call works"), ("T", "Tool calling and the agent loop"),
 ("C", "Context engineering and skills"), ("M", "MCP"), ("S", "Sandboxed execution and isolation"),
 ("D", "Durable execution and workflows"), ("R", "Retrieval over code, logs and docs"), ("E", "Evals for agents"),
 ("G", "Guardrails, prompt injection and authority"), ("O", "Observability, cost, latency, gateway"),
 ("I", "Incident investigation"), ("K", "AI code review and coding agents"), ("B", "Builds, deployments, release"),
 ("N", "Web runtime: serverless, CDN, DNS, rendering"), ("U", "Streaming, chat surfaces, generative UI"),
 ("Q", "Product sense for AI features"), ("P", "Python practical coding"), ("TS", "TypeScript reading (low weight)"),
 ("V", "Vercel facts"), ("Y", "System design problems"), ("H", "Behavioural (low weight)"),
]
AN = dict(AREAS)
ST = ["covered", "thin", "missing"]
def tally(ls):
    c = collections.Counter(l.status for l in ls)
    return [c[s] for s in ST]
tot_w = sum(l.w for l in LEAVES)
cov, thin, mis = tally(LEAVES)
o = []
P = o.append
P("# Vercel · Software Engineer, Vercel Agent (NYC): skill map")
P("")
P("Local research, gitignored, never commit. Built 2026-12-15 from the job posting (`catalog/raw/official_jd.md`), the three sibling postings, Vercel's own docs and blog posts (list at the end; every page read on 2026-12-15), `catalog/CATALOG.md` for what is known about the loop, and the trellis vault (14,159 indexed cards). Tables below are computed by `tools/skillmap_build.py`, not by hand.")
P("")
P("## How to read this")
P("")
P("- **A leaf is a question an interviewer could ask**, followed by what a strong answer must contain, one line each. It is not a topic label. Chi is a backend engineer, not an ML researcher: every leaf lists `requires` (leaves that teach the terms it uses), and the file is ordered so each leaf comes after what it requires (a script checks this).")
P("- **Weight 1-5** = how likely it is asked x how central it is to this role. Chi's scope sets the weights: practical coding, system design and product sense high; behavioural low; TypeScript syntax low (he codes in Python), but AI SDK concepts stay.")
P("- **Status** (judged by reading the candidate cards, see the last section for how): **covered** = at least two cards that teach the answer; **thin** = one card or only a part; **missing** = no card found. Each non-covered leaf says why it is thin or missing.")
P("- **Cards**: up to ten card ids (`domain:id`); domains are the vault folder names (`ai-eng`, `ai-dev`, `ai-literacy`, `llm-inference`, `ml-system-design`, `system-design`, `low-level-design`, `bagu`, `python`, `code-core`, `cdn-content`, `k8s`, `test-release`, `sr-craft`, `payments`, `narrative`, `career`).")
P("- **Home**: for thin and missing leaves, the existing node (`domain:node.id`) new cards belong to; `vercel:` nodes are proposed (Vercel-only knowledge: products, the team, the loop). No new domain is proposed beyond `vercel`.")
P("- **Evidence**: `JD Dn/Rn/Bn` = a line of the Vercel Agent posting (table in section 2); source tags (`agent-pr`, `sbx-fw`, ...) are in the Sources list; `CATALOG` = `catalog/CATALOG.md`; `inference` = my reasoning, not a source.")
P("")
P("## 1 · Summary")
P("")
P(f"**{len(LEAVES)} leaves**, total weight **{tot_w}**. Covered **{cov}**, thin **{thin}**, missing **{mis}**.")
P("")
P("| Weight | Covered | Thin | Missing | Leaves | Weight sum |")
P("|---|---|---|---|---|---|")
for w in (5, 4, 3, 2):
    ls = [l for l in LEAVES if l.w == w]
    a, b, c = tally(ls)
    P(f"| {w} | {a} | {b} | {c} | {len(ls)} | {sum(l.w for l in ls)} |")
P(f"| **all** | **{cov}** | **{thin}** | **{mis}** | **{len(LEAVES)}** | **{tot_w}** |")
P("")
P("By area:")
P("")
P("| Area | Leaves | Weight | Covered | Thin | Missing | Weight still uncovered (thin + missing) |")
P("|---|---|---|---|---|---|---|")
for k, name in AREAS:
    ls = [l for l in LEAVES if l.area == k]
    if not ls: continue
    a, b, c = tally(ls)
    unc = sum(l.w for l in ls if l.status != "covered")
    P(f"| {k} {name} | {len(ls)} | {sum(l.w for l in ls)} | {a} | {b} | {c} | {unc} |")
P("")
srt = sorted(LEAVES, key=lambda l: -l.w)
acc = 0; cut = []
for l in srt:
    cut.append(l); acc += l.w
    if acc >= 0.8 * tot_w: break
ca, cb, cc = tally(cut)
P(f"**80/20 cut.** The smallest set of leaves, taken heaviest first, that carries 80% of the weight ({acc} of {tot_w}) is **{len(cut)} leaves**: covered {ca}, thin {cb}, missing {cc}. The weight-5 leaves alone are {sum(1 for l in LEAVES if l.w == 5)} leaves carrying {sum(l.w for l in LEAVES if l.w == 5)}.")
P("")
def est(l):
    if l.status == "covered": return 0
    if l.status == "missing": return 4 if l.w == 5 else 3 if l.w == 4 else 2
    return 3 if l.w == 5 else 2
need = collections.Counter(); needcut = 0
for l in LEAVES:
    d = l.home.split(":")[0] if l.home != "—" else None
    if d: need[d] += est(l)
for l in cut:
    needcut += est(l)
exist = set(); 
for l in cut:
    if l.status != "covered": exist.update(l.cards)
P(f"- **Existing cards to study** (cited on thin leaves in the cut): {len(exist)} cards; across all leaves {len({c for l in LEAVES for c in l.cards})} distinct cards are cited.")
P(f"- **New cards to write** (estimate: missing leaf 4 cards at weight 5, 3 at weight 4, 2 below; thin leaf 3 at weight 5, 2 below): **{needcut}** for the cut, **{sum(need.values())}** for every leaf.")
P("- New cards by home domain: " + ", ".join(f"{d} {n}" for d, n in need.most_common()) + ".")
P("")
P("## 2 · Job posting, line by line")
P("")
P("Every duty and requirement of the Vercel Agent posting and the leaves that answer it. A gap is stated in the last column.")
P("")
P("| JD line | Leaves | Gap or caveat |")
P("|---|---|---|")
ids = {l.id for l in LEAVES}
for line, ls, gap in data5.JD:
    for x in ls: assert x in ids, x
    P(f"| {line} | {', '.join(ls) if ls else '—'} | {gap or '—'} |")
P("")
P("Sibling postings read for context (not this role): **Agentic Infrastructure** (AWS, Terraform, DynamoDB, build and deploy services at millions of builds a day, on-call) maps to B1, B2, Y12 and N-area only; Terraform, DynamoDB and AWS are gaps. **Agent Auth** (OAuth 2.x, OIDC, scoped time-bound agent credentials) maps to G3 only, which is thin. **AI Gateway** (rate limits, failover, caching, unified billing) maps to O4 and Y8, both covered.")
P("")
P("Reported question families (`catalog/CATALOG.md`) and the leaves that prepare each:")
P("")
P("| CATALOG family | Leaves |")
P("|---|---|")
for fam, ls in data5.CAT:
    for x in ls: assert x in ids, x
    P(f"| {fam} | {', '.join(ls)} |")
P("")
P("## 3 · The 80/20 cut in study order")
P("")
P("Heaviest leaves first, within a weight in file order (which respects `requires`). Existing cards to review are on the leaf; new-card needs are in section 6.")
P("")
P("| Leaf | W | Status | Question (short) |")
P("|---|---|---|---|")
order = {l.id: i for i, l in enumerate(LEAVES)}
for l in sorted(cut, key=lambda l: (-l.w, order[l.id])):
    P(f"| {l.id} | {l.w} | {l.status} | {l.q[:110]}{'…' if len(l.q) > 110 else ''} |")
P("")
P("Reading order for a one-week sprint should follow the file order below, not this table, because later leaves need earlier ones; this table says what to protect if time runs out.")
P("")
P("## 4 · Full taxonomy")
P("")
cur = None
for l in LEAVES:
    if l.area != cur:
        cur = l.area
        P(f"### {cur} · {AN[cur]}")
        P("")
    P(f"#### {l.id} · {l.q}")
    P("")
    P(f"**W{l.w} · {l.status}**" + (f" · requires {', '.join(l.req)}" if l.req else " · requires nothing"))
    P("")
    P("A strong answer contains:")
    for p in l.pts: P(f"- {p}")
    P("")
    P(f"- **Cards:** " + (" ".join(f"`{c}`" for c in l.cards) if l.cards else "none"))
    P(f"- **Status reason:** {l.why}")
    if getattr(l, "gaps", None):
        P("- **Still to teach** (no card teaches these points; *mentioned* = named without the why or how):")
        for verdict, point in l.gaps:
            P(f"  - *{verdict}*: {point}")
    if getattr(l, "problems", None):
        P("- **Card problems:** " + "; ".join(f"`{x['card']}`: {x['problem']}" for x in l.problems))
    if l.home != "—": P(f"- **Home:** `{l.home}`")
    if l.note: P(f"- **Note:** {l.note}")
    P(f"- **Evidence:** {l.ev}")
    P("")
P("## 5 · Proposed new nodes")
P("")
vn = collections.defaultdict(list)
other_new = collections.defaultdict(list)
for l in LEAVES:
    if l.home.startswith("vercel:"): vn[l.home].append(l.id)
P("`vercel` domain nodes (Vercel-only knowledge; not yet in a skeleton):")
P("")
P("| Node | Leaves |")
P("|---|---|")
for k in sorted(vn): P(f"| `{k}` | {', '.join(vn[k])} |")
P("")
P("Homes in existing domains, counted by node (where new cards for thin and missing leaves go):")
P("")
hc = collections.defaultdict(list)
for l in LEAVES:
    if l.home not in ("—",) and not l.home.startswith("vercel:"): hc[l.home].append(l.id)
P("| Node | Leaves |")
P("|---|---|")
for k in sorted(hc): P(f"| `{k}` | {', '.join(hc[k])} |")
P("")
P("Two existing nodes would need a new child because no leaf of theirs fits: `ai-eng:t03` (retrieval over logs and metrics, R4) and `ai-eng:t05` (evaluating review and investigation agents, E4, E5). Use `ai-eng:t03.rag-pipeline-ingestion-chunking-indexing-retriev` and `ai-eng:t05.agent-evals-trajectory-tool-calls-end-state-chec` as the parent leaves until Chi decides; no new deck is proposed.")
P("")
P("## 6 · Notes for card writing")
P("")
P("- Chi's own stories fit: payments idempotency, unknown outcome and reconciliation answer D3, T7, P5 and the 'what if the summary lost a field' follow-ups; his AI products (AikiCard on Next.js and Vercel, trellis) answer H1.")
P("- Vercel-only cards (V1-V6, B1, N2, S2-S6 facts) must carry the page and the date read; docs are in public beta and change.")
P("- Write new cards at the question level of the leaf and keep the leaf's points as the answer skeleton; do not copy Vercel marketing wording.")
P("- Cards for T4, M3, P3, P4, P10, T12 are Python code exercises: each needs a runnable reference and a test, like the LC-Project cards.")
P("")
P("## 7 · What the public sources do not say, and what I could not check")
P("")
for u in data5.UNKNOWN: P(f"- {u}")
P("")
P("## Sources (all read 2026-12-15; confidence high = official page or first-hand post)")
P("")
for k, u, t, c in data5.SOURCES: P(f"- `{k}` [{t}]({u.split(' ')[0]}) ({c})")
P("")
open(OUT, "w").write("\n".join(o))
print(len(LEAVES), "leaves", cov, thin, mis, "cut", len(cut), "lines", len(o))
