param(
  [int]$Port = 4173,
  [switch]$NoOpen
)

$ErrorActionPreference = 'Stop'
$rootDir = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\dist'))
if (-not (Test-Path (Join-Path $rootDir 'index.html'))) {
  Write-Host '[錯誤] 找不到 dist\index.html，請確認解壓縮是否完整。' -ForegroundColor Red
  Read-Host '按 Enter 關閉'
  exit 1
}

function Find-FreePort([int]$start) {
  for ($p = $start; $p -lt ($start + 20); $p++) {
    try {
      $probe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $p)
      $probe.Start()
      $probe.Stop()
      return $p
    } catch {
      continue
    }
  }
  return $start
}

$usePort = Find-FreePort $Port
$localUrl = "http://localhost:$usePort/"

# 偵測本機區網 IP（供電腦教室同區網同學連線試玩）
$lanIps = @()
try {
  $lanIps = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
    Where-Object { $_.OperationalStatus -eq 'Up' -and $_.NetworkInterfaceType -ne 'Loopback' } |
    ForEach-Object { $_.GetIPProperties().UnicastAddresses } |
    Where-Object { $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork } |
    ForEach-Object { $_.Address.IPAddressToString } |
    Where-Object { $_ -notlike '169.254.*' -and $_ -ne '127.0.0.1' } |
    Select-Object -Unique
} catch {}

# 優先嘗試 Node.js（高併發最順暢）；若未安裝則退回純內建 Windows PowerShell .NET TcpListener（完全免安裝任何套件與系統管理員權限！）
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCmd) {
  if (-not $NoOpen) {
    Start-Job -ScriptBlock { param($u) Start-Sleep -Milliseconds 650; Start-Process $u } -ArgumentList $localUrl | Out-Null
  }
  & $nodeCmd.Source (Join-Path $PSScriptRoot 'serve-local.mjs') $usePort
  exit $LASTEXITCODE
}

$mimeMap = @{
  '.html'  = 'text/html; charset=utf-8'
  '.js'    = 'application/javascript; charset=utf-8'
  '.mjs'   = 'application/javascript; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.json'  = 'application/json; charset=utf-8'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.jpeg'  = 'image/jpeg'
  '.webp'  = 'image/webp'
  '.svg'   = 'image/svg+xml'
  '.ico'   = 'image/x-icon'
  '.woff2' = 'font/woff2'
}

$listener = $null
$bindAny = $true
try {
  $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $usePort)
  $listener.Start()
} catch {
  $bindAny = $false
  $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $usePort)
  $listener.Start()
}

Write-Host ''
Write-Host '==============================================================' -ForegroundColor Cyan
Write-Host '  寶0夢 2D 全世代大對決｜離線本機遊戲伺服器已啟動！' -ForegroundColor Yellow
Write-Host '==============================================================' -ForegroundColor Cyan
Write-Host "  本機遊玩網址：      $localUrl" -ForegroundColor Green
if ($bindAny -and $lanIps.Count -gt 0) {
  foreach ($ip in $lanIps) {
    Write-Host "  同教室同學試玩網址： http://${ip}:${usePort}/" -ForegroundColor Green
  }
}
Write-Host '--------------------------------------------------------------' -ForegroundColor DarkGray
Write-Host '  ※ 本模式使用 Windows 內建元件運作，免網路、免安裝 Node.js！' -ForegroundColor Gray
Write-Host '  ※ 請保持此視窗開啟；關閉此視窗或按 Ctrl+C 即可停止伺服器。' -ForegroundColor Gray
Write-Host '==============================================================' -ForegroundColor Cyan
Write-Host ''

if (-not $NoOpen) {
  try { Start-Process $localUrl } catch {}
}

$utf8 = [System.Text.Encoding]::UTF8
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 3000
      $client.SendTimeout = 5000
      $stream = $client.GetStream()
      $buf = New-Object byte[] 4096
      $read = $stream.Read($buf, 0, $buf.Length)
      if ($read -le 0) { $client.Close(); continue }

      $reqText = [System.Text.Encoding]::ASCII.GetString($buf, 0, $read)
      $firstLine = ($reqText -split "`r`n")[0]
      $parts = $firstLine -split ' '
      $rawPath = if ($parts.Length -ge 2) { $parts[1] } else { '/' }
      $cleanPath = ($rawPath -split '\?')[0]
      $cleanPath = [System.Uri]::UnescapeDataString($cleanPath)
      if ($cleanPath -eq '/' -or [string]::IsNullOrEmpty($cleanPath)) { $cleanPath = '/index.html' }

      $rel = $cleanPath.TrimStart('/').Replace('/', '\')
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $rootDir $rel))

      if (-not $fullPath.StartsWith($rootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
        $body = $utf8.GetBytes('Forbidden')
        $hdr = "HTTP/1.1 403 Forbidden`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
        $hBytes = [System.Text.Encoding]::ASCII.GetBytes($hdr)
        $stream.Write($hBytes, 0, $hBytes.Length)
        $stream.Write($body, 0, $body.Length)
      } elseif (Test-Path -LiteralPath $fullPath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $ct = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { 'application/octet-stream' }
        $cc = if ($ext -eq '.html') { 'no-cache' } else { 'public, max-age=3600' }
        $body = [System.IO.File]::ReadAllBytes($fullPath)
        $hdr = "HTTP/1.1 200 OK`r`nContent-Type: $ct`r`nContent-Length: $($body.Length)`r`nCache-Control: $cc`r`nConnection: close`r`n`r`n"
        $hBytes = [System.Text.Encoding]::ASCII.GetBytes($hdr)
        $stream.Write($hBytes, 0, $hBytes.Length)
        $stream.Write($body, 0, $body.Length)
      } else {
        $body = $utf8.GetBytes('Not Found')
        $hdr = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
        $hBytes = [System.Text.Encoding]::ASCII.GetBytes($hdr)
        $stream.Write($hBytes, 0, $hBytes.Length)
        $stream.Write($body, 0, $body.Length)
      }
      $stream.Flush()
    } catch {
      # 忽略瀏覽器主動中斷的連線
    } finally {
      $client.Close()
    }
  }
} finally {
  if ($listener) { $listener.Stop() }
}
