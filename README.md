# ForoHub — Desarrollo Full Stack III

Proyecto académico para DSY2205. Incluye frontend Angular 21, tres microservicios Spring Boot 3.5 / Java 21, arquetipo Maven, pruebas Angular y configuración para Oracle local.

## Componentes

- `frontend/`: Angular, Bootstrap, servicios singleton, formularios y consumo de APIs.
- `backend/usuarios-service/`: registro, autenticación, perfil y recuperación simulada.
- `backend/foro-service/`: categorías, temas y comentarios.
- `backend/moderacion-service/`: moderación e historial de acciones.
- `arquetipo/`: arquetipo Maven del proyecto.
- `database/forohub_oracle.sql`: DDL para Oracle Database.
- `docker-compose.yml`: ejecución local con H2.
- `docker-compose.oracle.yml`: sobreescritura para Oracle local.

## Ejecutar localmente

Requisitos: Docker Desktop. Desde la raíz:

```powershell
docker compose up --build -d
```

Abrir http://localhost:8080. APIs: usuarios 8081, foro 8082, moderación 8083.

## Oracle local

La instrucción del docente para EFT es Oracle local, no Oracle Cloud. Iniciar Oracle XE/Free, crear el esquema FOROHUB y ejecutar el DDL. Copiar `.env.example` a `.env`, ajustar credenciales y ejecutar:

```powershell
docker compose -f docker-compose.yml -f docker-compose.oracle.yml up --build -d
```

Ver pasos detallados en `README_EFT.md`.

## Accesos de demostración

- admin@forohub.cl / Admin123!
- camila@forohub.cl / Usuario123!

## Pruebas

Frontend: `cd frontend`, `npm install`, `npm test`.
Backend: ejecutar `mvn test` dentro de cada microservicio.
