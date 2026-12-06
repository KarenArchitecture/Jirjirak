import type {MetadataRoute} from "next";
import {locales} from "../lib/locales";
import {languageAlternates,localeUrl,publicRouteSuffixes} from "../lib/seo";

// Candidate sitemap for local verification. robots.txt does not advertise it yet.
export default function sitemap():MetadataRoute.Sitemap {
  return publicRouteSuffixes.flatMap(suffix=>locales.map(locale=>({
    url:localeUrl(locale,suffix),
    alternates:{languages:languageAlternates(suffix)},
  })));
}
