# Software Development 6: Laboratory 2

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** IA en el Flujo de Desarrollo y API de Webinar  
**Fecha:** Semana 2, octubre 2026  
**Scrum Master de la semana:** Cristian Galeano  

---

## Objetivos del Laboratorio

1. **Experimentar dos herramientas de IA** en el flujo de desarrollo: Kilo Code (editor) y Gemini CLI (terminal).
2. **Evaluar la calidad** del código, las pruebas y la documentación generados por IA, y compararlos con una implementación manual.
3. **Identificar beneficios y limitaciones** de la IA aplicables al Capstone.
4. **Definir dónde y cómo se aplicará la IA** en el flujo del Capstone y establecer directrices de uso responsable (`AI-Guidelines.md`).
5. **Implementar una API mínima de webinar** con Node.js, Express y TypeScript, protegida con API Key (alcances `standard` y `admin`).

---

### Convenciones de la Semana

- **Imágenes de este laboratorio:** `labs/images/lab02/`, con el nombre `<descripcion>-<Nombre>.png` (por ejemplo `kilo-prompt-Cristian.png`).
- **Código individual:** `pocs/lab02/<nombre>/`, donde `<nombre>` es `cristian`, `catriel`, `alex` o `emanuel`. Cada carpeta tiene `actividad1/` (con `kilo-code/`, `gemini-cli/` y `manual/`) y `actividad3/`. Ver [pocs/lab02/README.md](../pocs/lab02/README.md).

---

## Actividad 1: Exploración Rápida con Kilo Code + Gemini CLI

Esta actividad es **individual**: cada integrante completa su propia sección.

**Qué se pide a cada integrante:**

- Usar **ambas** herramientas: Kilo Code (extensión de VS Code) y Gemini CLI (terminal). Si alguna no está disponible, se sustituye por otra IA y se anota en el informe.
- Resolver **la misma tarea** en las dos herramientas. Se elige UNA:
  - **API simple:** `GET /hello` que devuelve `{ message: "Hello, <name>" }`, lee `name` desde la query y valida la entrada.
  - **Función aislada:** `formatTicket(eventName, date)` que devuelve una cadena formateada y gestiona entradas inválidas.
- Pedir a la IA: el código, **2 pruebas automatizadas** (por ejemplo un caso válido y uno inválido) y un **README breve**.
- Registrar los resultados: capturas de los prompts y las respuestas, y los ajustes que fue necesario hacer para que funcione.
- Implementar **manualmente** la misma tarea (sin IA) y comparar en 4 ítems: tiempo, claridad, errores encontrados y rendimiento (si aplica).
- Entregar: código y pruebas funcionando, `README.md` (2 a 5 líneas) e `INFORME.md` (prompts usados, una tabla comparativa y 3 aprendizajes personales).

---

### 1.A. Cristian Galeano

#### 1.A.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** `[API GET /hello o función formatTicket]`
- **Prompts usados (cortos):**
  - Kilo Code: `[Prompt utilizado]`
  - Gemini CLI: `[Prompt utilizado]`
- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code: `[Insertar captura de pantalla de Cristian Galeano]`
  - Gemini CLI: `[Insertar captura de pantalla de Cristian Galeano]`
- **Ajustes necesarios para que funcione:** `[Dependencias instaladas, correcciones realizadas]`
- **Código y pruebas:** [pocs/lab02/cristian/actividad1](../pocs/lab02/cristian/actividad1/)

#### 1.A.2. Comparación manual y aprendizajes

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

### 1.B. Catriel Pereira

#### 1.B.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** `[API GET /hello o función formatTicket]`
- **Prompts usados (cortos):**
  - Kilo Code: `[Prompt utilizado]`
  - Gemini CLI: `[Prompt utilizado]`
- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code: `[Insertar captura de pantalla de Catriel Pereira]`
  - Gemini CLI: `[Insertar captura de pantalla de Catriel Pereira]`
- **Ajustes necesarios para que funcione:** `[Dependencias instaladas, correcciones realizadas]`
- **Código y pruebas:** [pocs/lab02/catriel/actividad1](../pocs/lab02/catriel/actividad1/)

#### 1.B.2. Comparación manual y aprendizajes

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

### 1.C. Alex Mamani

#### 1.C.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** `[API GET /hello o función formatTicket]`
- **Prompts usados (cortos):**
  - Kilo Code: `[Prompt utilizado]`
  - Gemini CLI: `[Prompt utilizado]`
- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code: `[Insertar captura de pantalla de Alex Mamani]`
  - Gemini CLI: `[Insertar captura de pantalla de Alex Mamani]`
