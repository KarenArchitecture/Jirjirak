CREATE TABLE IF NOT EXISTS projects (
    id uuid PRIMARY KEY,
    slug varchar(120) NOT NULL,
    department varchar(64) NOT NULL,
    title_en varchar(160) NOT NULL,
    title_fa varchar(160) NOT NULL,
    category_en varchar(160) NOT NULL,
    category_fa varchar(160) NOT NULL,
    description_en text NOT NULL,
    description_fa text NOT NULL,
    image_url text NOT NULL,
    accent_color varchar(7) NOT NULL,
    project_url text,
    year varchar(4),
    client varchar(160),
    is_published boolean NOT NULL,
    display_order integer NOT NULL,
    created_at timestamptz NOT NULL,
    updated_at timestamptz NOT NULL,
    tech_stack jsonb NOT NULL,
    metrics jsonb NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "IX_projects_slug" ON projects (slug);
CREATE INDEX IF NOT EXISTS "IX_projects_is_published_display_order" ON projects (is_published, display_order);
