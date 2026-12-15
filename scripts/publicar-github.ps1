$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$repoUrl = 'https://github.com/NivelasqC/forohub.git'
$work = Join-Path $env:TEMP 'forohub-publicacion'

if (Test-Path $work) { Remove-Item $work -Recurse -Force }
Write-Host 'Clonando el repositorio de ForoHub...' -ForegroundColor Cyan
git clone $repoUrl $work
if ($LASTEXITCODE -ne 0) { throw 'No se pudo clonar GitHub. Comprueba tu conexión y acceso a GitHub.' }

Write-Host 'Copiando la entrega actualizada...' -ForegroundColor Cyan
robocopy $projectRoot $work /E /XD .git node_modules dist coverage .angular target /XF *.log
if ($LASTEXITCODE -ge 8) { throw 'Falló la copia de los archivos al repositorio.' }

Push-Location $work
try {
  git add -A
  if ($LASTEXITCODE -ne 0) { throw 'No se pudieron preparar los cambios.' }
  git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) {
    Write-Host 'GitHub ya contiene los mismos archivos; no hay cambios nuevos.' -ForegroundColor Yellow
  } else {
    git commit -m 'Entrega Experiencia 3 Semana 8 - pruebas y cobertura'
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear el commit.' }
    git push origin main
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo publicar en GitHub.' }
  }
  Write-Host 'Repositorio actualizado: https://github.com/NivelasqC/forohub' -ForegroundColor Green
} finally {
  Pop-Location
}
