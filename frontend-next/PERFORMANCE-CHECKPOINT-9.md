# Performance checkpoint 9 — repeatable benchmark and CI

Fixed comparison baseline: fbe07f5a21daf558e3e4ab938c07eeeca2b70b78. Candidate source: ea9c383bbe38cdda4d760d6ef59993f5baa3b712 plus this diagnostic checkpoint.

The previous master CI run (49235188565) built and typechecked successfully, but failed reaching legacy frontend port 3000: Compose default was changed to 14001. Explicitly set FRONTEND_PORT=3000 in CI, consistent with the existing check scripts and admin handoff. Enable push CI for feature/performance-audit only in addition to master. No master ref or production configuration changes.

On the dedicated branch, the workflow runs the candidate build, typecheck and existing integration/SEO tests, then records initial JS and HTML payloads. After shutting down the disposable CI stack, it checks out the pinned master baseline, builds it on the same runner with fresh local test data, and uses the same measurement script. Upload JSONL and comparison output. The CI-only down -v removes ephemeral test volumes; never copy it to a local project containing data.

## Local comparisons
Run the same measurement script against production-mode previews of both revisions (identical environment, assets, project data and locale). Save JSONL with UTF-8 encoding. Compare using:
```powershell
node frontend-next/scripts/compare-initial-js.mjs baseline.jsonl candidate.jsonl
```
Negative delta means fewer bytes/resources. HTML includes serialized RSC props; gzip is estimated, not actual wire encoding. Initial scripts exclude later lazy/prefetched chunks. No synthetic timing or field performance claims.

## Browser and memory measurements
Use PERFORMANCE.md and scripts/profile-scroll.js on the same machine, same viewport, refresh rate, project data and browser settings. Run three repetitions per scenario (idle hero, hero/services scroll, projects/case study, About/contact; English and Persian). Compare median p95 frame interval, long tasks and scroll distance; reject hidden-tab and incomparable scroll runs. Use separate DevTools recordings for attribution. Capture heap snapshots after warmup and GC, repeat an identical navigation loop, then GC and compare retained objects. Browser/GPU/real-user metrics cannot be measured by this HTTP CI workflow.

Do not merge before CI and manual visual/interaction checks pass. Benchmark outcomes are pending until the workflow executes; no performance numbers are invented.
