# claims t04 (card id | claim | basis)

aiq-rag-problem | prefill FLOPs ≈ 2·params·tokens: 70B × 1e5 tok = 1.4e16; × 4e3 = 5.6e14; ratio 25 | python3, standard approx
aiq-chunking-strategies | overlap 64 on 512 → 512/448 ≈ 1.14 | python3
aiq-chunk-context | 8k-token doc, 40 chunks of ~200 tok: uncached 320k input tok; cached ~8k + 40×200 = 16k full-price tok | python3; cache-read discount stated qualitatively
aiq-dense-retrieval | 1M × 1024 × 4 B = 4.1 GB, FP16 2.0 GB | python3
aiq-dense-retrieval | HNSW knobs M, efSearch; filtered ANN pitfalls | standard knowledge
aiq-embedding-vs-bm25 | BM25 formula, k1 1.2–2, b 0.75 | standard (Robertson); SPLADE is learned sparse | standard knowledge
aiq-hybrid-rerank | RRF constant 60; X 1/61+1/63=0.0323, Y 2/62=0.0323 | python3; Cormack et al. default
aiq-hybrid-rerank | cross-encoder 50×300 tok ≈ 15k tok, "tens to hundreds of ms batched on GPU" | rough, hardware dependent
aiq-retrieval-metrics | [1,0,1,0,0], 3 relevant: recall .67, P .4, MRR 1, NDCG .70 | python3
aiq-workflow-vs-agent | 0.95^10 = 0.60 | python3
aiq-agent-loop | n(n+1)/2·t = 315k for n=20,t=1500 | python3
aiq-tool-anatomy | 50 tools × 300 tok = 15k | arithmetic; per-tool size is illustrative
aiq-standard-tool-interface | MCP: JSON-RPC 2.0, stdio and HTTP transports, tools/resources/prompts | MCP spec as of 2025; transports named generally
aiq-multi-agent-when | multi-agent research systems ~15x chat tokens | Anthropic engineering post on its research system (mid-2025); LEAST SURE of exact number
aiq-graphrag-how | entity extraction, community detection, community summaries, local/global search; LazyGraphRAG defers LLM work | Microsoft GraphRAG; LazyGraphRAG detail LEAST SURE
aiq-self-rag-crag | reflection tokens [Retrieve] [Relevant] [Supported]; CRAG 3 actions with web search | Self-RAG and CRAG papers, as described in the source chapter; token names simplified
aiq-agent-eval-layers | 0.9^8 = 0.43; Wilson 95% CI 8/10 → [0.49,0.94], 80/100 → [0.71,0.87]; pass@k vs pass^k | python3
aiq-agent-cost-accumulation | 1500 × 210 = 315k; no-history variant 20×1500 = 30k | python3
aiq-agent-finops | 0.8×0.1+0.2×1 = 0.28 | python3; 1/10 price ratio is illustrative
aiq-lethal-trifecta | private data + untrusted content + external comms; markdown-image exfil example | Simon Willison's framing (2025); well documented exploit class
