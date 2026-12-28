# Slips in the Chinese that translators noticed

A translator reads every card closely and reports what looks wrong; the report is only a suspicion. Add rows here, check them
against primary sources, mend the card, then redo its English (the hash asks for it).

| card or node | what looks wrong | reported |
|---|---|---|
| `hi-mock-uber-03, hi-mock-uber-08, hi-c-sd-uber-n01` | DynamoDB on-demand writes at $1.25 per million: about $0.625 since November 2024, so the daily costs halve (check the price page) | 2026-12-27 |
| `hft fat-finger, stale-reference-data, PnL cards` | 元 beside $ amounts | 2026-12-27 |
| `pruning-depth-definition` | 取值为 1 或更大的整数（含小数平均值） contradicts itself | 2026-12-27 |
| `k8s-volume-resize-exam` | says the file system grows only after the Pod restarts; online expansion is GA since v1.24 (check) | 2026-12-27 |
| `k8s-probes-beyond` | ties the probe host ban to restricted only; the standards list it under Baseline (check) | 2026-12-27 |
| `k8s-ssa-notes` | the diagram has the HPA doing an apply; it updates replicas through the scale subresource | 2026-12-27 |
| `k8s-traffic-routing-notes, k8s-traffic-distribution-beyond` | topology-aware-hints was replaced by service.kubernetes.io/topology-mode in v1.27 (check) | 2026-12-27 |
| `k8s-pod-container-exam` | asks "can they scale independently?" but wants the answer "must" (the English is right already) | 2026-12-27 |
| `mk-carry-rates-fx-5` | 抛补利率平价(UIP) should be 非抛补 | 2026-12-27 |
| `anki-1787522043912` | 低账面市值比 is glossed as low price-to-book; low P/B is a high book-to-market ratio | 2026-12-27 |
| `qi-execution-microstructure-book-5` | a repriced peg order normally does lose queue priority | 2026-12-27 |
| `qi-execution-impact-3` | under a square-root law cost is concave in inverse time, not convex (check) | 2026-12-27 |
| `qi-backtest-overfitting-multiple-testing-2` | the prop team screens 200 signals, the answer says 5000 | 2026-12-27 |
| `anki-1787522037708` | the -55% Nasdaq figure is from Shumway and Warther (1999), not Shumway (1997) | 2026-12-27 |
| `anki-1787522037768` | Tokyo closes at 15:30 since November 2024; it closes before New York opens, not 进行到一半时 (which quant card: check the domain) | 2026-12-27 |
| `aii-capex-gw-cost` | 7330 ÷ 38 mixes units; ÷ 380 (the English is right) | 2026-12-27 |
| `aii-chain-money-flow-exam` | chips are upstream, not 下游 | 2026-12-27 |
| `aii-dc-financing` | the closing line is reversed: debt outlasting the equipment is the mismatch (aii-valuation-bubble) | 2026-12-27 |
| `aii-china-chips-checkpoints` | says three things, lists four | 2026-12-27 |
| `ail-agents-reliability-compounding-errors` | calls 95%^20 an upper bound; errors can be corrected, so the real rate can be higher | 2026-12-27 |
| `ail-quirks-self-explanation-hint-experiment` | gives 41% / 19% for all worrying hints; Anthropic reported those for the unauthorized-access hint only (check the paper) | 2026-12-27 |
| `tc-numbers-english` | "Three hundred fifty ten thousand" is 3.5 million, the figure is 35 million: three thousand five hundred ten thousand | 2026-12-27 |
| `tc-pace-clarity` | 用沉默填补 should be 填补沉默 (the English is right) | 2026-12-27 |
| `security-signed-key-rotation` | says the overlap should be shorter than the maximum token lifetime; at least that long | 2026-12-27 |
| `runtime-go-http-transport-reuse` | says close or fully read resp.Body; both are needed | 2026-12-27 |
| `delivery-vpc-drawn-once` | says a NAT gateway lives in one AZ; AWS has a regional NAT gateway since late 2025 (check) | 2026-12-27 |
| `tr-triage-bisect-script` | says "one failure doesn't mean bad", then "judge bad on any failure"; should say one pass doesn't mean good | 2026-12-27 |
| `tr-triage-bisect-culprit-finding` | if the environment broke every commit, bisection names the first commit of the batch, not the first point tested | 2026-12-27 |
| `tr-metrics-release-quality-dora` | DORA now puts failed deployment recovery time under throughput, change fail rate and rework rate under instability (check) | 2026-12-27 |
| `tr-triage-build-failures-phases, tr-triage-build-failures-causes-build` | say provisioning an integration fails in the deploy step after a green build; the sources of tr-triage-build-failures-stop-rules say before the build | 2026-12-27 |
| `tr-test-infra-environments-hw-ladder` | "slow to fast" puts the functional simulator before RTL simulation; RTL is normally much slower | 2026-12-27 |
| `tr-test-infra-results-failure` | says CI takes pytest exit code 5 for success; it is non-zero | 2026-12-27 |
| `src-pf-autonomy-metric` | "about three more weeks at the current pace" doesn't fit 20 cases in two weeks: 100 cases take about 8 more weeks, and a 90% lower bound at 95% needs about 200 (compute) | 2026-12-27 |
| `src-software-project-physics` | option B says the date is unchanged and also a week later | 2026-12-27 |
| `src-async-remote, src-working-backwards-pr-faq, src-one-pager-for-leadership, src-design-review-as-reviewer` | the Sources section talks about how the card was made (a 404, "not in the library", how the list was put together): keep only the citation | 2026-12-27 |
| `psy-evidence-power-pose` | 站得到的 is a typo for 站得住的 (the English is right) | 2026-12-27 |
| `psy-self-habit` | the drawing says 平均 66 天, the text 中位数 66 天; the median is right | 2026-12-27 |
| `psy-career-interview-validity` | 各项下调 0.10 到 0.20 doesn't match its table: structured interviews 0.09, work samples 0.21 | 2026-12-27 |
| `psy-judge-simpson` | calls A a 新药; in the 1986 kidney stone data treatment A was open surgery | 2026-12-27 |
| `vcl-wf-say-replay` | says time and random numbers can only go in steps, but its point 4 and vcl-wf-replay-determinism say Date and Math.random are fixed on replay and safe in the workflow (check the docs) | 2026-12-27 |
| `vcl-ts-python-mapping` | a?.b ?? c is not a.b if a else c: TS also gives c when a.b is null, and if a is false for 0 or empty values | 2026-12-27 |
| `vcl-loop-likely-families` | dates the Aced account 2026-06, vcl-loop-known-unknown says 2026-09; a token bucket can let through close to double in one window (full bucket plus refill) | 2026-12-27 |
| `vcl-lessons-d0` | tokens 102k to 61k is about 40% fewer, not 37% (perhaps Vercel's own figure: check) | 2026-12-27 |
| `vcl-obs-runtime-logs` | **早期的行** is nested inside a bold sentence, so the bold breaks (both languages) | 2026-12-27 |

## Settled

- 2026-12-27: all 52 rows from Kafka, the names of the subjects, LLM inference, ML and agentic system design. Checked by three
  agents against sources and by computation, read by the orchestrator; 67 cards, a reading and 9 topic summaries mended. Four suspicions did
  not hold: `judge.prospect.hyperbolic-risk` (only its id is odd), `meta-zgateway-zippydb` (the article does say more than a
  million), `kafka-reliability-lag-timeouts-tuning` and the LoRA card (right as they were).
- The same day: four questions of `AI 测验` that repeated a mended number (116 MB of SRAM, e^90, $1,600, 20% injected). When a source
  card is mended, look for its questions too: notes tagged `from::<card id>`.
