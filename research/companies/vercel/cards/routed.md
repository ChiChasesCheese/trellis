# Vercel facts taken out of general cards, to add to vercel cards (check each against its page first)

For `vercel:stack.sandbox` (vcl-sbx-limits-pricing and neighbours), from the ai-eng sandbox fixes (2026-12-15):
- Snapshots expire 30 days after last use by default; the last 1–10 snapshots are retained.
- Idle exposure under the 5-minute default timeout: about $0.0035 for 1 vCPU / 2 GB; the official example row
  30 min / 4 vCPU / 10% CPU = $0.1104 (memory 77% of it).
- Lifecycle event `sandbox.session.expiring` about 1 minute before timeout (not found on a page by the writer: verify).
- AI Gateway credentials inside a sandbox are short-lived per session behind a placeholder `AI_GATEWAY_API_KEY`;
  creating a sandbox fails with 400 if `ai-gateway.vercel.sh` is not allowed by the network policy.
- OIDC claims on forwarded requests; `defineSandboxProxy` defaults to same-project only.
- The fixes for the $1M-challenge findings (snapshot swap, device-mapper block leak).
