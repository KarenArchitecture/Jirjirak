# Read-only smoke checks. Run from the repository root. No database writes.
param(
  [string]$Preview = "http://127.0.0.1:3001",
  [string]$Original = "http://127.0.0.1:3000"
)
$ErrorActionPreference = "Stop"
$curl = if ($IsLinux -or $IsMacOS) { "curl" } else { "curl.exe" }
$nullDevice = if ($IsLinux -or $IsMacOS) { "/dev/null" } else { "NUL" }
$Preview = $Preview.TrimEnd("/")
$Original = $Original.TrimEnd("/")
$health = Invoke-RestMethod "$Preview/api/health"
if ($health.backend -ne "Healthy" -or $health.database -ne "Connected") { throw "Backend health check failed" }
Write-Host "PASS: Next.js -> ASP.NET -> PostgreSQL"
foreach ($locale in @("en", "fa")) {
  $dir = if ($locale -eq "fa") { "rtl" } else { "ltr" }
  foreach ($route in @("", "/about", "/services", "/work", "/contact", "/journal")) {
    $page = Invoke-WebRequest -UseBasicParsing "$Preview/$locale$route"
    if ($page.StatusCode -ne 200 -or $page.Content -notmatch ('<html[^>]*lang="' + $locale + '"') -or $page.Content -notmatch ('<html[^>]*dir="' + $dir + '"')) { throw "Locale route failed: $locale$route" }
    if ($page.Headers["X-Robots-Tag"] -notmatch "noindex") { throw "Preview indexing guard missing: $locale$route" }
    Write-Host "PASS: /$locale$route"
  }
  $badCode = & $curl -s -o $nullDevice -w "%{http_code}" "$Preview/$locale/journal/invalid-preview-smoke-test-slug"
  if ($badCode -ne "404") { throw "Unknown article returned $badCode instead of 404" }
}
$adminPage = Invoke-WebRequest -UseBasicParsing "$Original/admin"
if ($adminPage.StatusCode -ne 200) { throw "Existing admin page unavailable" }
$adminTarget = & $curl -s -o $nullDevice -w "%{redirect_url}" "$Preview/admin"
if ($adminTarget -ne "$Original/admin") { throw "Admin redirect did not target $Original/admin" }
Write-Host "PASS: existing admin and Next.js local handoff"
$publicProjects = @(Invoke-RestMethod "$Original/api/projects")
$adminProjects = @(Invoke-RestMethod "$Original/api/admin/projects")
$published = @($adminProjects | Where-Object { $_.isPublished })
$publicIds = @($publicProjects | ForEach-Object { $_.id } | Sort-Object)
$publishedIds = @($published | ForEach-Object { $_.id } | Sort-Object)
if (($publicIds -join ",") -ne ($publishedIds -join ",")) { throw "Public project IDs do not match published admin project IDs" }
Write-Host "PASS: public API contains exactly the published admin project IDs ($($published.Count))"
Write-Host "Read-only checks complete. Visual and CRUD checks are separate."
