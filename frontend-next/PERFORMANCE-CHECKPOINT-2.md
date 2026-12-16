# Performance checkpoint 2 — animation lifecycle

Base: 4463aa89efa2309d44d37542fd5698016876c749 (checkpoint 1).

- Architectural clouds: bounded to one live tween per cloud, rather than retaining completed tweens and replaying them on visibility changes. Pause while document is hidden or container is outside the existing observer condition. Preserve cloud count, positions, random displacement, durations, easing, and reset geometry. Cleanup kills live tweens and clears only the animated inline transform and opacity.
- Department image showcase: preserve the two-frame fade setup but cancel pending frames and detach image listeners when a selection is superseded. Clear stale incoming state when the current image is requested again; avoid redundant fallback fades when the default is already displayed.
- Navigation compass: clear its pending hide timer on unsubscribe or return to the top; preserve the 1300ms hide delay and all motion settings.
- Article progress: cancel any pending scroll frame on unmount; preserve the progress bar, scroll calculations and threshold. Keep the heading index aligned even if an element is missing.

No changes to animation duration, easing, visual assets, dependencies, API, data or production configuration. Background cloud drift now pauses in hidden tabs rather than progressing there. Rapid image reversals may look more consistent because stale transitions are cancelled.

## Local validation
Rebuild and rerun existing smoke tests. Leave the hero open for several minutes, scroll away and back repeatedly, switch tabs and return. Confirm clouds continue from their paused positions and remain bounded in number. Rapidly hover and select departments, then return to the default image. Verify no stale image appears and fade timing feels the same. Scroll an article, change font size, toggle focus mode, and navigate while scrolling. Test compass hide/show and return to top. Repeat in both languages. Compare browser traces and heap snapshots with equivalent scenarios. No local build, runtime profile, or measured gain was obtained in the editing environment.
