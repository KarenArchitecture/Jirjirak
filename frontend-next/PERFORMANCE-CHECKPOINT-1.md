# Performance checkpoint 1 — narrow Zustand subscriptions

Base: fbe07f5a21daf558e3e4ab938c07eeeca2b70b78 (master at the start of this checkpoint).
The previous diagnostic commit is already an ancestor of master. This checkpoint advances the existing performance branch from the latest master without rewriting history.

Ten components (header, footer, hero, hero department showcase, What We Build, featured projects, case studies, About, Journal, Contact) now subscribe only to the fields they previously destructured from the full global store. Unrelated changes to audio, transition phase, icon preview, and other toolbox state should no longer trigger a store-driven re-render in components that do not consume those fields. This does not guarantee a reduction in parent-driven renders.

No changes to animation durations, easing, visuals, assets, dependency versions, routing, backend, database, or the customer inquiry workflow.

## Validate
1. Rebuild the existing Next.js production-mode preview.
2. Run the existing preview, SEO, and structured-data smoke checks. Check the current backend health and test the customer inquiry flow with approved test data separately.
3. Compare the same English/Persian pages, menus, audio controls, language switching, project expansion, gallery and contact form. Test toolbox settings and confirm affected sections still respond.
4. Use React DevTools Profiler to compare render counts during audio and toolbox interactions, and Chrome Performance recordings using PERFORMANCE.md. Compare against this checkpoint's base commit, not the older pre-inquiry version.
5. Preserve the same browser, viewport, data, and cache state. No measured FPS improvement is claimed: local build, browser regression testing and profiling have not been run by the editing environment.
