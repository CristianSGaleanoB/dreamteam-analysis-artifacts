# Software Development 6: Laboratory 2

**Estudiante:** Catriel Pereira  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Informe Integral de Laboratorio 2 (IA en el Flujo de Desarrollo y API de Webinar)
**Fecha:** 11 de octubre, 2026

**Repositorio Remoto GitLab:** <https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts>

---

## Introduccion

El presente laboratorio consolida la experimentación práctica con herramientas de inteligencia artificial aplicadas a la ingeniería de software y el desarrollo de servicios web backend. El trabajo se articula en tres actividades interconectadas:

1. **Actividad #1 (Individual):** Comparación empírica entre Kilo Code (IA en IDE), Antigravity CLI / Agy (IA en terminal, reemplazo de Gemini CLI) y desarrollo manual sin asistencia para una función con validación de entradas (`formatTicket`), incluyendo análisis de métricas y micro-benchmarks.
2. **Actividad #2 (Spike de Equipo):** Mapeo del ciclo de vida del Capstone de modernización de Paperless-ngx basado en el marco **AI-DLC (AI-Driven Development Life Cycle)** de AWS, definiendo directrices éticas, responsabilidades y el documento formal [AI-Guidelines.md en GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/AI-Guidelines.md)
3. **Actividad #3 (Individual):** Construcción de la **Webinar API** con Node.js, Express, TypeScript (ESM nativo) y MongoDB en Docker, con autenticación basada en API Key (`standard` y `admin`), tipado riguroso, pruebas automatizadas y documentación completa.

---

## Actividad 1: Exploración Rápida con Kilo Code + Gemini CLI

Esta actividad evaluó el impacto de asistentes de IA en editor versus terminal frente al desarrollo manual tradicional.

### 1.1. Prueba práctica con herramientas de IA

- **Tarea elegida:** Función aislada `formatTicket(eventName, date)` que genera una cadena formateada `<eventName> - <DD/MM/YYYY>` y valida rigurosamente entradas anómalas (lanzando `Error` ante nombres vacíos o fechas inválidas).
- **Herramientas utilizadas:**
  - **Kilo Code:** Extensión de código abierto para VS Code que opera como agente conversacional integrado en el editor.
  - **Antigravity CLI (`agy`):** Agente de línea de comandos de Google. Sustituyó a Gemini CLI debido a que Google retiró Gemini CLI para cuentas personales en junio de 2026, consolidando su flujo en Antigravity CLI.
- **Prompt base utilizado (idéntico en ambas herramientas):**

  ```text
  Crea una función aislada en JavaScript (Node.js, ES Modules) llamada
  formatTicket(eventName, date) que devuelva una cadena formateada.

  Requisitos:
  - Formato de salida: "<eventName> - <DD/MM/YYYY>"  (ej: "Concierto - 25/12/2026")
  - Validar entradas: eventName debe ser string no vacío (ignorar espacios);
    date debe ser un Date válido o un string parseable.
  - Si la entrada es inválida, lanzar un Error con mensaje claro.
  - Sin dependencias externas en el código de producción.

  Entrega estos archivos:
  1. formatTicket.js
  2. formatTicket.test.js con 2 pruebas automatizadas con Jest
     (un caso válido y uno inválido)
  3. README.md breve (2-5 líneas) con cómo ejecutar y probar
  4. package.json con el script "test"
  ```

#### Evidencia de ejecución (capturas de prompts y respuestas)

- **Instalación y uso de Kilo Code:**

![Kilo Code Extension](../../pocs/lab02/catriel/actividad1/images/kiloCodeExtension.png)

*Figura 1.1: Instalación de la extensión Kilo Code en el editor VS Code.*

![Kilo Code en VS Code](../../pocs/lab02/catriel/actividad1/images/kiloCodeOnVsc.png)

*Figura 1.2: Kilo Code generando la solución dentro del panel lateral del editor.*

- **Instalación y uso de Antigravity CLI (`agy`):**

