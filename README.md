# Desarrollo de Aplicaciones Web

Proyecto de desarrollo local con backend Java y Spring Boot, base de datos MySQL y frontend React con Vite.

## Requisitos locales

- Docker Desktop con Docker Compose.
- Java compatible con `backend/pom.xml` (Java 26).
- Maven.
- Node.js y npm.

## 1. Configurar variables de Docker Compose

Desde la raíz del repositorio, copia el ejemplo:

```powershell
Copy-Item .env.example .env
```

`.env.example` contiene valores ficticios y no vacíos para `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` y `MYSQL_ROOT_PASSWORD`, que son las variables requeridas por `docker-compose.yml`. Para un entorno local, puedes conservar esos valores de ejemplo o reemplazarlos por valores propios. No uses credenciales reales en archivos versionados.

## 2. Iniciar MySQL

Desde la raíz:

```powershell
docker compose up -d
docker compose ps
```

Compose crea la base `daweb`, publica MySQL en el puerto `3306`, conserva sus datos en el volumen `mysql_data` y comprueba su disponibilidad con un healthcheck. Para detener el contenedor sin borrar los datos:

```powershell
docker compose down
```

## 3. Configurar las variables del backend

El backend se ejecuta fuera de Docker en `localhost:8080`. Spring Boot lee `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` y `JWT_EXPIRATION_SECONDS` según `backend/src/main/resources/application.properties` y `SecurityConfiguration.java`.

**El archivo `.env` de Docker Compose no se carga automáticamente en la terminal cuando Spring Boot se ejecuta fuera de Docker.** En PowerShell, establece las variables en la misma terminal antes de arrancar Spring. Usa el mismo usuario y contraseña que configuraste en `.env` para MySQL:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/daweb"
$env:DB_USERNAME = "daweb_user"
$env:DB_PASSWORD = "una_clave_local"
$env:JWT_SECRET = "cambia-esta-clave-local-por-una-de-32-bytes"
$env:JWT_EXPIRATION_SECONDS = "3600"
```

`JWT_SECRET` debe tener al menos 32 bytes UTF-8. El valor mostrado es solo ilustrativo; utiliza una clave local propia y no la publiques ni la guardes en el repositorio. Mantén la terminal abierta y, desde la raíz, inicia el backend:

```powershell
cd backend
mvn spring-boot:run
```

El backend ofrece `GET /api/health`, autenticación en `/login` y `/register`, y recursos de estudiantes en `/api/students`. La configuración CORS de `SecurityConfiguration.java` permite el origen de desarrollo `http://localhost:5173`.

## 4. Configurar y arrancar el frontend

En otra terminal, desde la raíz:

```powershell
Copy-Item frontend/.env.example frontend/.env
cd frontend
npm install
npm run dev
```

`frontend/.env.example` define `VITE_API_URL=http://localhost:8080`, que `frontend/src/api.js` también usa como valor de respaldo. Vite servirá la aplicación en `http://localhost:5173`, el origen permitido por CORS.
