param([switch]$Portrait,[switch]$Draft,[switch]$Sequence)
. "$PSScriptRoot\env.ps1"
$options = @()
if ($Portrait) { $options += 'portrait' }
if ($Draft) { $options += 'draft' }
if ($Sequence) { $options += 'sequence' }
& $blender -b --factory-startup --python-exit-code 1 -P "$PSScriptRoot\identity.py" -- @options | Where-Object { $_ -notmatch 'Fra:|Mem:|Time:|Saved:' }
if ($LASTEXITCODE -ne 0) { throw 'Blender exited with an error' }