![Agy CLI en uso](../../pocs/lab02/catriel/actividad1/images/agyInUse.png)

*Figura 1.3: Antigravity CLI activo en la terminal.*

![Agy CLI en acción](../../pocs/lab02/catriel/actividad1/images/agyInAction.png)

*Figura 1.4: Procesamiento del prompt en Antigravity CLI.*

![Agy CLI preguntas](../../pocs/lab02/catriel/actividad1/images/agyAsking.png)

*Figura 1.5: Interacción y confirmación de pasos por parte de Agy CLI.*

![Agy CLI respuesta](../../pocs/lab02/catriel/actividad1/images/agyResponse.png)

*Figura 1.6: Salida y generación de archivos en la terminal.*

#### Ajustes necesarios para el funcionamiento

| Herramienta | Problema detectado | Corrección aplicada |
| :--- | :--- | :--- |
| **Kilo Code** | No realizaba validación estricta de desbordamiento de días/meses ni strings compuestos únicamente por espacios. | Se introdujo un prompt correctivo solicitando validación explícita con expresiones regulares y saneamiento mediante `.trim()`. |
| **Agy CLI** | Generó comentarios explicativos en español en medio del código y requirió confirmaciones interactivas paso a paso. | Se solicitó un refinamiento para mantener el código en inglés y limpio de comentarios superfluos. |

- **Código y pruebas completas en el repositorio:**
  - Directorio principal: `pocs/lab02/catriel/actividad1` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/catriel/actividad1))
  - Solución Kilo Code: `pocs/lab02/catriel/actividad1/kilo-code` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/catriel/actividad1/kilo-code))
  - Solución Agy CLI: `pocs/lab02/catriel/actividad1/agy-cli` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/catriel/actividad1/agy-cli))
  - Solución Manual: `pocs/lab02/catriel/actividad1/manual` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/catriel/actividad1/manual))
  - Informe detallado de la actividad: `pocs/lab02/catriel/actividad1/INFORME.md` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad1/INFORME.md))

---

### 1.2. Comparación manual y aprendizajes

Para contrastar el código generado por IA, se desarrolló una implementación manual rigurosa en `formatTicket.js` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad1/manual/formatTicket.js)). Dicha versión contempló un error típico que los modelos suelen pasar por alto: cuando en JavaScript se analiza una cadena con formato ISO puro como `"2026-12-25"`, se interpreta por defecto en UTC; en husos horarios occidentales (como La Paz, UTC-4), esto puede provocar que la fecha mostrada corresponda al **día anterior**.

#### Tabla comparativa (4 ítems clave)

| Ítem | Kilo Code (Editor) | Gemini / Agy CLI (Terminal) | Implementación Manual |
| :--- | :--- | :--- | :--- |
| **Tiempo (minutos)** | **7 min** (incluye prompt inicial y ajuste de validación) | **7 min** (incluye generación completa y refinamiento) | **50 min** (diseño, codificación de validaciones edge-case, tests y README) |
| **Claridad (código, tests, README)** | **4 / 5** (código conciso, README estructurado, tests directos) | **4 / 5** (código muy legible y modular, buena suite de pruebas) | **5 / 5** (código altamente documentado, control minucioso de zona horaria) |
| **Errores encontrados** | **1 error:** validación inicial incompleta ante strings de espacios en blanco y desbordamiento de calendario. | **1 error:** presencia de comentarios redundantes y confirmaciones interactivas lentas. | **0 errores:** control exhaustivo desde el diseño inicial. |
| **Rendimiento (1M iteraciones)** | **~0.16 µs/op** (~160 ms total): usa `date.match()` y admite números, sacrificando validaciones estrictas. | **~0.20 µs/op** (~200 ms total): usa `RegExp.exec()` y validación de rangos explícita. | **~0.21 µs/op** (~210 ms total): validación completa y robusta de zona horaria y calendario. |

#### Evidencia del Benchmark

