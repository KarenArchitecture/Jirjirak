# Read-only check of server-rendered structured data. Not a Google rich result validation.
param([string]$Preview="http://127.0.0.1:3001",[string]$SiteUrl="http://127.0.0.1:3001")
$ErrorActionPreference="Stop"
$Preview=$Preview.TrimEnd("/")
$SiteUrl=$SiteUrl.TrimEnd("/")
[xml]$sitemap=(Invoke-WebRequest -UseBasicParsing "$Preview/sitemap.xml").Content
$ns=New-Object System.Xml.XmlNamespaceManager($sitemap.NameTable)
$ns.AddNamespace("s","http://www.sitemaps.org/schemas/sitemap/0.9")
$count=0
foreach($entry in $sitemap.SelectNodes("/s:urlset/s:url/s:loc",$ns)){
 $url=$entry.InnerText
 if(-not $url.StartsWith("$SiteUrl/")){throw "Unexpected origin $url"}
 $path=$url.Substring($SiteUrl.Length)
 if($path -notmatch '^/(en|fa)(/.*)?$'){throw "Unexpected path $path"}
 $locale=$Matches[1]
 $expected=if($path -match '^/(en|fa)$'){"WebPage"}elseif($path -match '/journal/[^/]+$'){"BlogPosting"}elseif($path -match '/departments/[^/]+$'){"Service"}else{continue}
 $response=Invoke-WebRequest -UseBasicParsing "$Preview$path"
 $blocks=[regex]::Matches($response.Content,'(?s)<script\b[^>]*type="application/ld\+json"[^>]*>(.*?)</script>')
 if($blocks.Count -eq 0){throw "Missing JSON-LD: $path"}
 $nodes=@()
 foreach($block in $blocks){
  $doc=$block.Groups[1].Value | ConvertFrom-Json
  if($doc.'@context' -ne "https://schema.org"){throw "Invalid context: $path"}
  $nodes+=@($doc.'@graph')
 }
 foreach($type in @("Organization","WebSite","WebPage",$expected) | Select-Object -Unique){
  if(-not ($nodes | Where-Object {$_.'@type' -eq $type})){throw "Missing $type on $path"}
 }
 $page=@($nodes | Where-Object {$_.'@type' -eq "WebPage"})
 if($page.Count -ne 1 -or $page[0].url -ne $url -or $page[0].inLanguage -ne $locale){throw "Page identity mismatch: $path"}
 if($expected -ne "WebPage"){
  $crumbs=@($nodes | Where-Object {$_.'@type' -eq "BreadcrumbList"})
  if($crumbs.Count -ne 1 -or $crumbs[0].itemListElement.Count -lt 2){throw "Missing breadcrumbs: $path"}
 }
 if($expected -eq "BlogPosting"){
  $article=@($nodes | Where-Object {$_.'@type' -eq "BlogPosting"})[0]
  if(-not $article.headline -or -not $article.author.name -or $article.inLanguage -ne $locale){throw "Incomplete article markup: $path"}
 }
 if($response.Headers["X-Robots-Tag"] -notmatch "noindex"){throw "Preview indexing protection missing"}
 $count++
 Write-Host "PASS: $path ($expected)"
}
if($count -eq 0){throw "No structured data pages checked"}
Write-Host "PASS: $count structured data pages; preview indexing remains blocked."
