SELECT pg_advisory_xact_lock(14291801);

CREATE TABLE IF NOT EXISTS "ServiceCategories" (
    "Id" varchar(80) PRIMARY KEY,
    "TitleFa" varchar(160) NOT NULL,
    "TitleEn" varchar(160) NOT NULL,
    "DescFa" varchar(500) NOT NULL,
    "DescEn" varchar(500) NOT NULL,
    "DisplayOrder" integer NOT NULL,
    "IsActive" boolean NOT NULL
);

CREATE TABLE IF NOT EXISTS "ProjectRequests" (
    "Id" uuid PRIMARY KEY,
    "Name" varchar(160) NOT NULL,
    "Email" varchar(254) NOT NULL,
    "Message" varchar(4000),
    "Scope" integer NOT NULL,
    "Timeline" integer,
    "Budget" integer,
    "Status" varchar(24) NOT NULL,
    "CreatedAt" timestamptz NOT NULL
);

ALTER TABLE "ProjectRequests"
    ADD COLUMN IF NOT EXISTS "MobileNumber" varchar(13)
    CHECK ("MobileNumber" ~ '^[+]989[0-9]{9}$');

CREATE TABLE IF NOT EXISTS "ProjectRequestServices" (
    "ProjectRequestId" uuid NOT NULL REFERENCES "ProjectRequests" ("Id") ON DELETE CASCADE,
    "ServiceCategoryId" varchar(80) NOT NULL REFERENCES "ServiceCategories" ("Id"),
    "TitleFa" varchar(160) NOT NULL,
    "TitleEn" varchar(160) NOT NULL,
    PRIMARY KEY ("ProjectRequestId", "ServiceCategoryId")
);

CREATE INDEX IF NOT EXISTS "IX_ProjectRequests_CreatedAt" ON "ProjectRequests" ("CreatedAt" DESC, "Id" DESC);

INSERT INTO "ServiceCategories" ("Id", "TitleFa", "TitleEn", "DescFa", "DescEn", "DisplayOrder", "IsActive") VALUES
    ('web-design', 'طراحی وب و توسعه پلتفرم', 'Web Design & Development', 'سایت‌های مدرن، پرفورمنس بالا و انیمیشن‌های روان', 'Bespoke, high-performance sites with fluid interactions', 0, true),
    ('ui-ux', 'طراحی UI/UX محصول', 'UI/UX Product Design', 'طراحی تجربه کاربری، پروتوتایپینگ و دیزاین سیستم', 'Intuitive user experiences, wireframes & design systems', 1, true),
    ('branding-identity', 'برندینگ و هویت بصری', 'Branding & Visual Identity', 'لوگو، تایپوگرافی اختصاصی و کتابچه هویت برند', 'Identity systems, typography, color palettes & guidelines', 2, true),
    ('digital-marketing', 'دیجیتال مارکتینگ و رشد', 'Digital Marketing & Growth', 'استراتژی جذب کاربر، کمپین‌ها و نرخ تبدیل', 'Acquisition strategy, performance marketing & CRO', 3, true),
    ('content-creation', 'تولید محتوا و روایت‌گری', 'Content Creation & Storytelling', 'سناریونویسی، مدیاهای تعاملی و داستان برند', 'Creative copy, brand narrative & interactive media', 4, true),
    ('seo-analytics', 'سئو تخصصی و تحلیل داده', 'Technical SEO & Analytics', 'بهینه‌سازی موتورهای جستجو و تحلیل رفتار مخاطب', 'Search performance, telemetry & conversion insights', 5, true),
    ('graphic-design', 'طراحی گرافیک و تصویرسازی', 'Graphic Design & Illustration', 'طراحی پوستر، آرت‌ورک‌های بصری و بسته‌بندی', 'Visual arts, packaging, collateral & digital assets', 6, true),
    ('something-weird', 'ایده‌ای عجیب و دیوانه‌وار', 'Something Weird & Insane', 'پروژه‌های نامتعارف، هوش مصنوعی یا خلاقیت مرزگستر', 'Experimental 3D/AI frontiers or radical unconventional concepts', 7, true)
ON CONFLICT ("Id") DO NOTHING;