Se ejecutó un script de estrés con un millón de iteraciones (`benchmark.mjs` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad1/benchmark.mjs))):

![Resultados del Benchmark](../../pocs/lab02/catriel/actividad1/images/benchmarks.png)
*Figura 1.7: Micro-benchmark comparando rendimiento por operación entre las tres soluciones.*

#### Conclusiones accionables

- **Kilo Code (Editor):** Es ideal para autocompletado en caliente, refactorizaciones locales y asistencia contextual inmediata mientras se navega el código fuente.
- **Antigravity CLI (Terminal):** Sobresale en la generación de paquetes y artefactos completos (`package.json`, código fuente, tests automatizados y documentación) en una única transacción de comandos.
- **Desarrollo Manual:** Resulta insustituible para definir la estrategia de negocio y detectar casos límite sutiles (como parsing de fechas y zonas horarias locales) que los asistentes suelen ignorar por defecto.

#### 3 Aprendizajes personales

1. **La validación estricta no penaliza el rendimiento:** Incorporar validación profunda de rangos de días, meses y descarte de espacios en blanco apenas incrementó el tiempo de cómputo en un ~5% en micro-benchmarks. Validar rigurosamente es sinónimo de resiliencia y no de lentitud.
2. **Los atajos de parsing marcan la diferencia entre fallo y éxito en producción:** Kilo Code utilizó un atajo que admitía números y no controlaba desbordamientos. En entornos productivos, las fallas silenciosas en parsing de fechas representan incidentes graves en bases de datos y reportes.
3. **La consistencia y mantenibilidad superan a la velocidad micro-optimizada:** Las implementaciones con validaciones explícitas facilitan la lectura y auditoría en revisiones de código de equipo. Ahorrar microsegundos no justifica introducir código frágil.

---

## Actividad 2: Integración de IA al Flujo del Capstone

Esta actividad corresponde al spike grupal desarrollado por el **DreamTeam** para la modernización arquitectónica de **Paperless-ngx** (extracción de los módulos de **OCR** y **Búsqueda** como microservicios containerizados mediante el patrón Strangler Fig y una capa anticorrupción).

Se adoptó de manera formal el marco **AI-DLC (AI-Driven Development Life Cycle)** presentado por AWS en 2025, adaptándolo a un esquema ágil para un equipo de 4 integrantes y 10 semanas de duración.

### 2.1. Mapeo del Flujo del Capstone

| Fase | Punto de uso de IA | Herramienta | Riesgos | Validación humana | Criterio de éxito (métrica) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Planificación** | Redacción de requisitos e historias de usuario; descomposición en Unidades de Trabajo (OCR, Búsqueda, ACL, IAM, CI/CD); análisis de acoplamientos del monolito Django. | AI-DLC (perfil Classic) con opencode o asistente CLI compatible | Requisitos alucinados; fronteras de módulo equívocas; decisiones críticas delegadas sin criterio de ingeniería. | Sesión grupal de Mob Elaboration; aprobación humana en cada etapa; decisiones de arquitectura e IAM registradas en ADR con 2 aprobaciones. | 100% de las historias de usuario con criterios de aceptación formalmente validados antes de implementar. |
| **Codificación** | Generación de código repetitivo (DTOs, controladores, esquemas Mongoose/SQL); refactorización de código legado; borradores de consumidores/productores de eventos y Dockerfiles. | AI-DLC (perfiles Classic/Express) y Kilo Code en IDE | Inyección de vulnerabilidades; dependencias inexistentes o con licencias incompatibles; fuga de secretos en prompts. | Code review en cada PR (revisión estándar con 1 revisor; reforzada con 2 revisores para ACL/mensajería; crítica con responsable de seguridad). El autor debe saber explicar cada línea. | 100% de los PRs con declaración explícita de uso de IA; 0 secretos detectados mediante escaneo automatizado. |
| **Pruebas** | Esbozo de pruebas unitarias, de integración y contratos OpenAPI; identificación de casos borde y generación de datos sintéticos. | Asistente de IA en etapa Build & Test de AI-DLC | Pruebas "tautológicas" que pasan sin aserciones reales; falsa sensación de cobertura; uso inadvertido de datos reales sensibles. | Confirmación de que cada prueba falla cuando debe fallar; ejecución obligatoria en pipeline de CI; aprobación humana de casos borde. | Cobertura mínima acordada del 70% en servicios extraídos; 100% de pruebas de integración en verde en CI. |
| **Documentación** | Borradores de README, especificaciones OpenAPI, contratos de mensajería asíncrona y bitácoras de retrospectiva. | Asistente de IA integrado en terminal/IDE | Discrepancia entre la documentación y el comportamiento real del software; atribuciones erróneas. | Verificación manual ejecutando paso a paso las guías desde un entorno limpio; contraste con contratos activos. | Cualquier miembro del equipo puede desplegar y ejecutar el servicio siguiendo exclusivamente la documentación. |

