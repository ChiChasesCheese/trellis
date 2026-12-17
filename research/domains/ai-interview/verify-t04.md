# verify t04 (card id | problem | fix)

aiq-self-rag-crag | reflection tokens named [Relevant]/[Supported] (not the paper's names); [IsUse] missing | now [Retrieve] [IsRel] [IsSup] [IsUse]; CRAG three-way split (Correct / Incorrect / Ambiguous -> refine / web search / both) checked, correct
aiq-standard-tool-interface | transports "stdio + 远程常用 HTTP" loose | stdio and Streamable HTTP (single endpoint, POST, JSON or SSE reply; replaced HTTP+SSE), checked on the MCP spec pages
aiq-graphrag-how | LazyGraphRAG described vaguely ("抽取放到查询时") | index without LLM summaries (lightweight NLP), LLM work deferred to query time; index cost ~ vector RAG, per-query cost higher (Microsoft blog)
aiq-hybrid-rerank | latency range "几十到几百毫秒" unqualified; "重排之后 recall 不会上升" loose (recall@k of the final cut can rise) | small reranker tens of ms, large hundreds, measure on own hardware; rerank cannot recover documents the first stage missed
aiq-rag-triage | "一半以上的幻觉工单是检索问题" unsupported statistic | softened to "很大一部分", classify first

## Checked and unchanged
RRF 1/61+1/63=0.03227, 2/62=0.03226; Wilson 8/10 [0.490,0.943], 80/100 [0.711,0.867]; 0.9^8=0.430; 0.95^10=0.599; 1500x210=315k; 70B prefill 1.4e16 vs 5.6e14 (25x); 1M x 1024 x 4B=4.1GB; NDCG 1.5/2.13=0.70; 0.8x0.1+0.2=0.28; 512/448=1.14; 50x300=15k; contextual retrieval 320k vs ~16k. pass@k vs pass^k definitions correct.
Multi-agent ~15x chat tokens kept (orchestrator confirmed).

## Weakened or removed claims
- "一半以上" statistic in aiq-rag-triage (weakened).
- Cross-encoder latency stated as hardware dependent, not a fixed range.
No missing question parts found; Staff layers all add arithmetic/failure modes; no duplicates, order and step numbering consistent.
