# Jirjirak Next.js migration preview

The bilingual Next.js preview runs alongside the existing Vite frontend and uses the same ASP.NET Core and PostgreSQL services. The preview is for local use and blocks search indexing.

From the repository root, with Docker Desktop running:

```powershell
docker compose up -d
docker compose -f compose.yaml -f compose.next.yaml up -d --build --no-deps frontend-next
docker compose -f compose.yaml -f compose.next.yaml logs --tail 80 frontend-next
```

Original site: http://localhost:3000
Preview: http://localhost:3001/en and http://localhost:3001/fa
Health: http://localhost:3001/api/health (200 when ASP.NET and PostgreSQL are healthy).
Root redirects to English; unknown locales should return 404. Inspect the HTML source for lang, dir, H1 and noindex. The preview is bound to loopback and disallows indexing. It has no production canonical or hreflang until actual publishable content is migrated.

Stop only the preview:
```powershell
docker compose -f compose.yaml -f compose.next.yaml stop frontend-next
```
Do not run docker compose down -v; it removes database volumes.

## Baseline before migrating visual components

Use the existing site and record desktop/mobile screenshots, viewport, browser, OS, GPU, and whether hardware acceleration is on. On the affected desktop, use Chrome DevTools Performance to record the same 10–15 second scroll through the home page, with extensions disabled, three times. Save the trace, note long tasks, frame drops, scripting/rendering/painting and image/network sizes. Repeat on the migrated page at the same viewport with a production build. Check animation timings, RTL, galleries, links and the admin project workflow. Measure before changing animations, and compare after each optimization; no visual changes without approval. Use a disposable test project for writes, not production data.

## Automated verification

The Next.js preview workflow builds the Compose stack, checks TypeScript, and tests the Next.js health endpoint against ASP.NET Core and PostgreSQL. It also checks the Vite admin handoff and verifies that public project IDs match published admin records.

With the Compose stack running, run the routing and SEO regression suite from the repository root:

```powershell
$env:NEXT_ADMIN_PREVIEW_URL = "http://127.0.0.1:3000/admin"
node --test frontend-next/scripts/preview.test.mjs
```

The suite checks all 34 localized public routes, including language, text direction, canonical URLs, reciprocal language links, sitemap, structured data, redirects, 404s, and preview indexing protection. Set `PREVIEW_URL` or `SITE_URL` for a custom preview address or canonical origin. Use `npm ci` for direct Node installations. Manual visual comparison and admin write tests remain separate.

## Visual checkpoint 1

The original header, footer, animated toolbox, logo variants, hero and What We Build section are ported into the Next.js preview. Both locale routes use the same visual source and initialize the store per locale before hydration. The original Vite files are not modified. Other homepage sections and destination pages are pending; navigation to them is not ready. Language curtain behavior and saved visual settings still need parity testing. The seven hero department images use existing WebP variants; decorative fireflies pause offscreen or when the tab is hidden. Missing local fonts/media are not fabricated. The Docker build copies the existing frontend/public directory. Compare both apps in the same viewport, including mobile and Persian RTL. No claims of visual parity or measured speed improvement until local browser verification.

## Visual checkpoint 2

Featured projects and case study sections ported. Public project data is fetched server-side on each homepage request, with the existing archive fallback retained for empty or unavailable API responses (preview parity only; resolve before production). Public uploaded project images are routed to ASP.NET, not admin routes. Known repository WebP siblings are used for static project and case study images; unknown or uploaded URLs are left unchanged. Removed duplicate original image probes while preserving the reveal animation. Added two existing source WebP assets missing in the original public folder. Build and visual verification remain local; test filters, drag scrolling, project selection, gallery modal, Escape, and EN/FA. Remaining homepage sections and public destination pages are pending.

## Visual checkpoint 3

The homepage now includes the original About/team, Journal and three-step Contact sections, in the same order as Vite. The existing animations and section containment are retained. Journal content still uses the original static bilingual article data; admin-backed publishing is a separate future task. The existing contact submission is a demo only (no actual delivery); do not use real customer information in testing. Public destination routes are not yet migrated. Team photos and other untracked assets must be supplied in the original public folder. Full build and local comparison are required. Detailed performance tuning is deferred until visual migration is complete.

