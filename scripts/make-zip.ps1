# Builds wellnest-submission.zip without dependencies, secrets or generated files.
# Run from the project folder:
#   powershell -ExecutionPolicy Bypass -File scripts/make-zip.ps1
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$zip = Join-Path $root 'wellnest-submission.zip'
$stage = Join-Path ([IO.Path]::GetTempPath()) ("wellnest-zip-" + [guid]::NewGuid().ToString('N'))
$copy = Join-Path $stage 'wellnest'

$skipFolders = 'node_modules', '.next', '.git', '.vercel', '.email-outbox', '.playwright-cli',
    'test-results', 'playwright-report', 'design-evidence', 'design-handoff', 'archive'
$skipFiles = '*.zip', '*.tsbuildinfo', '*.log', 'DESIGN-OPTIONS.md', 'HCI-PRINCIPLES.md'

robocopy $root $copy /E /XD $skipFolders /XF $skipFiles /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Copying the project failed (robocopy code $LASTEXITCODE)." }

# Remove every environment file except the blank example.
Get-ChildItem -Path $copy -Recurse -Force -File -Filter '.env*' |
    Where-Object { $_.Name -ne '.env.example' } |
    Remove-Item -Force

# Windows' own tar writes forward-slash paths, so the ZIP also opens correctly on Mac and Linux.
# (Compress-Archive in Windows PowerShell writes backslashes.)
if (Test-Path $zip) { Remove-Item $zip -Force }
& "$env:SystemRoot\System32\tar.exe" -a -c -f $zip -C $stage wellnest
if ($LASTEXITCODE -ne 0) { throw "Zipping failed (tar code $LASTEXITCODE)." }
Remove-Item -Path $stage -Recurse -Force

$size = [math]::Round((Get-Item $zip).Length / 1MB, 1)
Write-Output "Created $zip ($size MB)"
