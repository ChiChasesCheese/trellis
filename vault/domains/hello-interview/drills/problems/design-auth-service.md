---
nodes: [q.auth-service]
tags: [problem]
---
# Drill: Design an authentication and identity service for hundreds of millions of accounts

Design the identity service every product line at a large company shares: sign-up,
password and passkey login, session/token issuance, SSO for third-party applications, and
account recovery. Assume 500M registered accounts, 150M DAU.

**Constraints to state and honor**
- Token verification is on every API request's hot path: target P99 < 10ms with no network
  round trip to a central store.
- A password change or account lockout must be visible in every region immediately — no
  stale-read window where the old credential still works somewhere.
- Refresh-token rotation must make a stolen token detectable, not just harder to use.
- Account recovery must not be an easier attack surface than the login path it's recovering
  access to.

**Grading points**
- Computes cores needed for the password-hashing tier from a stated work factor and peak
  login QPS, instead of picking a hash algorithm without a throughput budget
  ([[hi-sdx-sec-password-hashing]], [[hi-sdx-sec-password-hashing]]).
- Computes token-verification QPS (with internal fan-out) and shows why that number rules
  out a centralized session store as the default hot-path mechanism, choosing stateless JWTs
  instead ([[hi-sdx-auth-load-profiles]],
  [[bagu-api-security-1-jwt-password]]).
- Separates the credential-of-record store from the refresh-token store by their actual
  write-volume gap, and assigns each its own consistency level
  ([[hi-sdx-auth-load-profiles]]).
- Designs refresh-token rotation so reuse of an already-rotated token is detectable and
  revokes the whole token family ([[hi-sdx-sec-refresh-rotation]],
  [[hi-sdx-sec-refresh-rotation]]).
- Defends the login endpoint against credential stuffing with fleet-level signals rather
  than per-account lockout, and can say why lockout alone fails
  ([[hi-sdx-sec-credential-stuffing]], [[hi-sdx-sec-credential-stuffing]]).
- Rotates JWT signing keys through an overlap window in JWKS instead of an instant switch
  ([[hi-sdx-sec-secrets-rotation]], [[hi-sdx-sec-secrets-rotation]]).
- Splits SSO/federation by client type — OIDC for consumer clients, SAML for enterprise
  identity providers — instead of forcing one protocol on every integration
  ([[hi-sdx-auth-oidc-saml]], [[hi-sdx-sec-oauth-oidc]]).
- Can describe account recovery as sitting behind the same rate-limiting and abuse defenses
  as login, not a separate lenient path ([[hi-sdx-sec-account-recovery]],
  [[hi-sdx-sec-account-recovery]]).
- At the 10x evolution question, proposes lazy re-hashing on login to migrate password
  parameters instead of a batch job that would spike the hashing tier
  ([[hi-sdx-auth-lazy-rehash]]).

**Solution**: [[solution-auth-service]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
