# Article CMS — foundation

Branch: feature/article-cms, based on master fbe07f5a21daf558e3e4ab938c07eeeca2b70b78. Performance work remains on its independent branch and has not been merged.

## First checkpoint
Additive PostgreSQL schema through the existing advisory-lock transaction, with no reset or modification of the Portfolio or Intake scripts. Clean Architecture: domain entities, application service/contracts, infrastructure EF configuration/repository, API controllers. Article is the shared identity; each translation has independent locale, URL slug, title, excerpt, Markdown body, category, author, cover, SEO fields, status and timestamps. One translation per article/locale and unique slug per locale enforced by PostgreSQL. Drafts may have incomplete excerpts/bodies. A publish requires a nonblank title, excerpt and body. Publish timestamps are set independently, reset when unpublished. A published slug cannot change or be deleted without unpublishing first. The group ID remains after deleting the last draft, allowing a group to be reused; group deletion/archiving is not implemented.

Public GET /api/articles/{locale} returns published summaries only (no Markdown). GET /api/articles/{locale}/{slug} returns published detail and published alternate slugs only (including self). Invalid locale/slug and unavailable translations return 404. No caching until publication semantics and integration are validated. Admin endpoints use the existing API key filter (development bypass as in existing admin; not a production authentication redesign).

Admin:
- GET /api/admin/articles
- GET /api/admin/articles/{translationId}
- POST /api/admin/articles (new article group and initial translation)
- POST /api/admin/articles/{articleId}/translations (another locale)
- PUT /api/admin/articles/{translationId}
- DELETE /api/admin/articles/{translationId} (draft only)

Request: locale (en/fa), slug, title, excerpt, bodyMarkdown, optional category, authorName, coverImageUrl, seoTitle, seoDescription, isPublished (default false). English ASCII slugs, Persian Unicode letter/number slugs, hyphen delimiters and NFC normalization. The API stores Markdown as text, not trusted HTML; a later renderer must sanitize/disable raw HTML and unsafe links. Cover paths are local raster images only; existing upload endpoint is not changed.

## Next checkpoints
1. Build and API integration tests on disposable database, including independent translation publish, duplicates, invalid input, draft exclusion and unpublish/delete.
2. Admin Journal panel, bilingual editor with draft saving, preview, publication confirmation, media handling, category/tag/author management.
3. Next.js public listing and detail from published records, safe server rendering, localized links, correct 404, SEO fields, reciprocal published-only hreflang/sitemap. Decide explicitly how to migrate existing static journal articles; no automatic deletion or seeding. Preserve existing layout.
4. Preview security and production authentication review, slug redirects/history, scheduled publishing, revisions, pagination and search as needed; regression and merge approval.

No UI or public Next routes changed in this checkpoint. Existing static articles remain visible in preview. No article upload endpoint, scheduling, revision system or rich editor yet. No compile/runtime verification in the editing environment.
