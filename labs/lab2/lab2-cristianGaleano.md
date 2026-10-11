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

- **Informe de la actividad:** [INFORME.md](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/cristian/actividad1/INFORME.md).
- **Tarea elegida:** API Express con TypeScript: `GET /hello?name=<nombre>` devuelve un saludo y, sin `name`, responde `400`.
- **Herramienta sustituta:** Antigravity reemplazó a Gemini CLI porque Gemini informó que el cliente ya no era soportado durante el inicio de sesión.
- **Resultado técnico:** las tres variantes tienen dos pruebas. Kilo requirió separar la aplicación del listener para eliminar un warning de Jest y `EADDRINUSE`; Antigravity y Manual ya usan `app.ts` y `server.ts` separados.

**Evidencia de Kilo Code**

![Prompt de Kilo](../images/lab02/kilo-prompt-Cristian.png)

![Respuesta de Kilo](../images/lab02/kilo-response-Cristian.png)

![Pruebas de Kilo](../images/lab02/kilo-tests-Cristian.png)

![Cronómetro de Kilo](../images/lab02/kilo-timer-Cristian.png)

**Evidencia de Antigravity**

![Prompt de Antigravity](../images/lab02/antigravity-prompt-Cristian.png)

![Respuesta de Antigravity](../images/lab02/antigravity-response-Cristian.png)

![Cronómetro de Antigravity](../images/lab02/antigravity-timer-Cristian.png)

**Evidencia manual**

![Código y cronómetro manual](../images/lab02/manual-code-timer-Cristian.png)

### 1.2. Comparación manual y aprendizajes

- **Informe y resultados confirmados:** [INFORME.md](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/cristian/actividad1/INFORME.md).

  | Ítem | Kilo Code | Antigravity (sustituye Gemini) | Manual |
  | :--- | :--- | :--- | :--- |
  | Tiempo | Herramienta: 3 min 45 s; cronómetro: 00:03:53,27. | Cronómetro: 00:04:59,07. | Cronómetro: 00:14:34,10. |
  | Claridad | Se corrigió el ciclo de vida del servidor. | `app.ts` define la API y `server.ts` inicia el listener. | Misma separación y normalización de espacios extremos con `trim()`. |
  | Errores encontrados | Warning de Jest y `EADDRINUSE`, corregidos. | Sin errores funcionales comprobados; README reducido a la extensión pedida. | Sin errores en `npm test` ni `npm run build`. |
  | Rendimiento | No medido; no aplica a la validación funcional mínima. | No medido; no aplica a la validación funcional mínima. | No medido; no aplica a la validación funcional mínima. |

- **Verificación manual:** `npm test` aprobó 1 suite y 2 pruebas; `npm run build` ejecutó `tsc` correctamente. El caso válido usa `Juan José` con espacios externos para comprobar que se conservan los espacios internos.
- **Aprendizajes:** revisar warnings además del resultado de las pruebas; separar aplicación y listener evita conflictos de puerto; y validar manualmente el código y la documentación generados por IA.

- **Archivos relacionados:**
  - [INFORME.md](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/cristian/actividad1/INFORME.md)
  - [Kilo Code](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/cristian/actividad1/kilo-code)
  - [Antigravity (sustituye Gemini CLI)](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/cristian/actividad1/antigravity)
  - [Manual](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/cristian/actividad1/manual)

---

## Actividad 2: Integración de IA al Flujo del Capstone

Esta actividad es un **spike del equipo**: el contenido es común a los cuatro integrantes.

**Qué se pide:**

- **Mapeo del flujo:** analizar las fases del Capstone (planificación, codificación, pruebas y documentación) y marcar en qué puntos se podrá usar la IA.
- **Directrices de uso:** definir prácticas para un uso ético y seguro, con medidas de validación y revisión humana de todo material generado por IA.
- **Registro en el repositorio:** crear el documento `AI-Guidelines.md` en el repositorio del grupo, con las herramientas seleccionadas, los casos de uso, ejemplos y restricciones.

**Cómo lo abordamos.** Nuestro Capstone consiste en modernizar Paperless-ngx, un sistema de gestión de documentos construido como monolito en Django, extrayendo dos módulos, OCR y Búsqueda, como microservicios containerizados. Los integraremos con el monolito mediante el patrón Strangler Fig y una capa anticorrupción, con IAM y observabilidad desde el inicio. Antes de decidir cómo usar IA en ese recorrido, partimos de una idea de la primera semana del curso: la IA acelera la ingeniería, pero no reemplaza la necesidad de un diseño robusto. Nuestro papel es orquestar la arquitectura, validar la seguridad y cuidar el contexto que le damos a las herramientas.

