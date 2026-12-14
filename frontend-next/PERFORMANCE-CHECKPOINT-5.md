# Performance checkpoint 5 — journal client payload

Base: f79bb99d041b0426e808746e91751d8daa5a62d5.

The listing and home Journal section previously imported all four complete bilingual articles (25389 source characters), even though they only need summary fields. Split the canonical summary catalog from article bodies. No article content, metadata, slugs or ordering changed; the source transformation verified that the extracted summary and body segments concatenate to the original entries byte-for-byte at the text level. The sitemap uses the summary catalog. The detail route resolves the complete selected article on the server and passes it as a serializable prop; its client only imports summaries and an erased type, so it no longer imports the full article collection at runtime. Previous/next cards continue using the same order. Both language bodies for the selected article still travel in the detail route payload; a future CMS can serve a localized record.

This deliberately leaves all public homepage sections server-rendered and interactive; no client-only lazy sections or loading placeholders have been introduced. No design or animation changes, no dependencies or backend edits. Source character reduction is not measured bundle savings; Next.js chunking, compression and RSC serialization affect the real payload.

## Local checks
Build and run preview, SEO, structured-data and existing Node smoke tests. Compare home and journal list, filtering/search, full articles, previous/next, and language switching. Measure initial JS resources and HTML on the same build and environment:
```powershell
node frontend-next/scripts/measure-initial-js.mjs
```
Compare outputs from the base commit and this checkpoint on identical production-mode local previews. This script reports decoded script bytes and gzip estimates, not actual browser transfer, lazy chunks, parse time or field metrics. HTML includes initial RSC data; inspect browser Network/Performance for a fuller picture. Build and browser measurements have not been run by the editing environment.
