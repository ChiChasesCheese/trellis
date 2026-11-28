---
nodes: [t.idempotency, q.payment]
url: https://stripe.com/blog/idempotency
tags: [canonical, fintech, stripe]
---
# Designing robust and predictable APIs with idempotency (Stripe)

The industry-standard treatment of idempotency keys for money movement —
short, and every payments interviewer has read it.

**Extract on read:**
- Client-generated keys + server-side dedup window.
- Replaying the *stored response* vs re-executing the operation.
- How retries, timeouts, and idempotency compose into an end-to-end guarantee.

Related cards: [[bagu-payment-idempotency-1-key-contract]], [[bagu-payment-idempotency-3-diff-body]], [[bagu-idempotency-design-1-why-natural]]

%% trellis:begin %%
## Source
[Open the original ↗](https://stripe.com/blog/idempotency)

## Archived copy
![[stripe-idempotency-clip]]
%% trellis:end %%
