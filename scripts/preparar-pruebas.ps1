$ErrorActionPreference = 'Stop'

# Ejecutable desde cualquier ubicación: el proyecto se determina desde este archivo.
$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root 'frontend'
$log = Join-Path $frontend 'pruebas-ejecucion.log'

if (-not (Test-Path (Join-Path $frontend 'package.json'))) {
    throw "No se encontró frontend/package.json. Carpeta detectada: $root"
}

Set-Location $frontend
"FOROHUB - PRUEBAS $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" | Set-Content -Path $log -Encoding UTF8
Add-Content $log "Proyecto: $root"

function Write-Log {
    param([string]$Message)
    Add-Content -Path $log -Value $Message
    Write-Host $Message
}

$nodeVersion = (& node -p "process.versions.node" 2>$null)
if (-not $nodeVersion) { throw 'Node.js no está disponible en PATH.' }
Write-Log "Node.js: $nodeVersion"
Write-Log "PowerShell: $($PSVersionTable.PSVersion)"

# CHROME_BIN puede estar definida incorrectamente en Windows (por ejemplo, solo "C").
# Solo se conserva si apunta a un ejecutable existente.
if ($env:CHROME_BIN -and -not (Test-Path -LiteralPath $env:CHROME_BIN -PathType Leaf)) {
    Write-Log "CHROME_BIN existente no es válida: [$env:CHROME_BIN]. Se buscará un navegador."
    Remove-Item Env:CHROME_BIN -ErrorAction SilentlyContinue
}

$browserCandidates = @()
$roots = @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA) | Where-Object { $_ }
foreach ($base in $roots) {
    $browserCandidates += (Join-Path $base 'Google\Chrome\Application\chrome.exe')
    $browserCandidates += (Join-Path $base 'Microsoft\Edge\Application\msedge.exe')
}
$browserCandidates += @(
    'C:\Program Files\Google\Chrome\Application\chrome.exe',
    'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
)

$browser = $browserCandidates | Select-Object -Unique | Where-Object {
    Test-Path -LiteralPath $_ -PathType Leaf
} | Select-Object -First 1

if (-not $browser) {
    $cmdChrome = Get-Command 'chrome.exe' -ErrorAction SilentlyContinue
    $cmdEdge = Get-Command 'msedge.exe' -ErrorAction SilentlyContinue
    if ($cmdChrome) { $browser = $cmdChrome.Source }
    elseif ($cmdEdge) { $browser = $cmdEdge.Source }
}

if (-not $browser) {
    Write-Log 'ERROR: No se encontró Google Chrome ni Microsoft Edge.'
    Write-Log 'Instala o repara Google Chrome o Microsoft Edge y vuelve a ejecutar este script.'
    Write-Host "Registro: $log" -ForegroundColor Yellow
    exit 2
}

$env:CHROME_BIN = $browser
Write-Log "Navegador detectado: $browser"
Write-Log "CHROME_BIN efectivo: [$env:CHROME_BIN]"

Write-Host "`nInstalando/verificando dependencias..." -ForegroundColor Cyan
& npm.cmd install --no-audit --no-fund 2>&1 | Tee-Object -FilePath $log -Append
$installCode = $LASTEXITCODE
if ($installCode -ne 0) {
    Write-Log "ERROR: npm install terminó con código $installCode."
    Write-Host "Revisa el registro: $log" -ForegroundColor Red
    exit $installCode
}

Write-Host "`nEjecutando pruebas unitarias y cobertura..." -ForegroundColor Cyan
& npm.cmd test 2>&1 | Tee-Object -FilePath $log -Append
$testCode = $LASTEXITCODE

Write-Host "`n--- ÚLTIMAS LÍNEAS DEL REGISTRO ---" -ForegroundColor Cyan
Get-Content -Path $log -Tail 100

if ($testCode -ne 0) {
    Write-Host "`nLas pruebas fallaron. Registro completo: $log" -ForegroundColor Red
    exit $testCode
}

$lcov = Join-Path $frontend 'coverage\lcov.info'
if (Test-Path $lcov) {
    Write-Host "`nCobertura generada correctamente: $lcov" -ForegroundColor Green
    Write-Host 'Informe visual: frontend\coverage\index.html' -ForegroundColor Green
} else {
    Write-Host "`nKarma terminó, pero no creó coverage\lcov.info. Revisa el registro." -ForegroundColor Yellow
    exit 3
}
