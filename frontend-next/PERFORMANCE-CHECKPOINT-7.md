# Performance checkpoint 7 — compositor hint lifecycle

Base: 2b06a35bdbdebecadcdc826baa5934ec83f061d2.

This checkpoint limits persistent will-change hints instead of changing the appearance of expensive effects without a GPU trace.

- All 32 fireflies retain their original transform hints while playing. When the existing hero visibility logic pauses them, CSS now also sets will-change to auto. This gives the browser permission to release unnecessary promoted layers, but does not force demotion; paused transform animations may still retain layers.
- The two mobile/four desktop architectural cloud wrappers follow the same policy using the existing GSAP visibility state. The day-mode variant remains preserved and disabled by the existing permanent-night setting.
- Remove the unconditional transform hint from the fixed navigation compass wrapper. Its actual motion child remains unchanged.
- No changes to blur radii, shadows, opacity, gradients, particle count, timings, keyframes, scroll physics, or layout containment. Correct misleading zero-CPU comments: actual GPU/CPU behavior depends on the browser.

## Validation
Rebuild the preview, then run existing preview/SEO/structured-data checks. In DevTools, inspect the computed will-change and animation-play-state on a hero firefly while the hero is in view and after scrolling fully past the hero. The expected hint is transform while active, auto while paused. Scroll back and verify the same appearance and continuous motion; check both languages and mobile. Verify compass show/hide, scrolling and return-to-top. The day-mode cloud variant needs a separate test if it is re-enabled; do not unlock the existing theme setting for production.

Capture comparable Chrome Performance recordings with the same viewport, GPU acceleration and refresh rate, and inspect the Layers panel and rendering/paint activity. Browser layer count and estimated memory are diagnostic values, not guaranteed outcomes. Do not infer a GPU improvement from the number of hints alone. Further blur or shadow substitutions require a measured trace and visual approval.

No local build, GPU trace, browser verification, or measured improvement has been obtained by the editing environment.
