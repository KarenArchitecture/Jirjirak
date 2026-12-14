# Performance checkpoint 3 — off-screen decorative animations

Base: be615e458008ded998dd3ac19a720ddf1cea3388.

- New client visibility utility: observes the individual decorated element with a 100px vertical pre-entry margin, listens for hidden tabs, deduplicates notifications and disconnects on unmount. Without IntersectionObserver, retains foreground playback.
- Hero service rotator: interval and pending fade timer stop outside the observation area or in a hidden tab. The last service remains visible and its normal rotation restarts after returning. Original 2400ms cycle, 250ms delay, text, styling and CSS transitions are unchanged. Restarting the interval changes the phase of the cycle after being off-screen; this is intentional.
- Golden rolling ladder and reserved browsing shelf icon: use Motion playback controls on motion values instead of unconditional looping props. Animations start when approaching the viewport, pause when off-screen, resume from their paused position, and stop on unmount. All original keyframes, durations (6.5s and 4.2s), easing, SVG art and RTL mirroring are retained. No icon models are removed. Existing firefly and cloud visibility behavior is unchanged.
- No global animation shutdown, no changes to scroll physics, interactive transitions, page content, data, dependencies or backend.

## Local checks
Rebuild and run existing preview/SEO/structured-data tests. Watch the hero rotator for several cycles, scroll to the next section for 10 seconds and return. Confirm no blank text and normal rotation cadence. Check the rolling ladder on homepage and Work, in both locales. Scroll away, wait and return, switch tabs, then navigate between pages. Confirm motion resumes normally without jumps or missing artwork. Compare equivalent browser profiles; local build, visual parity and quantitative gains are not yet verified.
