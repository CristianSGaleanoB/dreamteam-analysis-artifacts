### 1.1. Prueba practica con herramientas de IA

- **Tarea elegida:** API `GET /hello?name=<name>`. Recibe el parametro `name` y retorna un saludo segun el valor recibido. Fue realizada con Node.js, TypeScript y Express. Responde 200 con `{ "message": "Hello, <name>" }`, o 400 si `name` es invalido.

- **Prompts usados (cortos):**
  - Kilo Code: se configuro la extension de VS Code para trabajar con el modelo `Kilo Auto Free`.
  - Gemini CLI: se configuro con una `API KEY` para poder conectarse.

  Se uso el mismo prompt en ambos agentes, con una instruccion breve que incluye los requerimientos necesarios para desarrollar la aplicacion, enfocandonos en:
  - Proporcionar un rol.
  - Proporcionar contexto y responsabilidades.
  - Proporcionar la tarea y los requerimientos.
  - Indicar la ubicacion donde implementar.

  El prompt, redactado en ingles, se encuentra en el [INFORME.md](../../pocs/lab02/alex/actividad1/INFORME.md).

- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code:
    - Prompt:

      ![alt text](../images/lab02/prompt-kilo-AlexMamani.png)

    - Resultados:

      ![alt text](../images/lab02/result-kilo-AlexMamani.png)

    - Test y ejecucion:

      ![alt text](../images/lab02/test-ejecucion-kilo-AlexMamani.png)

    - Llamadas a la aplicacion:

      ![alt text](../images/lab02/call-aplication-kilo-AlexMamani.png)

  - Gemini CLI:
    - Prompt:

      ![alt text](../images/lab02/prompt-gemini-AlexMamani.png)

    - Resultados:

      ![alt text](../images/lab02/resultado-gemini-AlexMamani.png)

    - Test y ejecucion:

      ![alt text](../images/lab02/test-ejecucion-gemini-AlexMamani.png)

    - Llamadas a la aplicacion:

      ![alt text](../images/lab02/call-gemini-AlexMamani.png)

- **Ajustes necesarios para que funcione:** con los agentes no fue necesario hacer ningun ajuste visible al codigo, ya que al verificar la aplicacion todo funciono correctamente. El unico ajuste fue el inicio de sesion en Gemini CLI: como ya no soporta la autenticacion por correo, se tuvo que usar una `API KEY`, y con eso se pudo conectar correctamente.

  ![alt text](../images/lab02/ajuste-actividad1-AlexMamani.png)

- **Codigo y pruebas:**
  - [Kilo Code](../../pocs/lab02/alex/actividad1/kilo-code/)
  - [Gemini CLI](../../pocs/lab02/alex/actividad1/gemini-cli/)

### 1.2. Comparacion manual y aprendizajes

- **Implementacion manual (sin IA):** se desarrollo la misma aplicacion de forma manual, separando las responsabilidades: por un lado la app con el endpoint y por otro la configuracion del servidor.

  ![alt text](../images/lab02/resultado-sin-ia-AlexMamani.png)

- **Tabla comparativa:**

  | Item | Kilo Code | Gemini CLI | Manual |
  | :--- | :--- | :--- | :--- |
  | Tiempo | 5 min 17 s | 6 min 11 s | 14 min 32 s |
  | Claridad | El proyecto es simple y va directo al punto, resolviendo los requerimientos de forma directa. | Separacion de archivos mas estructurada, cada uno con su responsabilidad. | Codigo estructurado, con archivos de responsabilidad unica y entornos separados. |
  | Errores encontrados | Ninguno. | Error de inicio de sesion: ya no acepta correo, requiere iniciar sesion con tokens. | Incompatibilidad de version de TypeScript con `ts-jest` y ajuste de la configuracion de inicializacion con puertos. |
  | Rendimiento (si aplica) | 2/2 aprobados | 2/2 aprobados | 2/2 aprobados |

- **Conclusiones accionables:** vimos que para una implementacion directa y rapida, sin preocuparnos mucho por la estructura, conviene `Kilo Code`. Si se requiere algo mas estructurado, aunque tarde un poco mas, `Gemini CLI` resulta mas adecuado. Y si se busca control total, aunque aumente el tiempo de desarrollo, la opcion mas viable es la implementacion `manual`.

- **3 aprendizajes personales:**
  1. Los agentes de IA permiten hacer implementaciones mas rapido, lo que ayuda a avanzar con el desarrollo.
  2. Para que las implementaciones sean correctas se requiere validar y verificar cada proceso, para que el agente no se desvie de lo propuesto.
  3. Revisar y analizar lo implementado es importante para comprender el flujo de trabajo y comprobar que se sigan buenas practicas.

- **Archivos relacionados:**
  - [INFORME.md](../../pocs/lab02/alex/actividad1/INFORME.md)
  - [Kilo Code](../../pocs/lab02/alex/actividad1/kilo-code/)
  - [Gemini CLI](../../pocs/lab02/alex/actividad1/gemini-cli/)
  - [Manual](../../pocs/lab02/alex/actividad1/manual/)
  
---

## Actividad 2: Integración de IA al Flujo del Capstone

