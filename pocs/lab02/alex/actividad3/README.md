# Webinar API

API para recuperar y gestionar sesiones de webinar con `API KEY` (alcances `standard` y `admin`). Fue realizada con Node.js, TypeScript, Express y MongoDB local.

## Configuracion del `.env`

Se debe crear un `.env` con el puerto y la cadena de conexion (hay un `.env.example` de base). Tambien debe estar corriendo MongoDB en local.

```env
PORT=3005
DB_URL=mongodb://127.0.0.1:27017/webinar_db
```

## Como ejecutar

```bash
npm install
npm run dev
```

La primera vez que inicia, si no existe ninguna key `admin`, el servidor crea una y la muestra en consola (`Admin API Key created: ...`). Hay que guardarla porque solo se muestra una vez. Para las pruebas se usa `npm test`.

## Ejemplos de peticion

Todas las rutas (menos `/health`) necesitan el header `api-key`.

```bash
# Estado de la API (libre)
curl http://localhost:3005/webinar/health

# Crear sesion (admin)
curl -X POST http://localhost:3005/webinar/sessions \
  -H "api-key: <ADMIN_KEY>" -H "Content-Type: application/json" \
  -d '{"accessCode":"ABC123","description":"Intro a Node","url":"https://example.com/webinar/1"}'

# Crear una key standard (admin)
curl -X POST http://localhost:3005/webinar/apikeys \
  -H "api-key: <ADMIN_KEY>" -H "Content-Type: application/json" \
  -d '{"scope":"standard"}'

# Consultar una sesion por accessToken (standard o admin)
curl "http://localhost:3005/webinar/sessions?accessToken=<TOKEN>" -H "api-key: <STANDARD_KEY>"
```
