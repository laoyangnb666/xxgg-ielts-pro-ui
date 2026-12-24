# 九分学长考雅机考平台 · 新版界面启动器（PowerShell 5，UTF-8 BOM 保存）
# 职责：带 CDP 端口拉起应用并启动注入器；避免批处理在中文 Windows 默认代码页下解析中文路径失败。
$ErrorActionPreference = 'Stop'

$port = 9333
$theme = Split-Path -Parent $MyInvocation.MyCommand.Path
$exeName = '九分学长考雅机考平台.exe'
$appCandidates = @()
if ($env:XXGG_APP_DIR) { $appCandidates += (Join-Path $env:XXGG_APP_DIR $exeName) }
$appCandidates += [System.IO.Path]::GetFullPath((Join-Path $theme ('..\xxgg-ielts\' + $exeName)))
$appCandidates += [System.IO.Path]::GetFullPath((Join-Path $theme ('..\..\xxgg-ielts\' + $exeName)))
$app = $appCandidates[0]
foreach ($c in $appCandidates) { if (Test-Path -LiteralPath $c) { $app = $c; break } }
$injector = Join-Path $theme 'injector.js'
$logPath = Join-Path $theme 'launcher.log'
$wsh = New-Object -ComObject WScript.Shell

function Write-LaunchLog([string]$msg) {
  try {
    $line = '[' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '] ' + $msg
    Add-Content -LiteralPath $logPath -Value $line -Encoding UTF8
  } catch { }
}

function Show-Box([string]$msg, [int]$flags) {
  $null = $wsh.Popup($msg, 0, '九分学长考雅机考平台（新版界面）', $flags)
}

function Test-Cdp {
  try {
    $null = Invoke-WebRequest -Uri "http://127.0.0.1:$port/json/list" -UseBasicParsing -TimeoutSec 2
    return $true
  } catch { return $false }
}

function Find-Injector {
  try {
    $procs = @(Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine -like "*$injector*" })
    return $procs.Count -gt 0
  } catch { return $false }
}

function Find-AppProcesses {
  try {
    return @(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq '九分学长考雅机考平台.exe' -or $_.ExecutablePath -like '*\xxgg-ielts\*' })
  } catch { return @() }
}

function Start-Injector([string]$nodePath) {
  Start-Process -FilePath $nodePath -ArgumentList @("`"$injector`"", "$port") -WorkingDirectory $theme -WindowStyle Hidden
}

try {
  if (!(Test-Path -LiteralPath $app)) {
    Write-LaunchLog('找不到应用：' + ($appCandidates -join ' | '))
    Show-Box ("找不到应用：`n" + ($appCandidates -join "`n") + "`n`n请把仓库放在官方安装目录 xxgg-ielts 的同级，或用环境变量 XXGG_APP_DIR 指向 xxgg-ielts 目录。") 16
    exit 1
  }
  if (!(Test-Path -LiteralPath $injector)) {
    Write-LaunchLog('找不到注入脚本：' + $injector)
    Show-Box ("找不到注入脚本：`n" + $injector) 16
    exit 1
  }

  $nodePath = ''
  $nodeCmd = Get-Command node.exe -ErrorAction SilentlyContinue
  if ($nodeCmd) { $nodePath = $nodeCmd.Source }
  if (!$nodePath -and (Test-Path -LiteralPath 'C:\Program Files\nodejs\node.exe')) { $nodePath = 'C:\Program Files\nodejs\node.exe' }
  if (!$nodePath) {
    Write-LaunchLog('未找到 Node.js')
    Show-Box '未找到 Node.js，请先安装 Node.js 后再打开新版界面。' 16
    exit 1
  }

  # 1) 已带调试端口运行（之前由本启动器打开）→ 补启动注入器即可
  if (Test-Cdp) {
    if (!(Find-Injector)) { Start-Injector $nodePath }
    Write-LaunchLog('应用已在运行，已确保注入器在线')
    exit 0
  }

  # 2) 应用已打开但不是新版入口（通常是点了原厂快捷方式）→ 询问后重启
  $running = @(Find-AppProcesses)
  if ($running.Count -gt 0) {
    $r = $wsh.Popup("检测到考雅平台已经打开，但不是从新版界面入口启动的。`n`n点「是」：关闭现有窗口并重新以新版界面打开（未保存的答题进度可能丢失）。`n点「否」：不操作，请手动关闭应用后再双击本快捷方式。", 0, '新版界面启动', 0x24)
    if ($r -ne 6) { Write-LaunchLog('用户取消重启已运行的应用'); exit 0 }
    foreach ($p in $running) {
      try { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue } catch { }
    }
    Start-Sleep -Milliseconds 1000
  }

  # 3) 正常启动：设置调试端口、拉起应用、启动注入器
  $env:XXGG_LOCAL_CDP_PORT = [string]$port
  Start-Process -FilePath $app -WorkingDirectory (Split-Path -Parent $app)
  Start-Injector $nodePath
  Write-LaunchLog('已拉起应用与注入器')

  $ok = $false
  for ($i = 0; $i -lt 22; $i++) {
    Start-Sleep -Milliseconds 700
    if (Test-Cdp) { $ok = $true; break }
  }
  if (!$ok) {
    Write-LaunchLog('等待调试端口超时')
    Show-Box "应用已启动，但调试端口未在 15 秒内就绪，新版界面可能没有注入成功。`n`n请关闭应用后再试；若仍失败，请把 ui-theme\injector.log 与 launcher.log 发给维护者。" 16
    exit 1
  }
  Write-LaunchLog('启动成功，调试端口已就绪')
  exit 0
} catch {
  Write-LaunchLog('启动失败：' + $_.Exception.Message)
  Show-Box ("启动失败：`n" + $_.Exception.Message) 16
  exit 1
}