Para no improvisar, tomamos como marco **AI-DLC (AI-Driven Development Life Cycle)**, una metodología presentada por AWS en 2025. Su idea central es que la IA crea un plan, hace preguntas para obtener contexto e implementa solo después de que una persona valida, y que ese ciclo se repite en cada actividad. Elegir AI-DLC es una decisión del equipo, no un requisito del curso. Lo adaptamos en lugar de adoptarlo completo: su implementación de código abierto tiene cinco fases y 33 etapas, demasiada ceremonia para diez semanas y cuatro personas, así que usamos sus perfiles livianos (por ejemplo Classic o Express) y conservamos sus ideas más útiles: puertas de aprobación humana, contexto persistido como archivos en el repositorio y unidades de trabajo (una por módulo). Al ser un proyecto joven que cambia rápido, fijaremos la versión que instalemos y la registraremos en `AI-Guidelines.md`.

### 2.1. Mapeo del Flujo del Capstone

Recorrimos las cuatro fases del proyecto y marcamos dónde la IA aporta valor, dónde exige más cuidado y dónde no debe actuar sola. En planificación la usaremos para convertir objetivos en historias de usuario y proponer la división en unidades de trabajo (OCR, Búsqueda, capa anticorrupción, IAM, CI/CD), pero las decisiones de arquitectura y de identidad serán del equipo y quedarán en un ADR. En codificación la usaremos para código repetitivo, refactorización y depuración, con revisión reforzada en la capa anticorrupción y la mensajería; la autenticación y la autorización no las escribe la IA sola. En pruebas esperamos el mayor beneficio, con borradores de pruebas unitarias y de contrato y sugerencias de casos borde, siempre con datos sintéticos. En documentación la usaremos para borradores de README y de API, contrastados con lo realmente implementado.

| Fase | Punto de uso de IA | Herramienta | Riesgos | Validación humana | Criterio de éxito (métrica) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Planificación | Redactar requisitos e historias de usuario; proponer unidades de trabajo (OCR, Búsqueda, ACL, IAM, CI/CD); analizar acoplamientos del monolito; borradores de alternativas de diseño | AI-DLC (perfil Classic) con el asistente de IA elegido por el equipo | Requisitos inventados o mal interpretados; fronteras de módulos incorrectas; decisiones de arquitectura delegadas sin criterio | Sesión de equipo para validar historias y unidades; aprobación en cada etapa; decisiones de arquitectura e IAM en un ADR aprobado por 2 integrantes | 100% de las historias con criterios de aceptación aprobados por el equipo antes de implementarlas |
| Codificación | Código repetitivo (DTOs, controladores, repositorios); explicación y refactor de código legado; borradores de ACL, consumidores/productores de eventos y Dockerfiles; depuración | AI-DLC (Classic/Express según la tarea) con el asistente de IA elegido por el equipo | Código inseguro o que no se entiende; dependencias inexistentes o con licencia incompatible; filtración de secretos en prompts | Code review en cada PR (2 revisores en nivel reforzado; revisión de seguridad en nivel crítico); el autor debe poder explicar cada línea | 100% de los PR con declaración de uso de IA y revisión aprobada; 0 secretos detectados en el repositorio |
| Pruebas | Borradores de pruebas unitarias, de integración y de contrato; propuesta de casos borde; datos de prueba sintéticos | Asistente de IA elegido por el equipo, dentro del flujo de AI-DLC (etapa Build and Test) | Pruebas que pasan sin verificar nada; cobertura aparente; uso de documentos reales con datos personales | Verificar que cada prueba falla cuando debe; ejecución en CI; el equipo decide qué casos implementar | Cobertura mínima `[umbral acordado, p. ej. 70%]` en los servicios extraídos; pruebas de integración en verde en CI |
| Documentación | Borradores de README, documentación de API y eventos, descripciones de arquitectura y retrospectivas | Asistente de IA elegido por el equipo | Documentación que no coincide con el sistema real; atribución o contenido incorrecto | Probar los pasos del README tal como están escritos; contrastar con contratos vigentes; conclusiones y decisiones redactadas por el equipo | Un integrante ajeno al autor reproduce la instalación y ejecución solo con la documentación |

> Las métricas son una propuesta inicial del equipo y se ajustarán tras la primera fase.

### 2.2. Directrices de Uso Responsable

