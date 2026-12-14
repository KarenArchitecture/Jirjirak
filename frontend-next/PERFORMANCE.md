# Performance baseline — before changing animations

Base commit: be9391d754928074ac549c97d412f4131ea59966 (master at branch creation).
No app source, dependencies, animation values, backend, database or deployment files are changed by this checkpoint.

## Run the existing production-mode preview
From repository root:
```powershell
docker compose -f compose.yaml -f compose.next.yaml up -d --build --no-deps frontend-next
powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-preview.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-seo.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-structured-data.ps1
```

## Chrome baseline
Use the same desktop, Chrome version, viewport, refresh rate, hardware acceleration, zoom, cache state and project data for before/after runs. Close unrelated tabs and applications. Use an undocked DevTools window or keep its docking unchanged. No CPU throttling for initial local measurement. Wait for initial load and animations to settle. Record the selected demo-project flag and dataset.

1. Open http://127.0.0.1:3001/en. Open DevTools (F12), Sources > Snippets > New snippet. Copy the contents of scripts/profile-scroll.js into the snippet and save it. Run with Ctrl+Enter, then immediately scroll the selected section in the website. Console output appears after 15 seconds. Do not hide the page. Repeat three times per scenario, using the same scroll direction and pace; save all JSON reports and note the scenario name. A no-scroll run is an idle baseline, not a scrolling test.
2. Scenarios: idle hero, hero through What We Build, featured projects/case study, About through Contact. Start each at the same position. Test project expansion separately and use an identical project. Repeat in Persian and on a slower desktop after the initial English baseline.
3. Capture a separate Chrome DevTools Performance recording of the worst scroll scenario (about 15 seconds). Start recording, scroll, stop and export the trace. Inspect Main thread (scripting/layout/paint), frames, long tasks, and GPU/compositor where available. Do not share traces containing private data.
4. Collect loading metrics separately with Lighthouse or Chrome Performance, using the same cache and throttling settings. Do not compare Vite development server with Next production build as a framework benchmark.

The snippet measures requestAnimationFrame callback intervals, not actual presented GPU frames; long tasks may be unsupported. Navigation timings are local browser observations, script transfer bytes exclude some resource types and cached transfers can be zero. These values are not Core Web Vitals or field data. The snippet is observational and has a small measurement cost. Use a separate trace to attribute the bottleneck.

## Acceptance criteria
No visual regressions, no changes to animation duration/easing or interactions without approval. Compare median of three equivalent runs and inspect trace, screenshots, mobile layout and language switching. Reduce long tasks and long frame intervals where possible. Aim for LCP <= 2.5s, INP <= 200ms and CLS <= 0.1 for real-user 75th percentile after production measurement; these are targets, not claims of current performance. Keep each optimization a separate reversible commit; do not merge master or the customer inquiry branch as part of this work.
