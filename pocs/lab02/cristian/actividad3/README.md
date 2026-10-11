# Webinar API

API de sesiones de webinar con Express, TypeScript y MongoDB. Todas las rutas usan el prefijo `/webinar`; el estado de salud es público y las demás requieren una API key.

## Inicio rápido

1. Copia `.env.example` como `.env` y reemplaza `INITIAL_ADMIN_API_KEY` por una clave de desarrollo propia.
2. Inicia MongoDB local:

   ```powershell
   docker run -d --name mongo-webinar -p 27017:27017 mongo:7
   ```

3. Instala y ejecuta la aplicación:

   ```powershell
   npm install
   npm run dev
   ```

## Comandos de calidad

```powershell
npm test
npm run build
npm run lint
npm run format:check
```

## Autorización y decisiones

| Tema                | Decisión                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Primera clave admin | Al arrancar, `INITIAL_ADMIN_API_KEY` se guarda como clave `admin` si aún no existe. Así se puede crear el resto de claves de forma autenticada. |
| `accessToken`       | Se compara con `accessCode`, porque el modelo de sesión no define un campo `accessToken`.                                                       |
| Alcance `standard`  | Sólo puede consultar una sesión con `GET /webinar/sessions?accessToken=...`.                                                                    |
| Alcance `admin`     | Puede crear, listar y eliminar sesiones, y crear API keys.                                                                                      |

## Ejemplos con curl

Define la clave del archivo `.env` en tu terminal antes de ejecutar las peticiones:

```powershell
$adminKey = "TU_INITIAL_ADMIN_API_KEY"
curl.exe http://localhost:3005/webinar/health
curl.exe -X POST http://localhost:3005/webinar/sessions -H "api-key: $adminKey" -H "Content-Type: application/json" -d '{"sessionId":"webinar-demo","accessCode":"access-demo","description":"Sesión de demostración","url":"https://example.com/webinar"}'
curl.exe -H "api-key: $adminKey" "http://localhost:3005/webinar/sessions?accessToken=access-demo"
curl.exe -X POST http://localhost:3005/webinar/apikeys -H "api-key: $adminKey" -H "Content-Type: application/json" -d '{"scope":"standard"}'
```
