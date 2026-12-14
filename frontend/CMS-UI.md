# Journal admin UI — prototype

Branch: feature/article-cms-frontend, based on master fbe07f5a21daf558e3e4ab938c07eeeca2b70b78. No backend commits or performance branch commits are included. The earlier feature/article-cms branch is retained separately for the backend developer.

Open the existing Vite admin at /admin and choose مقالات (ژورنال) under مدیریت محتوا. Mock records are held in AdminPanel React state, survive tab switches while the admin remains mounted, and reset on reload/navigation out of the admin. Unsaved editor changes are discarded when leaving the Journal tab; inside the editor a confirmation is shown on changing language/back. Do not use for real content. No API calls, localStorage, public publishing, or backend contract assumptions for the Journal mock.

Features: separate locale records, searchable/filterable archive, mock draft and publication workflow, title/slug validation, safe limited Markdown formatting/preview (headings, bold, italic, list, quote; raw HTML shown as text), basic category/author/tag fields, local cover path preview and alt text, per-locale SEO controls, approximate search snippet. This is not yet a full WYSIWYG editor; no uploads, real metadata or canonical/hreflang output, persistent drafts, scheduling, or public route changes. Editor data model is UI-only, to be mapped to the backend developer's API contract later.

Manual acceptance: check article archive, EN/FA direction, create English draft, save, create Persian draft in same group, simulate publishing English only, verify Persian status stays draft, search/filter, formatting preview, SEO preview, duplicate slug validation, draft deletion, and project/service/request tabs. Confirm that existing public pages are unaffected. Reload resets sample data. Legacy frontend port is configured by FRONTEND_PORT (default 14001 on current master, local .env may differ). Next preview /admin handoff depends on NEXT_ADMIN_PREVIEW_URL; use legacy /admin directly for this prototype.

Build and browser tests are separate. Do not merge the prototype to production as a working CMS.