Esta actividad es un **spike del equipo**: el contenido es común a los cuatro integrantes.

**Qué se pide:**

- **Mapeo del flujo:** analizar las fases del Capstone (planificación, codificación, pruebas y documentación) y marcar en qué puntos se podrá usar la IA.
- **Directrices de uso:** definir prácticas para un uso ético y seguro, con medidas de validación y revisión humana de todo material generado por IA.
- **Registro en el repositorio:** crear el documento `AI-Guidelines.md` en el repositorio del grupo, con las herramientas seleccionadas, los casos de uso, ejemplos y restricciones.

### 2.1. Mapeo del Flujo del Capstone

| Fase | Punto de uso de IA | Herramienta | Riesgos | Validación humana | Criterio de éxito (métrica) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Planificación | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| Codificación | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| Pruebas | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| Documentación | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |

### 2.2. Directrices de Uso Responsable

- **Uso ético y seguro:** `[Prácticas definidas: datos sensibles, licencias, atribución]`
- **Validación y revisión humana:** `[Quién revisa, qué se revisa y cuándo]`

### 2.3. Registro en el Repositorio (`AI-Guidelines.md`)

- **Enlace al documento:** `[Enlace a AI-Guidelines.md en el repositorio del grupo]`
- **Herramientas seleccionadas:** `[Lista]`
- **Casos de uso y ejemplos:** `[Resumen]`
- **Restricciones:** `[Resumen]`

---

## Actividad 3: Webinar API con Node.js, Express y TypeScript

Esta actividad es **individual**.

**Qué se pide:** una API mínima para recuperar y gestionar sesiones de webinar con API Key.

- **Stack:** Node.js, Express y TypeScript. Calidad con `eslint` y `prettier`. Base de datos: Cosmos DB o MongoDB local.
- **Configuración (`.env`):** `PORT=3005` y `DB_URL=<cadena-conexion>`.
- **Autenticación:** encabezado obligatorio `api-key`, con dos alcances: `standard` (básico) y `admin` (gestión).
- **Endpoints** (base `/webinar`):

  | Método y ruta | Descripción | Alcance |
  | :--- | :--- | :--- |
  | `GET /health` | Estado de la API | Libre |
  | `GET /sessions?accessToken=<string>` | Devuelve `SessionData` | `standard` o `admin` |
  | `POST /sessions` | Crea una sesión | `admin` |
  | `GET /sessions` | Lista todas las sesiones | `admin` |
  | `DELETE /sessions/:sessionId` | Elimina una sesión | `admin` |
  | `POST /apikeys` | Crea una API Key `{ apiKey, scope }` | `admin` |

- **`SessionData`:** campos obligatorios `sessionId`, `accessCode`, `description` y `url`. Campos opcionales: `video.hmsToken`, `scene.glb`, `scene.videoPanels[]`, `netcode.url`, `netcode.room` y `netcode.accessToken`.
- **Entregar:** código funcionando con conexión a la base de datos, un README breve (configuración de `.env`, cómo ejecutar y ejemplos de petición con `api-key`) y 1 prueba básica (unitaria o de integración) para un endpoint.

### 3.1. Implementacion y evidencia

- **Base de datos utilizada:** `MongoDB local`, usando el servicio `mongod` de mi maquina y conectado con `Mongoose`.
- **Codigo fuente:** [pocs/lab02/alex/actividad3](../../pocs/lab02/alex/actividad3/)

  Se implementaron los 6 endpoints bajo `/webinar` con autenticacion por `api-key` y los alcances `standard` y `admin`. `SessionData` incluye solo los 4 campos obligatorios (`sessionId`, `accessCode`, `description` y `url`), y el servidor genera un `accessToken` al crear cada sesion para poder consultarla. Los campos opcionales no se implementaron.

- **Como ejecutar y configuracion de `.env`:** se configura el `.env` con `PORT=3005` y `DB_URL=mongodb://127.0.0.1:27017/webinar_db`. Con MongoDB corriendo, se ejecuta `npm install` y `npm run dev`. La primera vez que inicia, si no existe ninguna key `admin`, el servidor crea una y la muestra en consola, asi se evita tener un endpoint publico para crear el primer admin. Los ejemplos de peticion estan en el `README.md`.

```
# 1. configure env
cat > .env << 'EOF'
PORT=3005
DB_URL=mongodb://127.0.0.1:27017/webinar_db
EOF

# 2. Verificar estado mongo
sudo systemctl status mongod

# 3. Instalar dependencias
npm install

# 4. Iniciar la aplicaicon
npm run dev
```

- **Evidencia de funcionamiento:**
  - API en ejecucion y conexion con la BD: el servidor se conecta a `MongoDB`, crea la primera key `admin` y queda escuchando en el puerto 3005.

    ![alt text](../images/lab02/start-service-act3-AlexMamani.png)    

  - Ejemplo de peticion con `api-key`. Con la key `admin` se creo una sesion (201) con `POST /sessions`. Con una key `standard` se consulto la sesion por `accessToken` (200) con `GET /sessions?accessToken=` y se verifico que listar las sesiones con `GET /sessions` devuelve 403, ya que es una operacion solo para `admin`. Las keys se guardan hasheadas (SHA-256) en la BD.

    ![alt text](../images/lab02/request-admin-create-AlexMamani.png)

    ![alt text](../images/lab02/request-standard-AlexMamani.png)

