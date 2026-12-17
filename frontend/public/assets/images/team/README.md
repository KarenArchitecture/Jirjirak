# Team Images

The original author portrait files are not tracked in the repository. To restore the Journal portraits, supply the real, approved photos at these exact case-sensitive paths:

- `frontend/public/assets/images/team/abdollah.webp`
- `frontend/public/assets/images/team/rouhollah.webp`
- `frontend/public/assets/images/team/sina.webp`

Both frontend builds serve these files from `/assets/images/team/` (the Next.js Docker build copies the legacy public directory). Use genuine square WebP portraits, ideally 512 × 512 pixels. Rebuild the containers after adding them. Missing portraits use initials in the Journal; this is a fallback, not an actual photograph. The admin editor can import temporary portraits for the current mock session, but permanent CMS media storage awaits backend integration.

Other previously expected team assets (not supplied here): abdollah.jpg/png, arash.jpg, danial.jpg, elham.jpg, farbod.jpg, founders.png, founders-opt.webp, founders-thumb.webp, kamran.jpg, mahsa.jpg, maryam.jpg, nima.jpg, parisa.jpg, rouhollah.jpg/png, sara.jpg, sepideh.jpg, sina.jpg/png.