## Visual checkpoint 4 — public pages

About, Services, Work, Contact, Journal, journal details and department details are migrated under /en and /fa. The original page layouts and content are reused. Work receives the same server-fetched public projects as the homepage. Journal and department routes validate slugs on the server; unknown slugs return 404 instead of showing unrelated content. Article sharing URLs are populated after hydration, not during server rendering. Metadata uses the existing bilingual source. The /[locale]/home alias redirects to /[locale]. All preview pages remain noindex. Test desktop/mobile navigation, anchor links, back/forward, locale switching, article controls, department navigation and work data. Contact/newsletter are still demo-only; CMS, production redirects, admin routing, final SEO and performance audit remain pending. No local build/browser verification performed in the editing environment.

## Checkpoint 5 — existing admin integration

The Vite admin stays on the original local port. The Next.js preview offers a development-only /admin redirect to that panel. There is no admin API proxy and no key exposed to the browser. Both websites share the existing ASP.NET and PostgreSQL services; no database schema or backend changes. The admin Home button still opens the original Vite site. A production same-origin gateway or admin host plus real authentication is pending; the current backend bypasses authentication in Development and the existing admin does not supply production credentials. Do not expose the development services publicly.

For visual comparison, the optional Compose preview enables NEXT_PREVIEW_DEMO_PROJECTS by default. For a real publishing test, set it false in the terminal, recreate only the preview container, and refresh:

```powershell
$env:NEXT_PREVIEW_DEMO_PROJECTS = "false"
docker compose -f compose.yaml -f compose.next.yaml up -d --no-deps frontend-next
```

With this flag disabled, a successful empty API list shows the empty state; an unavailable API shows an unavailable state rather than sample projects. To restore the demo comparison, remove the environment override and recreate the preview. This flag defaults off outside the preview configuration. Hard-refresh the Next.js home/work pages after changes in the separate admin tab. The standalone case-study section remains static, independent of project publishing. Test with a disposable project, not real data. The read-only smoke check can be run from the root with `powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-preview.ps1`. It checks routes, noindex, health, admin handoff and published API IDs; it does not replace visual or CRUD testing. No tests were executed by the editing environment.

## Checkpoint 6 — multilingual SEO foundation

The route registry includes the six main public pages, four static articles, seven departments and both languages. The localized metadata helper emits self-canonical URLs, reciprocal en/fa hreflang and English x-default, plus localized Open Graph and Twitter card metadata. The candidate XML sitemap is generated from the same source data. No public domain has been assumed: SITE_URL is explicitly passed at build and runtime through NEXT_SITE_URL, defaulting to the local preview origin. Rebuild after changing it; use the actual HTTPS origin only when confirmed. Metadata is present in initial HTML for the preview, not just client navigation. The current shared slugs are retained to preserve links; translation-specific CMS slugs and publication states will be introduced with the CMS. All routes remain noindex and robots.txt disallows crawling; the candidate sitemap is for testing only, not submission. Do not remove protection until launch approval, production auth, actual domain and verified content. Open Graph images use existing assets, not invented ones. Structured data, legacy URL redirect mapping and final keyword/copywriting review remain pending.

Run `powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-seo.ps1` from the root after rebuilding. It checks sitemap reciprocity, canonical URLs, alternate tags, raw server HTML headings/metadata and preview protection. Pass -SiteUrl and -Preview if using custom URLs. No local build or smoke test has been run by the editing environment.

## Checkpoint 7 — structured data

Server-rendered JSON-LD is included on the two homepages, eight article pages and fourteen department pages. It describes the organization, localized website and page, BlogPosting and author for articles, Service and provider for departments, and existing detail breadcrumbs. No invented ratings, client outcomes, addresses, contact data or publication timestamps. Legacy display dates are not treated as verified publication dates; CMS publication metadata will supply those later. No rich result guarantee. Run `powershell -NoProfile -ExecutionPolicy Bypass -File frontend-next/scripts/check-structured-data.ps1` after rebuilding, then rerun the existing SEO smoke test. Indexing remains disabled. No visual, database, or original frontend/backend changes; local build and browser checks pending.
