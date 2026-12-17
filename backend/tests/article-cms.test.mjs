import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";

const base = process.env.CMS_TEST_API_URL;
if (process.env.CMS_DISPOSABLE_TEST_DB !== "true" || !base) {
  throw new Error("Only run against a disposable test database. Set CMS_DISPOSABLE_TEST_DB=true and CMS_TEST_API_URL.");
}
const origin = new URL(base);
if (origin.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(origin.hostname)) {
  throw new Error("CMS tests require a loopback HTTP API.");
}

async function request(path, method = "GET", body) {
  const response = await fetch(new URL(path, origin), {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}
const admin = "/api/admin/articles";

test("independent bilingual publishing, draft exclusion and CRUD", async () => {
  const suffix = randomUUID();
  const enSlug = "cms-test-" + suffix;
  const faSlug = "آزمایش-" + suffix;
  const en = { locale: "en", slug: enSlug, title: "CMS test", excerpt: "Summary", bodyMarkdown: "# Test", isPublished: false };
  const fa = { locale: "fa", slug: faSlug, title: "آزمایش", excerpt: "خلاصه", bodyMarkdown: "# آزمایش", isPublished: false };
  const itemUrl = (locale, slug) => "/api/articles/" + locale + "/" + encodeURIComponent(slug);
  let result = await request(admin, "POST", en);
  assert.equal(result.status, 200);
  const enId = result.data.summary.id;
  const articleId = result.data.summary.articleId;
  assert.equal(result.data.summary.isPublished, false);
  assert.equal(result.data.summary.publishedAt, null);
  assert.deepEqual(result.data.publishedAlternates, []);
  assert.equal((await request(itemUrl("en", enSlug))).status, 404);
  assert.ok(!(await request("/api/articles/en")).data.some(x => x.id === enId));
  assert.equal((await request(admin, "POST", en)).status, 400);
  assert.equal((await request(admin + "/" + articleId + "/translations", "POST", { ...en, slug: enSlug + "-duplicate" })).status, 400);
  assert.equal((await request(admin + "/" + enId, "PUT", { ...en, bodyMarkdown: "", isPublished: true })).status, 400);

  result = await request(admin + "/" + articleId + "/translations", "POST", fa);
  assert.equal(result.status, 200);
  const faId = result.data.summary.id;
  assert.equal(result.data.summary.articleId, articleId);
  assert.equal((await request(itemUrl("fa", faSlug))).status, 404);

  result = await request(admin + "/" + enId, "PUT", { ...en, isPublished: true, seoTitle: "SEO test" });
  assert.equal(result.status, 200);
  assert.ok(result.data.summary.publishedAt);
  result = await request(itemUrl("en", enSlug));
  assert.equal(result.status, 200);
  assert.equal(result.data.bodyMarkdown, en.bodyMarkdown);
  assert.equal(result.data.summary.seoTitle, "SEO test");
  assert.deepEqual(result.data.publishedAlternates, [{ locale: "en", slug: enSlug }]);
  const listing = await request("/api/articles/en");
  assert.equal(listing.status, 200);
  const summary = listing.data.find(x => x.id === enId);
  assert.ok(summary);
  assert.ok(!("bodyMarkdown" in summary));
  assert.ok(!(await request("/api/articles/fa")).data.some(x => x.id === faId));
  assert.equal((await request(itemUrl("fa", faSlug))).status, 404);
  assert.equal((await request(admin + "/" + enId, "DELETE")).status, 400);
  assert.equal((await request(admin + "/" + enId, "PUT", { ...en, slug: enSlug + "-changed", isPublished: true })).status, 400);

  result = await request(admin + "/" + faId, "PUT", { ...fa, isPublished: true });
  assert.equal(result.status, 200);
  result = await request(itemUrl("fa", faSlug));
  assert.equal(result.status, 200);
  assert.deepEqual(result.data.publishedAlternates, [{ locale: "en", slug: enSlug }, { locale: "fa", slug: faSlug }]);
  assert.deepEqual((await request(itemUrl("en", enSlug))).data.publishedAlternates, result.data.publishedAlternates);
  assert.equal((await request(admin + "/" + faId, "PUT", fa)).status, 200);
  assert.equal((await request(itemUrl("fa", faSlug))).status, 404);
  assert.deepEqual((await request(itemUrl("en", enSlug))).data.publishedAlternates, [{ locale: "en", slug: enSlug }]);
  assert.equal((await request(admin + "/" + faId, "DELETE")).status, 204);
  assert.equal((await request(admin + "/" + faId)).status, 404);
  assert.equal((await request(admin + "/" + enId, "PUT", en)).status, 200);
  assert.equal((await request(itemUrl("en", enSlug))).status, 404);
  assert.equal((await request(admin + "/" + enId, "DELETE")).status, 204);
  assert.equal((await request("/api/articles/de")).status, 404);
});
