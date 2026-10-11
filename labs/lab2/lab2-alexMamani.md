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

### 3.1. Implementación y evidencia

- **Base de datos utilizada:** `[Cosmos DB o MongoDB local]`
- **Código fuente:** [pocs/lab02/alex/actividad3](../../pocs/lab02/alex/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Alex Mamani]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Alex Mamani]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`
