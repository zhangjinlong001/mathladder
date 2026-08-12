param(
  [string]$Source = (Join-Path $PSScriptRoot '..\agents'),
  [string]$Dest = (Join-Path $env:USERPROFILE '.codex\agents'),
  [switch]$Force
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Source)) { throw "Agents source not found: $Source" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
Get-ChildItem -LiteralPath $Source -Filter *.toml | ForEach-Object {
  $target = Join-Path $Dest $_.Name
  if ((Test-Path $target) -and -not $Force) {
    Write-Host "SKIP $($_.Name) (already installed; use -Force to overwrite)"
  } else {
    Copy-Item -LiteralPath $_.FullName -Destination $Dest -Force
    Write-Host "Installed agent: $($_.Name)"
  }
}
Write-Host "Agents installed into $Dest (available after Codex restart)."
