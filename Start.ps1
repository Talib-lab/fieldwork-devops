param([switch]$Docker)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if ($Docker) {
  docker compose up --build
  exit $LASTEXITCODE
}
if (!(Get-Command node -ErrorAction SilentlyContinue)) {throw 'Install Node.js 22 or 24, or use Start.ps1 -Docker'}
if ([int](node -p "process.versions.node.split('.')[0]") -lt 22) {throw 'Node 22+ required'}
node --test tests/shop.test.js tests/cart.test.js
if ($LASTEXITCODE -ne 0) {throw 'Tests failed'}
Write-Host 'Visit http://127.0.0.1:4173 in Chrome. Press Ctrl+C to stop.'
node backend/server.js
