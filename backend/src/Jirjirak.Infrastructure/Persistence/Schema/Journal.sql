CREATE TABLE IF NOT EXISTS articles (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS article_translations (
    id uuid PRIMARY KEY,
    article_id uuid NOT NULL REFERENCES articles(id) ON DELETE RESTRICT,
    locale varchar(2) NOT NULL CHECK (locale IN ('en', 'fa')),
    slug varchar(120) NOT NULL,
    title varchar(200) NOT NULL,
    excerpt text NOT NULL,
    body_markdown text NOT NULL,
    category varchar(100),
    author_name varchar(160),
    cover_image_url text,
    seo_title varchar(200),
    seo_description varchar(500),
    is_published boolean NOT NULL,
    published_at timestamptz,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    CHECK (is_published = (published_at IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS "IX_article_translations_article_locale" ON article_translations (article_id, locale);
CREATE UNIQUE INDEX IF NOT EXISTS "IX_article_translations_locale_slug" ON article_translations (locale, slug);
CREATE INDEX IF NOT EXISTS "IX_article_translations_public" ON article_translations (locale, is_published, published_at);

