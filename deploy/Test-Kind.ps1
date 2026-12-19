$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$cluster = 'fieldwork-' + [guid]::NewGuid().ToString('N').Substring(0,8)
$context = "kind-$cluster"
$cfg = Join-Path ([System.IO.Path]::GetTempPath()) "$cluster.yaml"
function Invoke-FieldworkStep {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {throw "$Program failed"}
}
foreach ($program in @('kind','docker','kubectl')) {
    if (!(Get-Command $program -ErrorAction SilentlyContinue)) {throw "Missing $program"}
}
Invoke-FieldworkStep docker @('build','-t','fieldwork-shop:local','-f','Dockerfile','.')
$created = $false
try {
    Invoke-FieldworkStep kind @('create','cluster','--name',$cluster,'--kubeconfig',$cfg,'--wait','120s')
    $created = $true
    Invoke-FieldworkStep kind @('load','docker-image','fieldwork-shop:local','--name',$cluster)
    $argsBase = @('--kubeconfig',$cfg,'--context',$context)
    Invoke-FieldworkStep kubectl ($argsBase + @('apply','-f','deploy/shop.yaml'))
    Invoke-FieldworkStep kubectl ($argsBase + @('-n','fieldwork-lab','rollout','status','deployment/shop','--timeout=120s'))
    $health = Invoke-FieldworkStep kubectl ($argsBase + @('get','--raw','/api/v1/namespaces/fieldwork-lab/services/shop:4173/proxy/health'))
    if (($health | ConvertFrom-Json).status -ne "ok") {throw 'Service probe failed'}
    Write-Host 'Kubernetes service healthy'
} finally {
    if ($created) {Invoke-FieldworkStep kind @('delete','cluster','--name',$cluster,'--kubeconfig',$cfg)}
    if (Test-Path -LiteralPath $cfg) {Remove-Item -LiteralPath $cfg}
}
