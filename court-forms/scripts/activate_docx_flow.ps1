param(
    [Parameter(Mandatory = $true)]
    [string]$RendererUrl,
    [Parameter(Mandatory = $true)]
    [string]$RendererSecret
)

$ErrorActionPreference = "Stop"
$cleanUrl = $RendererUrl.Trim().TrimEnd("/")
if (-not $cleanUrl.StartsWith("https://")) {
    throw "RendererUrl must start with https://"
}

$workerDir = Join-Path $PSScriptRoot "..\worker"
$webDir = Join-Path $PSScriptRoot "..\web"
$wrangler = Join-Path $workerDir "node_modules\.bin\wrangler.cmd"

Write-Output "1/4 Checking renderer health at $cleanUrl/health ..."
$health = Invoke-RestMethod -Uri "$cleanUrl/health" -Method GET -TimeoutSec 20
if (-not $health.ok) { throw "Renderer health check failed" }

Write-Output "2/4 Setting Cloudflare Pages secrets on court-forms-web ..."
$cleanUrl | & $wrangler pages secret put DOCX_RENDER_SERVICE_URL --project-name court-forms-web
if ($LASTEXITCODE -ne 0) { throw "Failed setting DOCX_RENDER_SERVICE_URL" }
$RendererSecret | & $wrangler pages secret put PDF_RENDER_SERVICE_TOKEN --project-name court-forms-web
if ($LASTEXITCODE -ne 0) { throw "Failed setting PDF_RENDER_SERVICE_TOKEN" }

Write-Output "3/4 Enabling docx_flow across all 29 forms in remote D1 ..."
Set-Location $workerDir
"y" | & $wrangler d1 execute court_forms_db --remote --file="..\scripts\enable_docx_flow_29.sql"
if ($LASTEXITCODE -ne 0) { throw "Failed applying enable_docx_flow_29.sql" }

Write-Output "4/4 Re-deploying Pages bundle to bind secrets cleanly ..."
Set-Location $webDir
& $wrangler pages deploy dist --project-name court-forms-web --branch=main --commit-dirty=true
if ($LASTEXITCODE -ne 0) { throw "Failed re-deploying Pages" }

Write-Output "DONE! Live website and APK now generate server-side Word (.docx) -> Vector PDFs."
