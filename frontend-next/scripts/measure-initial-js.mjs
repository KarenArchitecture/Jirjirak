// Read-only local preview measurement. Node 22+, no dependencies.
// Counts unique initial HTML script/preload JS resources, not lazy or prefetched chunks.
import { gzipSync } from "node:zlib";
const origin = new URL(process.env.PREVIEW_URL ?? "http://127.0.0.1:3001");
const routes = process.argv.slice(2);
if (!routes.length) routes.push("/en", "/fa", "/en/journal", "/fa/journal", "/en/journal/seo-is-not-a-tactic", "/en/contact", "/en/work");
const bytes = new Map();
async function get(path) {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${response.status}: ${path}`);
  return response;
}
for (const route of routes) {
  const html = await (await get(route)).text();
  const paths = new Set();
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const attr = Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,key,value]) => [key.toLowerCase(),value]));
    const source = attr.src || (attr.rel === "modulepreload" || (attr.rel === "preload" && attr.as === "script") ? attr.href : "");
    if (!source) continue;
    const url = new URL(source.replaceAll("&amp;", "&"), origin);
    if (url.origin === origin.origin && url.pathname.endsWith(".js")) paths.add(url.href);
  }
  if (!paths.size) throw new Error(`No initial scripts found: ${route}`);
  for (const url of paths) {
    if (!bytes.has(url)) {
      const buffer = Buffer.from(await (await get(url)).arrayBuffer());
      bytes.set(url, { raw: buffer.length, gzipEstimate: gzipSync(buffer).length });
    }
  }
  const totals = [...paths].reduce((a,url) => ({raw:a.raw+bytes.get(url).raw,gzipEstimate:a.gzipEstimate+bytes.get(url).gzipEstimate}),{raw:0,gzipEstimate:0});
  console.log(JSON.stringify({route, scripts:paths.size, decodedScriptBytes:totals.raw, estimatedGzipScriptBytes:totals.gzipEstimate, htmlBytes:Buffer.byteLength(html), htmlGzipEstimate:gzipSync(html).length}));
}
