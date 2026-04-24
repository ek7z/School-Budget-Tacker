$ports = @(4000, 5173, 5174)
$workspace = [regex]::Escape((Resolve-Path (Join-Path $PSScriptRoot '..')).Path)

$connections = Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object { $_.LocalPort -in $ports }

$processIds = @()

if ($connections) {
  $processIds += $connections | Select-Object -ExpandProperty OwningProcess -Unique
}

$devProcesses = Get-CimInstance Win32_Process |
  Where-Object {
    $_.CommandLine -and
    $_.CommandLine -match $workspace -and
    ($_.CommandLine -match 'vite|nodemon|src/server\.js|npm-run-all')
  }

if ($devProcesses) {
  $processIds += $devProcesses | Select-Object -ExpandProperty ProcessId -Unique
}

$processIds = $processIds | Sort-Object -Unique

if (-not $processIds) {
  Write-Output "No Budget Tracker dev servers are running."
  exit 0
}

foreach ($processId in $processIds) {
  $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
  if ($process) {
    Write-Output "Stopping $($process.ProcessName) ($processId)"
    Stop-Process -Id $processId -Force
  }
}

Write-Output "Dev ports cleared."
