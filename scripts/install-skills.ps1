param(
  [string]$Source = (Join-Path $PSScriptRoot '..\skills'),
  [string]$Dest = (Join-Path $env:USERPROFILE '.codex\skills'),
  [switch]$Force
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $Source)) { throw "Skills source not found: $Source" }
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
$installed = @()
Get-ChildItem -LiteralPath $Source -Directory | ForEach-Object {
  $target = Join-Path $Dest $_.Name
  if (Test-Path $target -PathType Container) {
    if ($Force) {
      Copy-Item -LiteralPath $_.FullName -Destination $Dest -Recurse -Force
      $installed += "$($_.Name) (overwritten)"
    } else {
      Write-Host "SKIP $($_.Name) (already installed; use -Force to overwrite)"
    }
  } else {
    Copy-Item -LiteralPath $_.FullName -Destination $Dest -Recurse
    $installed += $_.Name
  }
}
if ($installed.Count) {
  Write-Host "Installed skills into $Dest :"
  $installed | ForEach-Object { Write-Host "  - $_" }
  Write-Host "They will be available on the next Codex turn."
}