- **Prueba basica ejecutada:** prueba de integracion con `Vitest` y `Supertest` sobre `GET /webinar/health`, que responde 200 sin necesidad de `api-key`. Resultado: 1/1 aprobada.

  ![alt text](../images/lab02/tests-act3-AlexMamani.png)


- **Dificultades y ajustes:**
  - **Instalacion de dependencias:** al instalar aparecio un error `ETARGET` por una version inexistente de `typescript-eslint` en el `package.json`, y luego `Vitest` fallo por el binario nativo (bug de npm con dependencias). Se vio que esto sucedio al pedirle a `Kilo` las configuraciones basicas del entorno, asi que decidimos borrar `node_modules` y `package-lock.json`, y reinstalar sin versiones fijas.
  - **Definir donde va cada responsabilidad:** al ser una API pequenha, vimos que habia que organizarla sin sobredisenharla, pero tampoco mezclar todo en pocos archivos. Decidimos separarla en capas con responsabilidad unica: `routes` (que ruta exige que alcance), `middlewares` (control de acceso), `controllers` (logica de cada endpoint), `models` (esquemas de `Mongoose` e interfaces) y `utils` (funciones auxiliares). Las dependencias van en una sola direccion, de las rutas hacia los modelos, y los `models` no dependen de ninguna otra capa.
  - **Donde ubicar las interfaces:** se vio que algunas interfaces no representan datos de la BD (el resultado HTTP y el resultado de la autenticacion) y no era obvio donde ponerlas. Decidimos centralizar todas en `models`, para tener un unico lugar donde consultar los tipos y evitar dependencias circulares.
  - **Controladores con muchas ramas y repeticion:** al validar, autorizar y responder en cada endpoint, vimos que los controladores se llenaban de `if` con `return` anticipado y de llamadas repetidas a `res`. Decidimos aplicar programacion declarativa: cada controlador es una expresion que devuelve un resultado `{ status, body }`, las decisiones se resuelven con ternarios y funciones como `every` y `some`, y un adaptador (`handle`) convierte ese resultado en la respuesta HTTP. Con esto la logica de cada endpoint quedo mas facil de leer y de probar.
  - **Que va en `utils` y como separarlo:** la dificultad fue decidir el limite de cada archivo, y se dividio por tipo de responsabilidad:
    - `validators.ts`: validacion de entrada. Son funciones puras que actuan como `type guards` de TypeScript y comprueban que el `body` tenga la forma esperada antes de usarlo.
    - `http.ts`: abstraccion de la respuesta. Contiene el adaptador `handle` y los constructores de resultado (`ok`, `created`, `badRequest`, `notFound`, etc.), para que los controladores no conozcan detalles de Express.
    - `api-key.ts`: generacion, hash (SHA-256) y emision de las `api-key`, y la creacion de la primera key `admin` al arrancar el servidor.
  - **Decisiones dificiles al separar `utils`:**
    - Vimos que `api-key.ts` mezcla funciones puras (generar y hashear) con funciones que tocan la BD (`issueApiKey` y `ensureAdminKey`), por lo que queda en el limite entre un `util` y un `service`. Decidimos mantenerlo junto porque la logica es corta y el hash tambien lo necesita el middleware, y separarlo habria creado mas archivos que codigo.
    - Algo parecido paso con `requireScope`: responde directo con `res` en lugar de usar `handle`, porque necesita controlar el flujo con `next()`. Se acepto esa pequena inconsistencia para no forzar un patron donde no sencaja.
  - Se definio la gestion d ela DB como:
    - Ingesta (entrada): `express.json()` interpreta el `body`, `validators.ts` valida su forma y los controladores arman el objeto a guardar (por ejemplo, generan `sessionId` y `accessToken`). Los esquemas de `Mongoose` en `models` son la ultima barrera de validacion.
    - Persistencia: los controladores usan directamente los modelos de `Mongoose` (`create`, `find`, `findOne`, `deleteOne`), la conexion se aisla en `config/database.ts` y el middleware consulta `ApiKeyModel` para validar las keys.
    - Consultas (salida): el resultado de cada operacion pasa por `http.ts`, que define el codigo y el formato de la respuesta. Las lecturas usan `lean()` para devolver objetos planos y no documentos completos de `Mongoose`.
  - Al disnehar la estructura decidimos no implementar servicios porque vimos que no aportaba mucha logica. La API es pequenha (6 endpoints) y cada uno hace una sola operacion sobre la BD, asi que un `service` seria un intermediario que solo reenvia la llamada al modelo sin agregar logica, lo que va contra los principios `KISS` y `YAGNI`. Ademas los modelos de `Mongoose` ya cumplen el rol de acceso a datos. Vimos que tendria sentido agregarla si la logica crece, por ejemplo con reglas de negocio compartidas entre varios controladores, operaciones sobre varios modelos o transacciones.