# ForoHub — Evaluación Final Transversal (DSY2205)

## Alcance confirmado por el docente

La EFT se ejecutará con **Oracle local**. No se requiere Oracle Cloud. Se mantiene H2 para desarrollo rápido y se incorpora un perfil Oracle local para conectar los tres microservicios a una instancia Oracle XE/Free.

## Arquitectura

- Angular 21 + Bootstrap; servicios singleton para autenticación y operaciones del foro.
- Usuarios (8081): registro, inicio de sesión, perfil y solicitud de recuperación.
- Foro (8082): categorías, temas, comentarios y visibilidad.
- Moderación (8083): registro de acciones y comunicación con el servicio de foro.
- Oracle local: esquema de aplicación compartido por los tres microservicios.
- Docker Compose: frontend y tres microservicios en contenedores locales.

## Inicio rápido con H2

Desde la raíz del repositorio:

```powershell
docker compose up --build -d
```

Abrir http://localhost:8080. H2 persiste en volúmenes Docker.

## Inicio con Oracle local

1. Iniciar Oracle XE o Oracle Database Free en el equipo.
2. Crear el usuario/esquema FOROHUB y otorgarle permisos para crear tablas, secuencias e índices.
3. Ejecutar `database/forohub_oracle.sql` conectado como FOROHUB. Las entidades JPA también están configuradas con `ddl-auto=update`.
4. Copiar `.env.example` a `.env` y configurar la contraseña real. En Docker Desktop, `host.docker.internal` apunta al equipo anfitrión; Oracle debe aceptar conexiones en el puerto 1521 y el servicio debe coincidir con el de la instancia.
5. Ejecutar:

```powershell
docker compose -f docker-compose.yml -f docker-compose.oracle.yml up --build -d
```

Para ejecutar los microservicios directamente en Windows, usar `SPRING_PROFILES_ACTIVE=oracle`, `ORACLE_JDBC_URL=jdbc:oracle:thin:@//localhost:1521/FREEPDB1`, `ORACLE_USERNAME` y `ORACLE_PASSWORD`.

## Frontend y APIs

El frontend usa rutas relativas. Nginx enruta `/api/usuarios` al servicio de usuarios, `/api/moderacion` al servicio de moderación y el resto de `/api` al servicio de foro. En desarrollo, Angular CLI utiliza `frontend/proxy.conf.json`.

## Cuentas de demostración

- Administrador: admin@forohub.cl / Admin123!
- Usuario: camila@forohub.cl / Usuario123!

Las cuentas iniciales se crean en el servicio de usuarios y las contraseñas se guardan con BCrypt. El frontend autentica consultando el backend y solo conserva datos públicos de sesión; no guarda contraseñas en localStorage.

## Pruebas y cobertura

Desde `frontend/`: `npm install` y `npm test`. Karma genera LCOV en `coverage/lcov.info`; los umbrales son 80% para statements, lines y functions, y 70% para branches.

Desde cada carpeta `backend/*-service`: `mvn test`. SonarQube requiere ejecución local del servidor y del scanner después de generar el informe. No se declara un porcentaje SonarQube hasta ejecutar el análisis.

## Alcance de seguridad

La autenticación del formulario se valida contra el microservicio y las contraseñas se almacenan con BCrypt. La sesión y los roles son demostrativos y no utilizan JWT; no deben considerarse autenticación de producción. La recuperación registra una solicitud, pero no envía correos ni cambia contraseñas.
