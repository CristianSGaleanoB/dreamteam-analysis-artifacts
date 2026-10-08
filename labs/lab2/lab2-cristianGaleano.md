# Software Development 6: Laboratory 2 - Cristian Galeano

**Estudiante:** Cristian Galeano  
**Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** IA en el Flujo de Desarrollo y API de Webinar  
**Fecha:** Semana 2, octubre 2026  

---

## Objetivos del Laboratorio

1. **Experimentar dos herramientas de IA** en el flujo de desarrollo: Kilo Code (editor) y Gemini CLI (terminal).
2. **Evaluar la calidad** del código, las pruebas y la documentación generados por IA, y compararlos con una implementación manual.
3. **Identificar beneficios y limitaciones** de la IA aplicables al Capstone.
4. **Definir dónde y cómo se aplicará la IA** en el flujo del Capstone y establecer directrices de uso responsable (`AI-Guidelines.md`).
5. **Implementar una API mínima de webinar** con Node.js, Express y TypeScript, protegida con API Key (alcances `standard` y `admin`).

---

## Actividad 1: Exploración Rápida con Kilo Code + Gemini CLI

Esta actividad es **individual**.

**Qué se pide:**

- Usar **ambas** herramientas: Kilo Code (extensión de VS Code) y Gemini CLI (terminal). Si alguna no está disponible, se sustituye por otra IA y se anota en el informe.
- Resolver **la misma tarea** en las dos herramientas. Se elige UNA:
  - **API simple:** `GET /hello` que devuelve `{ message: "Hello, <name>" }`, lee `name` desde la query y valida la entrada.
  - **Función aislada:** `formatTicket(eventName, date)` que devuelve una cadena formateada y gestiona entradas inválidas.
- Pedir a la IA: el código, **2 pruebas automatizadas** (por ejemplo un caso válido y uno inválido) y un **README breve**.
- Registrar los resultados: capturas de los prompts y las respuestas, y los ajustes que fue necesario hacer para que funcione.
- Implementar **manualmente** la misma tarea (sin IA) y comparar en 4 ítems: tiempo, claridad, errores encontrados y rendimiento (si aplica).
- Entregar: código y pruebas funcionando, `README.md` (2 a 5 líneas) e `INFORME.md` (prompts usados, una tabla comparativa y 3 aprendizajes personales).

### 1.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** `[API GET /hello o función formatTicket]`
- **Prompts usados (cortos):**
  - Kilo Code: `[Prompt utilizado]`
  - Gemini CLI: `[Prompt utilizado]`
- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code: `[Insertar captura de pantalla de Cristian Galeano]`
  - Gemini CLI: `[Insertar captura de pantalla de Cristian Galeano]`
- **Ajustes necesarios para que funcione:** `[Dependencias instaladas, correcciones realizadas]`
- **Código y pruebas:** [pocs/lab02/cristian/actividad1](../../pocs/lab02/cristian/actividad1/)

### 1.2. Comparación manual y aprendizajes

- **Implementación manual (sin IA):** `[Descripción breve y enlace al código]`
- **Tabla comparativa:**

  | Ítem | Kilo Code | Gemini CLI | Manual |
  | :--- | :--- | :--- | :--- |
  | Tiempo | `[ ]` | `[ ]` | `[ ]` |
  | Claridad | `[ ]` | `[ ]` | `[ ]` |
  | Errores encontrados | `[ ]` | `[ ]` | `[ ]` |
  | Rendimiento (si aplica) | `[ ]` | `[ ]` | `[ ]` |

- **Conclusiones accionables:** `[Qué herramienta conviene usar y en qué casos]`
- **3 aprendizajes personales:** `[Primer aprendizaje]`, `[Segundo aprendizaje]`, `[Tercer aprendizaje]`
- **Enlaces a los entregables:** `[README.md]` e `[INFORME.md]`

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
- **Código fuente:** [pocs/lab02/cristian/actividad3](../../pocs/lab02/cristian/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Cristian Galeano]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Cristian Galeano]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`
