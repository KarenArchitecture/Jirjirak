import assert from "node:assert/strict";
import { test } from "node:test";

const preview = process.env.PREVIEW_URL ?? "http://127.0.0.1:3001";
const site = new URL(process.env.SITE_URL ?? preview).origin;
const locales = { en: "ltr", fa: "rtl" };
const expectedSections = [
  "", "/about", "/services", "/work", "/contact", "/journal",
  "/journal/why-we-killed-our-first-idea",
  "/journal/the-power-of-good-constraints",
  "/journal/seo-is-not-a-tactic",
  "/journal/what-we-learned-from-building-a-game",
  "/departments/web-development",
  "/departments/seo-analytics",
  "/departments/digital-marketing",
  "/departments/branding-identity",
  "/departments/academy-learning",
  "/departments/creative-studio",
  "/departments/game-interactive",
];

function request(path) {
  return fetch(new URL(path, preview), {
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
  });
}

async function assertRedirect(path, destination) {
  const response = await request(path);
  assert.equal(response.status, 307);
  assert.equal(new URL(response.headers.get("location"), preview).href, new URL(destination, preview).href);
  await response.body?.cancel();
}

function tags(markup, name) {
  return [...markup.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "g"))].map(
    ([, attributes]) => Object.fromEntries(
      [...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), value]),
    ),
  );
}

function assertAlternates(links, suffix) {
  const expected = { en: site + "/en" + suffix, fa: site + "/fa" + suffix, "x-default": site + "/en" + suffix };
  assert.equal(links.length, 3);
  assert.deepEqual(Object.fromEntries(links.map(link => [link.hreflang, link.href])), expected);
}

function assertStructuredData(html, url, locale, suffix) {
  const detailType = suffix.startsWith("/journal/") ? "BlogPosting" : "Service";
  const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
  const nodes = blocks.flatMap(([, body]) => {
    const data = JSON.parse(body);
    assert.equal(data["@context"], "https://schema.org");
    return data["@graph"];
  });
  const byType = type => nodes.find(node => node["@type"] === type);
  assert.ok(byType("Organization"));
  assert.ok(byType("WebSite"));
  const page = byType("WebPage");
  assert.equal(page?.url, url);
  assert.equal(page?.inLanguage, locale);
  if (suffix) {
    const detail = byType(detailType);
    assert.ok(detail);
    assert.ok(byType("BreadcrumbList")?.itemListElement.length >= 2);
    if (detailType === "BlogPosting") {
      assert.ok(detail.headline);
      assert.ok(detail.author.name);
      assert.equal(detail.inLanguage, locale);
    }
  }
}

test("localized sitemap contains every public page and reciprocal alternates", async () => {
  const response = await request("/sitemap.xml");
  assert.equal(response.status, 200);
  const xml = await response.text();
  const entries = [...xml.matchAll(/<url>(.*?)<\/url>/gs)];
  const urls = [];
  for (const [, entry] of entries) {
    const url = entry.match(/<loc>(.*?)<\/loc>/)?.[1];
    assert.ok(url);
    urls.push(url);
    assertAlternates(tags(entry, "xhtml:link"), new URL(url).pathname.slice(3));
  }
  const expected = Object.keys(locales).flatMap(locale => expectedSections.map(suffix => site + "/" + locale + suffix));
  assert.deepEqual(urls.sort(), expected.sort());
});

for (const [locale, direction] of Object.entries(locales)) {
  for (const suffix of expectedSections) {
    const path = "/" + locale + suffix;
    test(`${path} renders localized HTML and SEO metadata`, async () => {
      const response = await request(path);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/i);
      const html = await response.text();
      const [document] = tags(html, "html");
      assert.equal(document?.lang, locale);
      assert.equal(document?.dir, direction);
      const head = html.match(/<head\b[^>]*>(.*?)<\/head>/s)?.[1];
      assert.ok(head);
      assert.match(head, /<title>[^<]+<\/title>/);
      assert.match(html, /<h1\b/);
      const meta = tags(head, "meta");
      assert.ok(meta.find(tag => tag.name === "description")?.content);
      assert.match(meta.find(tag => tag.name === "robots")?.content ?? "", /noindex/i);
      assert.equal(meta.find(tag => tag.property === "og:url")?.content, site + path);
      assert.equal(meta.find(tag => tag.property === "og:locale")?.content, locale === "fa" ? "fa_IR" : "en_US");
      assert.equal(meta.find(tag => tag.name === "twitter:card")?.content, "summary_large_image");
      const links = tags(head, "link");
      assert.equal(links.find(link => link.rel === "canonical")?.href, site + path);
      assertAlternates(links.filter(link => link.rel === "alternate" && link.hreflang), suffix);
      if (!suffix || /\/(journal|departments)\//.test(suffix)) {
        assertStructuredData(html, site + path, locale, suffix);
      }
    });
  }
}

test("root and localized home aliases redirect", async () => {
  await assertRedirect("/", "/en");
  await assertRedirect("/en/home", "/en");
  await assertRedirect("/fa/home", "/fa");
  await assertRedirect("/en/departments/web-dev", "/en/departments/web-development");
});

test("unknown locales, details, and private API routes return 404", async () => {
  for (const path of ["/de", "/en/journal/unknown", "/fa/departments/unknown", "/api/admin/projects"]) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }
});

test("robots.txt blocks preview crawling and omits the sitemap", async () => {
  const response = await request("/robots.txt");
  assert.equal(response.status, 200);
  const robots = await response.text();
  assert.match(robots, /^Disallow:\s*\/\s*$/m);
  assert.doesNotMatch(robots, /^Sitemap:/im);
});

test("admin handoff uses the configured local panel", async () => {
  if (process.env.NEXT_ADMIN_PREVIEW_URL) {
    await assertRedirect("/admin", process.env.NEXT_ADMIN_PREVIEW_URL);
  } else {
    const response = await request("/admin");
    assert.equal(response.status, 404);
    await response.body?.cancel();
  }
});
