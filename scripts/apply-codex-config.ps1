param(
  [string]$ConfigPath = (Join-Path $env:USERPROFILE '.codex\config.toml'),
  [string]$Example = (Join-Path $PSScriptRoot '..\mcp\mcp-servers.example.toml')
)
$ErrorActionPreference = 'Stop'
if (-not (Test-Path $ConfigPath)) { throw "config.toml not found: $ConfigPath" }
if (-not (Test-Path $Example)) { throw "MCP example not found: $Example" }

$backup = "$ConfigPath.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"
Copy-Item -LiteralPath $ConfigPath -Destination $backup
Write-Host "Backup: $backup"

$cfg = Get-Content -Raw $ConfigPath
$example = Get-Content -Raw $Example

# Inherit an existing llm_for_zotero token from the current config so we never
# write secrets into this script or the repository.
$zoteroMatch = [regex]::Match($cfg, '(?m)^\s*Authorization\s*=\s*"([^"]+)"')
if ($zoteroMatch.Success) {
  $example = $example -replace 'Authorization = "Bearer <YOUR_ZOTERO_MCP_TOKEN>"', ('Authorization = "' + $zoteroMatch.Groups[1].Value + '"')
}

# Parse server names present in the example that are missing from config.
$missing = @()
foreach ($m in [regex]::Matches($example, '\[mcp_servers\.([^.\]]+)\]')) {
  $name = $m.Groups[1].Value
  if ($cfg -notmatch [regex]::Escape("[mcp_servers.$name]")) { $missing += $name }
}
if ($missing.Count -eq 0) {
  Write-Host "No new MCP servers to add (all example servers already configured or skipped)."
  return
}

$add = @()
foreach ($name in $missing) {
  $block = [regex]::Match($example, "(?s)\[mcp_servers\.$([regex]::Escape($name))\]((?:(?!\[mcp_servers\.[^.\]]+\])[\s\S])*)").Value
  if ($block) { $add += $block.Trim() }
}
if (-not $add.Count) { Write-Host "Nothing to append."; return }

Add-Content -Path $ConfigPath -Value "`n# --- MathLadder MCP servers (added $(Get-Date -Format yyyy-MM-dd)) ---`n"
Add-Content -Path $ConfigPath -Value ($add -join "`n`n")
Write-Host "Added MCP servers to $ConfigPath :"
$missing | ForEach-Object { Write-Host "  - $_" }
Write-Host "Restart Codex to activate. Review $backup if anything looks wrong."