---

### 2.2. Directrices de Uso Responsable

- **Uso ético y seguro:**
  - Prohibición estricta de compartir secretos, API Keys, tokens de acceso, archivos `.env` o cadenas de conexión con herramientas de IA.
  - Para los módulos de OCR y Búsqueda se utilizan **exclusivamente documentos sintéticos**. Jamás se introducen documentos con datos personales o confidenciales.
  - El código generado se audita bajo el principio de **cero confianza (Zero Trust)**: se verifica la legitimidad de cada biblioteca externa, su vigencia y la compatibilidad de licencias con el ecosistema de Paperless-ngx.
  - Toda consulta a la IA se realiza bajo **higiene de contexto (Context Engineering)**, proporcionando solo los archivos mínimos necesarios y evitando volcar repositorios completos.
- **Validación y revisión humana obligatoria:**
  - **Puertas de aprobación:** Cada etapa del flujo AI-DLC culmina con una validación humana explícita.
  - **Checklists para PRs:** El autor verifica entendimiento línea por línea, pruebas locales y ausencia de credenciales; el revisor valida intención de negocio, seguridad y cobertura.
  - **Niveles de revisión diferenciados:**
    - *Estándar (1 revisor + CI verde):* DTOs, código repetitivo, pruebas y documentación.
    - *Reforzado (2 revisores + pruebas de integración):* Capa anticorrupción, eventos/mensajería e infraestructura Docker.
    - *Crítico (Responsable de seguridad + 2 revisores):* Autenticación, autorización, tokens y manejo de secretos.
  - **Rol de AI Steward:** Un integrante del equipo asume semanalmente de forma rotativa la verificación del cumplimiento de estas pautas y la actualización de lecciones aprendidas.

---

### 2.3. Registro en el Repositorio (`AI-Guidelines.md`)

Las políticas completas han quedado formalizadas en la raíz del repositorio institucional:

- **Documento oficial:** `AI-Guidelines.md` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/AI-Guidelines.md))
- **Documento base de spike:** `labs/lab2/act2.md` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/labs/lab2/act2.md))
- **Herramientas registradas:** AI-DLC Workflows, opencode (agente CLI nativo), Gemini / Antigravity CLI y Kilo Code.
- **Casos de uso y ejemplos:** Arranque de extracción de OCR con `/aidlc classic`, pruebas de contrato OpenAPI, consumidores de eventos idempotentes con reintentos exponenciales y catálogo de antipatrones a evitar.
- **Restricciones esenciales:** Cero secretos en prompts, no delegar lógica de autorización en la IA, no incorporar dependencias sin auditoría previa y prohibición total de aprobaciones automáticas de etapas sin lectura humana.

---

## Actividad 3: Webinar API con Node.js, Express y TypeScript

Para esta actividad se diseñó, implementó y verificó una API REST modular para la gestión de sesiones de webinar, protegida mediante autenticación por `api-key` y control de acceso basado en alcances (`standard` y `admin`).

### 3.1. Arquitectura y Tecnologías Empleadas

