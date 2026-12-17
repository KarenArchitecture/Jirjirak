# Performance checkpoint 8 — timer lifetime management

Base: 18af059707481647ab46b2a8842b97517d35c362.

- The locale store tracks its scheduled transition callbacks and clears pending work when the provider unmounts. Keep the same 550ms key animation delay and 800/4800/5600ms curtain timings. This does not redesign the existing locale navigation or extend the old provider's curtain across remounts. The reserved day mode comment is kept.
- A shared restartable timeout hook owns one timeout, cancels a superseded timeout and cleans up on unmount. Use it for case-study share (2400ms), article copy (2500ms), and project/team filter drag-release (60ms). Repeated copy/share actions now show feedback for the full original duration after the latest action. A new drag cancels an obsolete release timer so an older gesture cannot reset the current gesture's flag.
- No change to drag momentum, scroll physics, animation duration, design, API requests, audio playback, caches, backend, dependencies or production configuration.

## Verification
Rebuild and run existing smoke checks. In both locales: repeatedly switch languages and navigate during the transition; check that the current timing and navigation behavior remain intact. Copy/share twice in quick succession, then navigate away; verify the toast remains for the expected time after the last click. Drag both filter docks repeatedly using mouse/touch and confirm ordinary clicks, dragging and momentum work as before. Test back/forward navigation. Use Chrome Memory heap snapshots and Allocation instrumentation with repeated home/work/about/journal navigation and forced GC between comparable snapshots. Look for retained detached DOM and application callback closures; browser caches and warmup may legitimately retain memory. Do not interpret a single increasing heap sample as a leak.

This is source-level cleanup, not evidence of a measured memory leak or memory reduction. Local build, heap profiling and visual/functional regression testing remain pending. Audio playback lifecycle and the contact request flow are intentionally outside this checkpoint.