- **Ajustes necesarios para que funcione:** `[Dependencias instaladas, correcciones realizadas]`
- **Código y pruebas:** [pocs/lab02/alex/actividad1](../pocs/lab02/alex/actividad1/)

#### 1.C.2. Comparación manual y aprendizajes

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

### 1.D. Emanuel Gamarra

#### 1.D.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** `[API GET /hello o función formatTicket]`
- **Prompts usados (cortos):**
  - Kilo Code: `[Prompt utilizado]`
  - Gemini CLI: `[Prompt utilizado]`
- **Evidencia (capturas de prompts y respuestas):**
  - Kilo Code: `[Insertar captura de pantalla de Emanuel Gamarra]`
  - Gemini CLI: `[Insertar captura de pantalla de Emanuel Gamarra]`
- **Ajustes necesarios para que funcione:** `[Dependencias instaladas, correcciones realizadas]`
- **Código y pruebas:** [pocs/lab02/emanuel/actividad1](../pocs/lab02/emanuel/actividad1/)

#### 1.D.2. Comparación manual y aprendizajes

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

## Actividad 2: Integración de IA al Flujo del Capstone (Spike)

Esta actividad es un **spike**, quien completa esta sección. Se mantiene separada de las secciones individuales.

**Qué se pide:**

- **Mapeo del flujo:** analizar las fases del Capstone (planificación, codificación, pruebas y documentación) y marcar en qué puntos se podrá usar la IA.
- **Directrices de uso:** definir prácticas para un uso ético y seguro, con medidas de validación y revisión humana de todo material generado por IA.
- **Registro en el repositorio:** crear el documento `AI-Guidelines.md` en el repositorio del grupo, con las herramientas seleccionadas, los casos de uso, ejemplos y restricciones.

**Lo que evalúa la rúbrica en esta actividad:**

- Un mapa del flujo con puntos de uso, riesgos, validación humana y criterios de éxito medibles.
- Una guía completa y aplicable, lista para usar: herramientas, casos, límites, seguridad y ética, y revisión humana.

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

Esta actividad es **individual**: cada integrante implementa la API y completa su propia sección.

**Qué se pide a cada integrante:** una API mínima para recuperar y gestionar sesiones de webinar con API Key.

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

---

### 3.A. Cristian Galeano

- **Base de datos utilizada:** `[Cosmos DB o MongoDB local]`
- **Código fuente:** [pocs/lab02/cristian/actividad3](../pocs/lab02/cristian/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Cristian Galeano]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Cristian Galeano]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`

---

### 3.B. Catriel Pereira

- **Base de datos utilizada:** `[Cosmos DB o MongoDB local]`
- **Código fuente:** [pocs/lab02/catriel/actividad3](../pocs/lab02/catriel/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Catriel Pereira]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Catriel Pereira]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`

---

### 3.C. Alex Mamani

- **Base de datos utilizada:** `[Cosmos DB o MongoDB local]`
- **Código fuente:** [pocs/lab02/alex/actividad3](../pocs/lab02/alex/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Alex Mamani]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Alex Mamani]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`

---

### 3.D. Emanuel Gamarra

- **Base de datos utilizada:** `[Cosmos DB o MongoDB local]`
- **Código fuente:** [pocs/lab02/emanuel/actividad3](../pocs/lab02/emanuel/actividad3/)
- **Cómo ejecutar y configuración de `.env`:** `[Resumen de los pasos]`
- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD: `[Insertar captura de pantalla de Emanuel Gamarra]`
  - Ejemplo de petición con `api-key` (alcances `standard` y `admin`): `[Insertar captura de pantalla de Emanuel Gamarra]`
- **Prueba básica ejecutada:** `[Endpoint probado y captura del resultado]`
- **Dificultades y ajustes:** `[Problemas encontrados y cómo se resolvieron]`

---

## Reflexión Grupal e Individual

### Beneficios y Limitaciones de la IA para el Capstone

- **Beneficios identificados:** `[Resumen del equipo a partir de las pruebas de la Actividad 1]`
- **Limitaciones identificadas:** `[Resumen del equipo a partir de las pruebas de la Actividad 1]`

### Aprendizajes Clave

- **Cristian Galeano:** `[Reflexión individual sobre aprendizajes obtenidos]`
- **Catriel Pereira:** `[Reflexión individual sobre aprendizajes obtenidos]`
- **Alex Mamani:** `[Reflexión individual sobre aprendizajes obtenidos]`
- **Emanuel Gamarra:** `[Reflexión individual sobre aprendizajes obtenidos]`

### Próximos Desafíos Identificados

- `[Primer desafío para las siguientes fases]`
- `[Segundo desafío para las siguientes fases]`