- **Uso ético y seguro:** No compartiremos con herramientas de IA contraseñas, tokens, claves, archivos `.env` reales ni documentos reales de personas; para probar OCR y Búsqueda usaremos únicamente documentos sintéticos, ya que un sistema de documentos puede contener información personal. Anonimizaremos logs y fragmentos antes de pegarlos y mantendremos los secretos fuera del repositorio. Trataremos el código generado como si fuera de un tercero no confiable: revisaremos entradas, errores, permisos y dependencias, y no incorporaremos librerías sugeridas sin comprobar que existen, que están mantenidas y que su licencia es compatible con la de Paperless-ngx. Verificaremos siempre las respuestas contra la documentación oficial, porque los modelos pueden inventar APIs o referencias. Cuando se use IA en un entregable, lo declararemos (herramienta, perfil de AI-DLC y qué se verificó), y cada integrante deberá poder explicar y defender cualquier parte del proyecto, incluida la generada con ayuda de IA. Daremos a la IA solo el contexto necesario, apoyándonos en archivos del repositorio en lugar de volcar todo el código.
- **Validación y revisión humana:** Nada generado por IA entra al repositorio sin que una persona lo lea, lo entienda y lo apruebe. Se aplica con tres mecanismos. Primero, **puertas de aprobación**: cada etapa de AI-DLC termina con una aprobación humana, y quien aprueba deja constancia de qué revisó. Segundo, **listas de verificación**: antes de abrir un Pull Request el autor comprueba que entiende el código, que lo ejecutó, que no hay secretos y que verificó las dependencias; el revisor comprueba que el cambio hace lo que dice, que las pruebas son significativas y que la seguridad está cubierta. Tercero, **niveles de revisión según el riesgo**: estándar (un revisor y CI en verde) para código repetitivo, pruebas y documentación; reforzado (dos revisores y pruebas de integración) para la capa anticorrupción, la mensajería y la infraestructura; y crítico (responsable de seguridad más dos revisores) para autenticación, autorización y secretos. Un **AI Steward** que rotará cada semana vigilará el cumplimiento y llevará un registro de reflexión crítica (qué acertó la IA, qué falló y qué aprendimos), insumo de la retrospectiva final.

### 2.3. Registro en el Repositorio (`AI-Guidelines.md`)

Creamos [AI-Guidelines.md](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/AI-Guidelines.md) en la raíz del repositorio del grupo analysis artifacts como el acuerdo vivo del equipo sobre el uso de IA. Se revisa al final de cada sprint y sus cambios se hacen por Pull Request con al menos dos aprobaciones. Los artefactos que genere AI-DLC (planes, requisitos, diseños, estado y auditoría) se versionan en Git junto al código para que las decisiones queden rastreables.

- **Herramientas seleccionadas:** AI-DLC Workflows (versión fijada por el equipo, `[x.y.z]`) como marco de trabajo; un asistente de IA compatible en CLI o IDE (`[Claude Code / Kiro / Cursor / Copilot]`) para ejecutarlo; y un chat de IA para consultas de diseño con fragmentos propios y sin secretos.
- **Casos de uso y ejemplos:** El documento detalla casos por fase y su nivel de supervisión, con ejemplos concretos: arrancar la Fase 01 con una instrucción de AI-DLC para extraer OCR con capa anticorrupción; pedir casos de prueba a partir de un contrato OpenAPI del servicio de Búsqueda; y generar un consumidor de eventos idempotente con reintentos, revisado con pruebas de integración y dos revisores. También incluye una plantilla de Pull Request para declarar el uso de IA y el registro de reflexión crítica.
- **Restricciones:** Sin secretos, credenciales ni datos personales en prompts; sin código de autenticación, autorización o manejo de secretos fusionado sin revisión del responsable de seguridad; sin dependencias nuevas sin verificar existencia, mantenimiento y licencia; sin Pull Requests con código de IA que el autor no pueda explicar; sin herramientas no registradas en el documento; sin aprobar etapas de AI-DLC en automático; y sin ejecutar AI-DLC en carpetas o repositorios no revisados.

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

- **Base de datos utilizada:** MongoDB local (contenedor Docker `mongo:7`, base `webinar`).
- **Código fuente:** [pocs/lab02/cristian/actividad3](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/tree/main/pocs/lab02/cristian/actividad3)
- **Cómo ejecutar y configuración de `.env`:** copiar `.env.example` a `.env`, definir `INITIAL_ADMIN_API_KEY`, iniciar MongoDB y ejecutar `npm install` seguido de `npm run dev`. La configuración y los ejemplos `curl` están en el [README de la API](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/pocs/lab02/cristian/actividad3/README.md).
- **Evidencia de funcionamiento:**
  - Estado de la API: ![GET /webinar/health](../images/lab02/webinar-health-Cristian.png)
  - Creación autenticada de una sesión: ![POST /webinar/sessions](../images/lab02/webinar-create-session-Cristian.png)
  - Consulta autenticada mediante `accessToken`: ![GET /webinar/sessions?accessToken=access-demo](../images/lab02/webinar-access-session-Cristian.png)
- **Prueba básica ejecutada:** `GET /webinar/sessions` sin el encabezado `api-key` responde `401`; se ejecutó con `npm test` usando Vitest y Supertest.
- **Dificultades y ajustes:** se separó `app.ts` de `server.ts` y se inyectó un repositorio en memoria para que la prueba de autorización sea determinista y no dependa de Docker. En producción se usa MongoDB mediante `DB_URL`.
