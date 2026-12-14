import type { Metadata } from "next";
import { locales, type Locale } from "./locales";
import { JOURNAL_SUMMARIES } from "../legacy/features/journal/data/journalSummaries";
import { DEPARTMENTS } from "../legacy/data/departmentsData";

// All routes are preview candidates, not a publication approval list.
// Replace the static content registry with per-translation publication data when the CMS arrives.
export const publicRouteSuffixes = [
  "", "/about", "/services", "/work", "/contact", "/journal",
  ...JOURNAL_SUMMARIES.map(article => "/journal/" + article.slug),
  ...DEPARTMENTS.map(department => "/departments/" + department.slug),
];

export function siteOrigin(): string {
  const value = process.env.SITE_URL || "http://127.0.0.1:3001";
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
      url.pathname !== "/" || url.search || url.hash) {
    throw new Error("SITE_URL must be an HTTP(S) origin without a path, credentials, query or fragment.");
  }
  if (url.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(url.hostname)) {
    throw new Error("A non-local SITE_URL must use HTTPS.");
  }
  return url.origin;
}
export function absoluteUrl(path: string): string {
  return new URL(path, siteOrigin()).href;
}
export function localeUrl(locale: Locale, suffix = ""): string {
  return absoluteUrl("/" + locale + suffix);
}
export function languageAlternates(suffix: string, available: readonly Locale[] = locales): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of available) languages[locale] = localeUrl(locale, suffix);
  if (available.includes("en")) languages["x-default"] = localeUrl("en", suffix);
  return languages;
}

type SeoInput = {
  locale: Locale;
  suffix: string;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article";
};
export function localizedMetadata({locale,suffix,title,description,image="/assets/images/departments/Creative-Studio.webp",type="website"}:SeoInput): Metadata {
  const canonical = localeUrl(locale,suffix);
  const siteName = locale === "fa" ? "جیرجیرک" : "Jirjirak Studio";
  const socialImage = absoluteUrl(image);
  return {
    title, description,
    alternates: {canonical, languages:languageAlternates(suffix)},
    openGraph: {
      type, title, description, url:canonical, siteName,
      locale:locale === "fa" ? "fa_IR" : "en_US",
      alternateLocale:[locale === "fa" ? "en_US" : "fa_IR"],
      images:[{url:socialImage}],
    },
    twitter:{card:"summary_large_image",title,description,images:[socialImage]},
    // Preview safety is intentionally unconditional until a separate launch review.
    robots:{index:false,follow:false},
  };
}
