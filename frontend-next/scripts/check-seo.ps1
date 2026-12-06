# Read-only SEO preview checks; do not submit this sitemap to search engines.
param(
 [string]$Preview = "http://127.0.0.1:3001",
 [string]$SiteUrl = "http://127.0.0.1:3001"
)
$ErrorActionPreference = "Stop"
$Preview = $Preview.TrimEnd("/")
$SiteUrl = $SiteUrl.TrimEnd("/")
function Assert-Link([string]$Html,[string]$Rel,[string]$Href,[string]$Language = "") {
 $found = $false
 foreach ($tag in [regex]::Matches($Html,'<link\b[^>]*>')) {
   $v = $tag.Value
   if ($v -notmatch ('\brel="' + [regex]::Escape($Rel) + '"') -or $v -notmatch ('\bhref="' + [regex]::Escape($Href) + '"')) { continue }
   if ($Language -and $v -notmatch ('\bhreflang="' + [regex]::Escape($Language) + '"')) { continue }
   $found = $true
 }
 if (-not $found) { throw "Missing $Rel $Language $Href" }
}
$xmlResponse = Invoke-WebRequest -UseBasicParsing "$Preview/sitemap.xml"
[xml]$sitemap = $xmlResponse.Content
$ns = New-Object System.Xml.XmlNamespaceManager($sitemap.NameTable)
$ns.AddNamespace("s", "http://www.sitemaps.org/schemas/sitemap/0.9")
$ns.AddNamespace("x", "http://www.w3.org/1999/xhtml")
$entries = @($sitemap.SelectNodes("/s:urlset/s:url", $ns))
if ($entries.Count -eq 0) { throw "Empty candidate sitemap" }
$urls = @($entries | ForEach-Object { $_.SelectSingleNode("s:loc",$ns).InnerText })
if (($urls | Sort-Object -Unique).Count -ne $urls.Count) { throw "Duplicate sitemap URLs" }
foreach ($entry in $entries) {
 $url = $entry.SelectSingleNode("s:loc",$ns).InnerText
 if (-not $url.StartsWith("$SiteUrl/")) { throw "Unexpected sitemap origin: $url" }
 $path = $url.Substring($SiteUrl.Length)
 if ($path -notmatch '^/(en|fa)(/.*)?$') { throw "Invalid locale sitemap path: $path" }
 $locale = $Matches[1]
 $suffix = $path.Substring(3)
 foreach ($language in @("en","fa","x-default")) {
   $targetLocale = if ($language -eq "x-default") { "en" } else { $language }
   $target = "$SiteUrl/$targetLocale$suffix"
   if ($urls -notcontains $target) { throw "Missing reciprocal sitemap URL $target" }
   $alternate = @($entry.SelectNodes("x:link",$ns) | Where-Object { $_.GetAttribute("hreflang") -eq $language -and $_.GetAttribute("href") -eq $target })
   if ($alternate.Count -ne 1) { throw "Missing sitemap alternate $language for $path" }
 }
 $page = Invoke-WebRequest -UseBasicParsing "$Preview$path" -UserAgent "Googlebot"
 if ($page.StatusCode -ne 200) { throw "Page unavailable: $path" }
 if ($page.Headers["X-Robots-Tag"] -notmatch "noindex") { throw "Indexing protection missing: $path" }
 $html = $page.Content
 if ($html -notmatch '<title>[^<]+</title>' -or $html -notmatch '<meta\b[^>]*name="description"[^>]*>' -or $html -notmatch '<h1\b[^>]*>') { throw "Missing server HTML title, description or H1: $path" }
 Assert-Link $html "canonical" $url
 Assert-Link $html "alternate" "$SiteUrl/en$suffix" "en"
 Assert-Link $html "alternate" "$SiteUrl/fa$suffix" "fa"
 Assert-Link $html "alternate" "$SiteUrl/en$suffix" "x-default"
 Write-Host "PASS: $path"
}
$robots = (Invoke-WebRequest -UseBasicParsing "$Preview/robots.txt").Content
if ($robots -notmatch 'Disallow:\s*/') { throw "Preview robots.txt is not blocking crawling" }
Write-Host "PASS: $($entries.Count) localized sitemap entries and HTML metadata; preview indexing remains blocked."
