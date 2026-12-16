$root = Split-Path -Parent $PSScriptRoot
$env:PATH = "$root\.tools\node-v24.24.0-win-x64;$env:PATH"
$env:TEMP = "$root\.cache\tmp"
$env:TMP = $env:TEMP
if (-not (Test-Path $env:TEMP)) { New-Item -ItemType Directory -Path $env:TEMP -Force | Out-Null }
$env:ASTRO_TELEMETRY_DISABLED = '1'
$env:XDG_CACHE_HOME = "$root\.cache"
$env:XDG_CONFIG_HOME = "$root\.cache\config"
$env:npm_config_cache = "$root\.cache\npm"
$env:npm_config_prefix = "$root\.tools\npm"
$env:CUDA_CACHE_PATH = "$root\.cache\cuda"
$env:OPTIX_CACHE_PATH = "$root\.cache\optix"
$env:BLENDER_USER_RESOURCES = "$root\.tools\blender-4.5.9-windows-x64\portable"
$env:HALLMARK_PUPPETEER = $root
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$blender = "$root\.tools\blender-4.5.9-windows-x64\blender.exe"
