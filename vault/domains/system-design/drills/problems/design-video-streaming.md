---
nodes: [q.youtube]
tags: [problem]
---
# Drill: Design a video-on-demand streaming platform like YouTube

Design the upload, transcoding and playback distribution paths for a UGC video platform:
creators upload videos of arbitrary length, the system produces an adaptive bitrate
ladder, and viewers around the world stream with a low startup delay and few stalls.

**Constraints to state and honor**
- 500 hours of video uploaded per minute platform-wide; 150M DAU averaging 40 minutes of
  watch time per day.
- Peak concurrent viewers reach roughly 12.5M, at an average blended bitrate of 3 Mbps.
- Never lose a confirmed upload's master file, even though the playback path may serve
  stale or partially-ready renditions during processing.
- Live streaming, search, recommendations and DRM key management are out of scope.

**Grading points**
- Models a Video as owning multiple independent VideoAsset (rendition) records rather
  than fixed fields, so partially-ready renditions can be published incrementally ([[hi-sdx-yt-video-asset-model]]).
- Splits the transcode pipeline into a DAG of independent per-rendition jobs so one
  rendition's failure doesn't block or invalidate the others ([[hi-sdx-fu-video-transcode-dag]]).
- Computes the bitrate-ladder storage amplification (~6.1x the master) and derives a
  tiered/long-tail transcoding policy from it rather than transcoding every upload into
  the full ladder ([[hi-sdx-yt-tiered-transcode]], [[hi-sdx-yt-tiered-transcode]]).
- Computes peak playback egress bandwidth and explains why it rules out serving playback
  directly from an origin data center, requiring CDN edge distribution ([[hi-c-sd-youtube-b01-bandwidth-estimate]]).
- Argues per-title vs. per-shot encoding as a real cost/benefit trade-off, not just "use
  a smarter codec" ([[hi-sdx-fu-video-per-title-vs-per-shot]]).
- Justifies a hybrid CDN strategy (self-operated edge network for head-of-catalog traffic,
  third-party CDN for long tail) with the economics behind each choice ([[hi-sdx-yt-cdn-build-vs-buy]]).
- Designs a client ABR policy that treats startup and steady-state playback as separate
  problems with different selection logic ([[hi-sdx-yt-abr-startup]]).
- Calls out at least one failure mode (transcode worker/orchestrator failure, CDN edge
  node failure, origin object storage outage) and states how the system degrades.

**Solution**: [[solution-video-streaming]] — attempt first, then read.

**Attempt log**
- [ ] Attempt 1 (date, 40 min, self-graded notes):
