# Guion breve para la presentación Kaltura (máximo 10 minutos)

Grabar pantalla completa y narración. No exceder los 10 minutos. Mostrar pruebas reales en pantalla; no afirmar un porcentaje que no aparezca en SonarQube.

| Tiempo | Qué mostrar | Qué explicar |
|---|---|---|
| 0:00–0:30 | Inicio de ForoHub | Nombre del proyecto, objetivo y cinco categorías del foro. |
| 0:30–1:30 | Inicio en escritorio y vista adaptable | Angular, Bootstrap y distribución responsiva basada en grilla. Si es posible, reducir el ancho del navegador para mostrar tablet/móvil. |
| 1:30–3:30 | Login como Camila; crear tema y comentario | Registro/inicio de sesión, publicaciones, búsqueda, categorías y comentarios. |
| 3:30–4:30 | Perfil y cierre de sesión; entrar como administrador | Diferencia entre roles y privilegios. |
| 4:30–5:30 | Panel de moderación | Ocultar y restaurar una publicación o comentario. |
| 5:30–6:30 | Postman y/o navegador con endpoints | Mostrar respuestas JSON y los tres servicios: usuarios (8081), foro (8082) y moderación (8083). |
| 6:30–7:30 | Estructura del proyecto en VS Code | Mostrar Angular, los tres microservicios Spring Boot, entidades/repositorios, arquetipo Maven, script Oracle y repositorio Git. |
| 7:30–9:00 | Terminal de Angular y SonarQube | Ejecutar Karma/Jasmine y mostrar el resumen de cobertura; después mostrar en SonarQube el porcentaje real. |
| 9:00–9:40 | Docker/Compose y cierre | Mostrar los servicios activos y resumir la solución Full Stack. |

## Comandos a tener preparados

Desde la raíz del proyecto, para levantar la aplicación:

```powershell
docker compose up --build -d
docker compose ps
```

Para ejecutar pruebas Angular:

```powershell
cd frontend
npm test
```

Para analizar en SonarQube local (con el servidor ya iniciado y el token configurado):

```powershell
sonar-scanner -Dsonar.host.url="http://localhost:9000" -Dsonar.token="$env:SONAR_TOKEN"
```

**Importante:** ejecutar y comprobar estos pasos antes de grabar. Si el resultado real de cobertura es inferior al 80%, no declarar que se alcanzó el mínimo; corregir y volver a ejecutar primero.
