$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$frontendPath = Join-Path $repoRoot "frontend"

if (-not $env:SONAR_TOKEN) {
    throw "Falta SONAR_TOKEN. Primero genera un token en http://localhost:9000 y configúralo en PowerShell."
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw "Docker no está disponible. Abre Docker Desktop y vuelve a intentarlo."
}

if (-not (Test-Path (Join-Path $frontendPath "package-lock.json"))) {
    throw "No se encontró frontend/package-lock.json. Usa una copia completa de la rama eft-revision."
}

Write-Host "1/3 - Instalando dependencias del FrontEnd..."
Push-Location $frontendPath
try {
    npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci falló." }

    Write-Host "2/3 - Ejecutando pruebas unitarias y generando cobertura..."
    npm test
    if ($LASTEXITCODE -ne 0) { throw "Las pruebas unitarias o los umbrales de cobertura fallaron." }

    if (-not (Test-Path (Join-Path $frontendPath "coverage/lcov.info"))) {
        throw "No se generó coverage/lcov.info. No se puede ejecutar el análisis con cobertura."
    }
}
finally {
    Pop-Location
}

Write-Host "3/3 - Ejecutando análisis SonarQube..."
docker run --rm --network forohub-sonar-net --env SONAR_HOST_URL=http://sonarqube:9000 --env SONAR_TOKEN=$env:SONAR_TOKEN --mount "type=bind,source=$frontendPath,target=/usr/src" sonarsource/sonar-scanner-cli
if ($LASTEXITCODE -ne 0) { throw "SonarScanner terminó con error." }

Write-Host "Análisis enviado. Revisa http://localhost:9000/dashboard?id=forohub-frontend"
