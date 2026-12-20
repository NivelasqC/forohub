# ForoHub — Evaluación Final Transversal (DSY2205)

## Alcance confirmado por el docente
La EFT se ejecutará con **Oracle local**. No se requiere Oracle Cloud. Se conserva H2 para desarrollo rápido y se incorpora un perfil Oracle local para conectar los tres microservicios a Oracle XE/Free.

## Arquitectura
- Angular 21 + Bootstrap; servicios singleton.
- Usuarios (8081): registro, login, perfil y solicitud de recuperación.
- Foro (8082): categorías, temas, comentarios y visibilidad.
- Moderación (8083): historial y comunicación con el servicio de foro.
- Oracle local: esquema compartido por los tres microservicios.
- Docker Compose: frontend y microservicios en contenedores locales.

## H2 rápido
Desde la raíz: `docker compose up --build -d`. Abrir http://localhost:8080.

## Oracle local
1. Iniciar Oracle XE o Oracle Database Free en el equipo.
2. Crear el esquema FOROHUB con permisos para crear tablas, secuencias e índices.
3. Ejecutar `database/forohub_oracle.sql` conectado como FOROHUB.
4. Copiar `.env.example` a `.env`, definir la contraseña y ajustar URL/servicio según la instancia. En Docker Desktop se usa `host.docker.internal`; Oracle debe aceptar conexiones por el puerto 1521.
5. Ejecutar:

```powershell
docker compose -f docker-compose.yml -f docker-compose.oracle.yml up --build -d
```

Para ejecutar los servicios directamente en Windows, configurar `SPRING_PROFILES_ACTIVE=oracle`, `ORACLE_JDBC_URL=jdbc:oracle:thin:@//localhost:1521/FREEPDB1`, `ORACLE_USERNAME` y `ORACLE_PASSWORD`.

## Frontend y APIs
El frontend usa rutas relativas. Nginx enruta `/api/usuarios` al servicio de usuarios, `/api/moderacion` al de moderación y el resto de `/api` al de foro. Angular CLI utiliza `frontend/proxy.conf.json` durante desarrollo.

## Cuentas de demostración
- Administrador: admin@forohub.cl / Admin123!
- Usuario: camila@forohub.cl / Usuario123!

Las cuentas se inicializan en el servicio de usuarios con contraseñas BCrypt. El frontend autentica contra el backend y solo guarda datos públicos de sesión.

## Pruebas
En `frontend/`: `npm install` y `npm test`. Karma genera `coverage/lcov.info`; umbrales 80% statements/lines/functions y 70% branches.
En cada `backend/*-service`: `mvn test`. SonarQube debe ejecutarse localmente después de generar el reporte; no se declara un resultado de análisis hasta ejecutarlo.

## Seguridad
El login consulta al backend y las contraseñas se almacenan con BCrypt. La sesión y autorización por roles son demostrativas y no usan JWT; no equivalen a seguridad de producción. La recuperación registra la solicitud, pero no envía correos ni cambia contraseñas.