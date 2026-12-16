param([string]$Scene)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
Set-Location -LiteralPath $root
if ($PSBoundParameters.ContainsKey('Scene')) {
    if (-not $Scene) { $Scene = "$PSScriptRoot\horizontal.blend" }
    if (-not (Test-Path -LiteralPath $Scene -PathType Leaf) -or $Scene -notlike '*.blend') {
        throw "Archivo de Blender no encontrado: $Scene"
    }
    Start-Process -FilePath $blender -ArgumentList "`"$Scene`""
    exit 0
}
$url = 'http://127.0.0.1:4327/'
$page = $null
try { $page = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2 } catch {}
if ($page -and $page.Content -match '<title>Emanuel Sanchez') {
    Start-Process $url
    exit 0
}
& npm.cmd run dev -- --open
exit $LASTEXITCODE