- **Lenguaje y Entorno:** Node.js (>= 20) con **ES Modules nativo** (`"type": "module"` en `package.json` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad3/package.json))).
- **Framework Web:** Express con tipado estricto en TypeScript.
- **Base de Datos:** MongoDB containerizado localmente en Docker (`mongo:7`), orquestado mediante `docker-compose.yml` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad3/docker-compose.yml)).
- **Calidad de Código:** ESLint 10 con flat config (`typescript-eslint`) y Prettier 3 configurados con chequeos automáticos.
- **Código Fuente Completo:** `pocs/lab02/catriel/actividad3` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/catriel/actividad3)).
- **Documentación Técnica:** `README.md` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad3/README.md)).

```text
pocs/lab02/catriel/actividad3/
├── docker-compose.yml             # Despliegue de MongoDB en Docker
├── .env.example                   # Plantilla de variables de entorno
├── .env                           # Configuración local (ignorado en git)
├── eslint.config.js               # Reglas ESLint con TypeScript-ESLint
├── .prettierrc                    # Formato de código consistente
├── package.json                   # Dependencias y scripts de ejecución
├── tsconfig.json                  # Configuración TS NodeNext/ESNext
├── README.md                      # Documentación completa y ejemplos curl
├── src/
│   ├── config/env.ts              # Lectura y validación de variables de entorno
│   ├── database/
│   │   ├── connection.ts          # Conexión Mongoose a MongoDB
│   │   └── seed.ts                # Inicialización de la API Key administradora
│   ├── types/
│   │   ├── session.types.ts       # Interfaces para SessionData y DTOs
│   │   ├── apiKey.types.ts        # Tipos y alcances para ApiKey
│   │   └── express.d.ts           # Extensión de tipos de Request de Express
│   ├── models/
│   │   ├── session.model.ts       # Esquema Mongoose para SessionData
│   │   └── apiKey.model.ts        # Esquema Mongoose para ApiKey
│   ├── middlewares/
│   │   ├── auth.middleware.ts     # Validación de api-key y autorización de scope
│   │   └── errorHandler.middleware.ts # Manejo centralizado de 404 y 500
│   ├── controllers/
│   │   ├── session.controller.ts  # Controladores para sesiones de webinar
│   │   └── apiKey.controller.ts   # Controlador para generación de claves
│   ├── routes/
│   │   └── webinar.routes.ts      # Enrutador base (/webinar)
│   ├── app.ts                     # Configuración de Express
│   └── server.ts                  # Arranque del servidor y apagado grácil
└── tests/
    └── webinar.test.ts            # Suite de pruebas de integración con supertest
```

---

### 3.2. Configuración y Ejecución

#### Variables de Entorno (`.env`)

```env
PORT=3005
DB_URL=mongodb://localhost:27017/webinar_db
DEFAULT_ADMIN_KEY=admin-secret-key-12345
```

#### Pasos para la puesta en marcha

```bash
# 1. Iniciar MongoDB en contenedor Docker
docker compose up -d

# 2. Instalar dependencias
pnpm install

# 3. Ejecutar pruebas automatizadas
pnpm test

# 4. Iniciar en modo desarrollo
pnpm run dev

# 5. Compilar y ejecutar en producción
pnpm run build
pnpm start
```

---

### 3.3. Matriz de Endpoints Implementados

Base URL: `/webinar`

| Método y Ruta | Descripción | Alcance requerido | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET /webinar/health` | Estado y uptime de la API | **Libre** (sin autenticación) | `200` |
| `GET /webinar/sessions?accessToken=<string>` | Recupera una sesión por su token/código de acceso | `standard` o `admin` | `200`, `401`, `404` |
| `GET /webinar/sessions` | Lista todas las sesiones registradas | `admin` | `200`, `401`, `403` |
| `POST /webinar/sessions` | Registra una nueva sesión con datos multimedia y 3D | `admin` | `201`, `400`, `401`, `403`, `409` |
| `DELETE /webinar/sessions/:sessionId` | Elimina una sesión específica por su ID | `admin` | `200`, `400`, `401`, `403`, `404` |
| `POST /webinar/apikeys` | Genera nuevas API Keys con alcance especificado | `admin` | `201`, `400`, `401`, `403`, `409` |

---

### 3.4. Modelo de Datos (`SessionData`)

La entidad implementada respeta con exactitud los requerimientos obligatorios y opcionales:

```typescript
export interface SessionData {
  // Campos obligatorios
  sessionId: string;
  accessCode: string;
  description: string;
  url: string;

