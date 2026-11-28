---
nodes: [q.notification]
tags: [problem]
---
# Drill: Design a multi-channel notification system

Design a notification system that fans out push (APNs/FCM), SMS (Twilio-class) and email
(SendGrid-class) notifications to 500M DAU, triggered both by synchronous business-service
calls and by async event streams. It must respect per-type channel preferences and
per-user quiet hours, and must never let a marketing blast delay an OTP.

**Constraints to state and honor**
- 500M DAU, ~5 notifications/user/day → ~2.5B/day, average QPS ≈ 28,935, peak (×4) ≈ 115,741.
- Transactional notifications (OTP, security alerts): P99 < 5s end to end. Marketing
  notifications: no hard latency SLA, minutes to hours for a full campaign is acceptable.
- SMS is the scarcest channel: a long code is limited to 1 message/second, a short code to
  100/second (Twilio-documented).
- At-least-once delivery from every retry path (client, queue, provider); the same logical
  notification must never be double-sent because of a retry on our side.

**Grading points**
- Separates transactional and marketing traffic into physically independent queues and
  worker pools (not a priority field on one shared queue) and can quantify why a shared
  queue fails the OTP SLA ([[hi-c-sd-notification-system-x01-burst-math]]).
- Models preferences as a (notificationType, channel) matrix rather than a single
  per-user channel toggle ([[hi-sdx-notif-pref-matrix]]).
- Uses a business-meaningful `sourceEventId` as the idempotency key, generated once per
  triggering event and reused across retries, not minted fresh per HTTP call
  ([[hi-x-idempotency-keys-1-mechanism]], [[bagu-payment-idempotency-1-key-contract]]).
- Sizes the dedup retention window from the longest documented downstream retry/queue
  window rather than picking an arbitrary duration
  ([[hi-sdx-notif-dedup-window]], [[bagu-payment-idempotency-3-diff-body]]).
- Batches high-volume, mergeable notification types (likes, follows) into windowed digests
  and can compute the reduction factor, while keeping transactional types un-digested
  ([[hi-sdx-fu-notif-digest-reduction]]).
- Normalizes each provider's error codes behind a unified channel-adapter interface with
  per-provider rate limiters and circuit breakers, and fails over to a backup provider
  without business logic knowing ([[hi-sdx-fu-notif-provider-adapter-breaker]]).
- States an asymmetric degradation plan when the preference/quiet-hours service is down:
  transactional sends proceed on defaults, marketing sends defer
  ([[hi-c-sd-notification-system-n08-hld-preferences]]).
- Identifies that at 10x scale the SMS channel's provider-side rate limits become the
  bottleneck before compute or storage do, and proposes multi-provider, region-sharded
  pooling as the fix ([[hi-sdx-notif-sms-quota-10x]]).

**Solution**: [[solution-notification-system]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
