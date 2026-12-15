# ForoHub — Desarrollo Full Stack Final (Experiencia 3, Semana 8)

Proyecto académico individual para **Desarrollo Full Stack III (DYS2205)**.

Repositorio GitHub: https://github.com/NivelasqC/forohub

## Contenido

- `frontend/`: Angular 21, Bootstrap, patrón Singleton mediante servicios, consumo HTTP de los tres microservicios.
- `backend/usuarios-service/`: registro, modificación, eliminación, inicio de sesión y recuperación simulada.
- `backend/foro-service/`: categorías, temas, comentarios y operaciones CRUD.
- `backend/moderacion-service/`: ocultar/restaurar temas y comentarios, con registro de acciones.
- `arquetipo/`: arquetipo Maven utilizado como base del BackEnd.
- `database/forohub_oracle.sql`: DDL compatible con las entidades JPA para Oracle Database/Oracle Cloud.
- `postman/`: colección de solicitudes de API.
- `PRESENTACION_KALTURA.md`: guion breve para grabar la presentación de hasta 10 minutos.

## Requisitos locales

- Node.js 20.19+ o 22.12+ y npm.
- Java 21.
- Maven 3.9+.
- Chrome o Chromium para ejecutar Karma.
- SonarQube Server y SonarScanner instalados localmente (no usar Docker para el análisis solicitado).

## Ejecutar el Full Stack

Desde la carpeta raíz del proyecto:

```powershell
docker compose up --build -d
```

Abrir `http://localhost:8080`. Los microservicios exponen sus APIs en `8081` (usuarios), `8082` (foro) y `8083` (moderación). Docker Compose conserva H2 en volúmenes para facilitar la demostración local. El DDL Oracle se entrega en `database/forohub_oracle.sql`; para utilizar una instancia Oracle real se deben configurar las variables `ORACLE_JDBC_URL`, `ORACLE_USERNAME` y `ORACLE_PASSWORD` y activar el perfil `oracle` en cada servicio.

### Cuentas de demostración

- Usuario: `camila@forohub.cl` / `Usuario123!`
- Administrador: `admin@forohub.cl` / `Admin123!`

Las cuentas se inicializan en `usuarios-service`. El inicio de sesión y los roles de esta entrega son una simulación académica; no se implementa JWT ni autenticación de producción.

## Pruebas unitarias Angular y cobertura

Desde la carpeta raíz del proyecto, ejecutar el script de PowerShell (no importa desde qué carpeta abras PowerShell):

```powershell
.\scripts\preparar-pruebas.ps1
```

El script detecta Chrome en las ubicaciones habituales y guarda toda la salida en `frontend/pruebas-ejecucion.log`. Si Karma falla, muestra las últimas líneas y deja el registro completo en esa ruta. También puedes ejecutar manualmente `npm install` y `npm test` desde `frontend/`.

El comando ejecuta Jasmine/Karma en Chrome Headless y genera el informe HTML y `coverage/lcov.info`. Las pruebas cubren la lógica de los servicios Angular y el catálogo de categorías. La configuración de cobertura excluye los componentes de presentación y rutas; el alcance de SonarQube queda centrado en la capa de lógica (`src/app/services` y `src/app/models.ts`).

## Análisis local con SonarQube (sin Docker)

1. Instalar y ejecutar SonarQube Server localmente según su instalador oficial.
2. Ejecutar primero `npm test` para generar `frontend/coverage/lcov.info`.
3. Desde `frontend/`, configurar el token local y ejecutar `sonar-scanner`:

```powershell
$env:SONAR_TOKEN="TU_TOKEN_LOCAL"
sonar-scanner -Dsonar.host.url="http://localhost:9000" -Dsonar.token="$env:SONAR_TOKEN"
```

El archivo `sonar-project.properties` define el proyecto y la ruta del reporte LCOV. La cobertura debe revisarse en el panel de SonarQube después de completar el análisis.

## Comprobación rápida de APIs

- `GET http://localhost:8081/actuator/health`
- `GET http://localhost:8082/actuator/health`
- `GET http://localhost:8083/actuator/health`
- `GET http://localhost:8082/api/categorias`
- `GET http://localhost:8082/api/temas`

La aplicación Angular carga temas y comentarios desde el servicio de foro; autenticación, registro, perfil y recuperación llaman al servicio de usuarios; moderación llama al tercer microservicio, que a su vez actualiza la visibilidad en el servicio de foro.

## Publicar la versión actualizada en GitHub

Después de extraer el ZIP, desde PowerShell ejecutar `.\scripts\publicar-github.ps1`. El script clona el repositorio existente, copia los archivos de esta entrega y publica un commit en `main`. Requiere Git instalado, conexión a Internet y autorización de GitHub.

## Presentación

La presentación solicitada se debe grabar en Kaltura y no superar 10 minutos. Mostrar inicio de sesión con ambos roles, publicación y comentario, moderación, APIs, ejecución de Karma y el porcentaje reportado por SonarQube. Adjuntar el enlace de Git y la grabación en el AVA junto con el ZIP.