  // Campos opcionales (avanzado)
  video?: {
    hmsToken?: string;
  };
  scene?: {
    glb?: string;
    videoPanels?: string[];
  };
  netcode?: {
    url?: string;
    room?: string;
    accessToken?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}
```

---

### 3.5. Evidencia de Pruebas de Integración y Ejecución

Se desarrolló una suite completa de **15 pruebas de integración** en `tests/webinar.test.ts` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad3/tests/webinar.test.ts)) empleando el test runner nativo de Node.js con `tsx --test` y `supertest`.

#### Salida de la Suite de Pruebas

```text
$ tsx --test tests/**/*.test.ts
◇ injected env (3) from .env
▶ Webinar API Integration Tests
  ▶ GET /webinar/health
    ✔ should return 200 with status ok without requiring an API key (18.63ms)
  ✔ GET /webinar/health (19.45ms)
  ▶ Authentication & Authorization
    ✔ should return 401 when api-key header is missing (4.47ms)
    ✔ should return 401 when api-key header is invalid (7.41ms)
    ✔ should return 403 when standard key tries to list all sessions without token (4.99ms)
  ✔ Authentication & Authorization (17.53ms)
  ▶ POST /webinar/sessions
    ✔ should return 403 when a standard key tries to create a session (18.40ms)
    ✔ should return 400 when required fields are missing (5.55ms)
    ✔ should successfully create a new session with admin key (12.32ms)
    ✔ should return 409 when creating session with duplicate sessionId (8.39ms)
  ✔ POST /webinar/sessions (45.47ms)
  ▶ GET /webinar/sessions
    ✔ should retrieve a session using accessToken with standard key (7.55ms)
    ✔ should retrieve all sessions when requested by admin without query param (7.02ms)
    ✔ should return 404 when accessToken is not found (5.30ms)
  ✔ GET /webinar/sessions (20.32ms)
  ▶ DELETE /webinar/sessions/:sessionId
    ✔ should delete session when requested by admin (10.73ms)
    ✔ should return 404 when deleting nonexistent session (4.24ms)
  ✔ DELETE /webinar/sessions/:sessionId (15.27ms)
  ▶ POST /webinar/apikeys
    ✔ should create a new standard API key when requested by admin (7.05ms)
    ✔ should return 400 when scope is invalid (4.00ms)
  ✔ POST /webinar/apikeys (11.38ms)
✔ Webinar API Integration Tests (209.03ms)
ℹ tests 15
ℹ suites 7
ℹ pass 15
ℹ fail 0
```

#### Ejemplos de peticiones `curl` verificadas

1. **Consulta de salud (Libre):**

   ```bash
   curl -s http://localhost:3005/webinar/health
   # Respuesta: {"status":"ok","uptime":10.88,"timestamp":"2026-10-14T01:53:36.240Z"}
   ```

2. **Generación de API Key con alcance `standard` (Requiere alcance `admin`):**

   ```bash
   curl -s -X POST http://localhost:3005/webinar/apikeys \
     -H "Content-Type: application/json" \
     -H "api-key: admin-secret-key-12345" \
     -d '{"scope": "standard"}'
   # Respuesta: {"apiKey":"key_0bc108897679caee59ca85efb9268a42","scope":"standard"}
   ```

3. **Creación de sesión completa (`admin`):**

   ```bash
   curl -s -X POST http://localhost:3005/webinar/sessions \
     -H "Content-Type: application/json" \
     -H "api-key: admin-secret-key-12345" \
     -d '{
       "sessionId": "webinar-demo-1",
       "accessCode": "code-demo-123",
       "description": "Demo Webinar for Node.js",
       "url": "https://webinar.jala-u.edu/demo-1",
       "video": { "hmsToken": "hms_tok_456" },
       "scene": { "glb": "room.glb", "videoPanels": ["screen.mp4"] },
       "netcode": { "url": "wss://net.jala-u.edu", "room": "demo", "accessToken": "net_tok_789" }
     }'
   ```

4. **Consulta con token por usuario `standard`:**

   ```bash
   curl -s -X GET "http://localhost:3005/webinar/sessions?accessToken=code-demo-123" \
     -H "api-key: key_0bc108897679caee59ca85efb9268a42"
   # Respuesta: 200 OK con el objeto SessionData
   ```

5. **Restricción de alcance `standard` en listado general:**

   ```bash
   curl -s -X GET "http://localhost:3005/webinar/sessions" \
     -H "api-key: key_0bc108897679caee59ca85efb9268a42"
   # Respuesta: 403 Forbidden: "Admin scope required to list all sessions. Provide an accessToken query parameter to retrieve a specific session."
   ```

6. **Eliminación de sesión (`admin`):**

   ```bash
   curl -s -X DELETE http://localhost:3005/webinar/sessions/webinar-demo-1 \
     -H "api-key: admin-secret-key-12345"
   # Respuesta: {"message":"Session deleted successfully","sessionId":"webinar-demo-1"}
   ```

---

### 3.6. Dificultades Encontradas y Soluciones Aplicadas

1. **Resolución de módulos ESM en TypeScript:**
   - *Problema:* El uso de `"type": "module"` en `package.json` exigía que todas las importaciones relativas incluyeran la extensión `.js` en tiempo de compilación.
   - *Solución:* Se configuró `tsconfig.json` con `module: "nodenext"` y `moduleResolution: "nodenext"`, añadiendo las extensiones explícitas `.js` en todo el árbol de código.
2. **Compatibilidad del linter:**
   - *Problema:* `typescript-eslint` presentaba incompatibilidad con la versión preeliminar TS 7.0 declarada inicialmente en `package.json`.
   - *Solución:* Se alineó la versión de TypeScript a `^5.8.2`, garantizando compatibilidad total con la especificación de ESLint 10 flat config.
3. **Arranque inicial de claves sin base de datos poblada:**
   - *Problema:* Al desplegar el contenedor de MongoDB limpio por primera vez, no existía ninguna API Key para autorizar la creación de la primera clave administradora (`POST /webinar/apikeys`).
   - *Solución:* Se implementó una rutina de seeding automático en `seed.ts` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/catriel/actividad3/src/database/seed.ts)) que verifica si existe una clave `admin`; de lo contrario, registra la clave configurada en `DEFAULT_ADMIN_KEY` del archivo `.env`, permitiendo pruebas y consumo inmediato.

---

## Conclusiones Generales del Laboratorio

1. **Sinergia entre herramientas de IA:** La combinación de asistentes en el editor (Kilo Code) y en la terminal (Antigravity CLI) cubre de forma balanceada tanto la agilidad en la escritura puntual de código como la orquestación estructurada de proyectos y tests.
2. **Imprescindibilidad de la gobernanza:** Adoptar marcos como **AI-DLC** y redactar directrices vivas como `AI-Guidelines.md` ([GitLab](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/AI-Guidelines.md)) evita la degradación técnica y protege al equipo de riesgos éticos y de seguridad (secretos, dependencias fantasma, alucinaciones de contratos).
3. **Rigor en la ingeniería de backend:** El éxito de la Webinar API demuestra que el código asistido por IA solo alcanza calidad de producción cuando se acompaña de tipado estricto, contenedores reproducibles (Docker para MongoDB), suites de prueba automatizadas y validación rigurosa de permisos.
