# Software Development 6: Laboratory 2 - Alex Mamani

**Estudiante:** alex Mamani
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

Creamos `AI-Guidelines.md` en la raíz del repositorio del grupo analysis artifacts como el acuerdo vivo del equipo sobre el uso de IA. Se revisa al final de cada sprint y sus cambios se hacen por Pull Request con al menos dos aprobaciones. Los artefactos que genere AI-DLC (planes, requisitos, diseños, estado y auditoría) se versionan en Git junto al código para que las decisiones queden rastreables.

Link: <https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/AI-Guidelines.md>

- **Enlace al documento:** `[Enlace a AI-Guidelines.md en el repositorio del grupo]`
- **Herramientas seleccionadas:** AI-DLC Workflows (versión fijada por el equipo, `[x.y.z]`) como marco de trabajo; un asistente de IA compatible en CLI o IDE (`[Claude Code / Kiro / Cursor / Copilot]`) para ejecutarlo; y un chat de IA para consultas de diseño con fragmentos propios y sin secretos.
- **Casos de uso y ejemplos:** El documento detalla casos por fase y su nivel de supervisión, con ejemplos concretos: arrancar la Fase 01 con una instrucción de AI-DLC para extraer OCR con capa anticorrupción; pedir casos de prueba a partir de un contrato OpenAPI del servicio de Búsqueda; y generar un consumidor de eventos idempotente con reintentos, revisado con pruebas de integración y dos revisores. También incluye una plantilla de Pull Request para declarar el uso de IA y el registro de reflexión crítica.
- **Restricciones:** Sin secretos, credenciales ni datos personales en prompts; sin código de autenticación, autorización o manejo de secretos fusionado sin revisión del responsable de seguridad; sin dependencias nuevas sin verificar existencia, mantenimiento y licencia; sin Pull Requests con código de IA que el autor no pueda explicar; sin herramientas no registradas en el documento; sin aprobar etapas de AI-DLC en automático; y sin ejecutar AI-DLC en carpetas o repositorios no revisados.

## Anexo de la Actividad 2: contenido de AI-Guidelines.md

### AI-Guidelines.md

> Directrices de uso de IA en el Capstone de SD6 (Jala University), basadas en la metodología **AI-DLC** (AI-Driven Development Life Cycle) de AWS.
> **Grupo:** _DreamTeam_
> **Versión:** 1.0 · **Última revisión:** _11 de Octubre_

Este documento define **dónde, cómo y con qué límites** usamos IA en el proyecto de modernización de **Paperless-ngx** (extracción de los módulos de **OCR** y **Búsqueda** como microservicios). Adopta AI-DLC como marco de trabajo, de forma adaptada al tamaño de nuestro equipo (4 a 5 personas) y a las 10 semanas del curso.

---

#### 1. Principios

1. **La IA propone, el equipo decide.** Siguiendo AI-DLC, la IA crea un plan, hace preguntas para entender el contexto e implementa **solo después de la validación humana**. Las decisiones críticas son siempre humanas.
2. **Responsabilidad humana.** Todo lo que entra al repositorio es responsabilidad de quien lo integra, sin importar quién lo generó.
3. **Aceleración, no reemplazo.** La IA amplifica la ingeniería; no elimina la necesidad de un diseño robusto. Nuestro rol es orquestar la arquitectura, validar la seguridad y curar el contexto.
4. **Contexto persistente y mínimo.** Planes, requisitos y decisiones viven como archivos en el repositorio (no en la memoria de un chat) y se entrega a la IA solo el contexto necesario.
5. **Transparencia y trazabilidad.** Declaramos cuándo y cómo se usó IA, y guardamos el rastro de las decisiones.
6. **Seguridad por defecto.** Nunca se comparten secretos, credenciales ni datos sensibles con herramientas de IA.

---

#### 2. Marco de referencia: AI-DLC

##### 2.1 Qué es y de dónde viene

AI-DLC es una metodología presentada por AWS en 2025 (Raja SP, AWS DevOps & Developer Productivity Blog). Posiciona a la IA como colaboradora central del ciclo de desarrollo, con **ejecución impulsada por IA y supervisión humana**, y **colaboración dinámica del equipo**. Hoy existe una implementación de código abierto (licencia MIT-0) en `github.com/awslabs/aidlc-workflows`, que funciona sobre varias herramientas (Claude Code, Kiro CLI/IDE, Codex CLI, Cursor, opencode y GitHub Copilot) y es independiente del proveedor de modelos.

##### 2.2 Conceptos que usaremos

| Concepto AI-DLC | Qué significa | Cómo lo aplicamos |
|---|---|---|
| Ciclo plan → preguntas → validación → implementación | La IA no avanza sin aprobación humana | Cada etapa termina con una **puerta de aprobación** registrada |
| **Mob Elaboration** | El equipo valida las preguntas y propuestas de la IA durante Inception | Sesiones cortas del grupo para validar requisitos e historias de usuario |
| **Mob Construction** | El equipo aclara decisiones técnicas y de arquitectura en tiempo real | Revisión conjunta de diseño y de cambios críticos |
| **Bolt** | Ciclo corto de trabajo, de horas o días (reemplaza al sprint) | Lo usamos **dentro** de nuestros sprints semanales |
| **Unit of Work** | Unidad de entrega (reemplaza a la épica) | Una por módulo: _OCR_ y _Búsqueda_, y otras para ACL, IAM y CI/CD |
| Contexto en el repositorio | Planes, requisitos y diseños se guardan como archivos | Carpeta de artefactos de AI-DLC versionada en Git |
| Perfiles de flujo (workflow profiles) | Rutas más cortas o más largas según el tipo de trabajo | Elegimos un perfil por tarea (ver sección 5) |
| Auditoría y estado | Registro de decisiones y progreso | Se versiona junto al código |

##### 2.3 Cómo se conecta con el SDLC y el capstone

| SDLC (SD5/SD6) | AI-DLC | En nuestro capstone |
|---|---|---|
| Requisitos y análisis | Inception (requisitos, historias, unidades) | Backlog del monolito Paperless-ngx; frontera de los módulos OCR y Búsqueda |
| Diseño | Inception/Construction (diseño de aplicación, unidades) | Diseño de microservicios, ACL, contratos de API y eventos (RabbitMQ/Kafka) |
| Implementación y pruebas | Construction (generación de código, build y test) | Microservicios containerizados, pruebas unitarias y de integración |
| Despliegue y mantenimiento | Operation | CI/CD, observabilidad, despliegue en contenedores |

##### 2.4 Qué adoptamos y qué no

- **Adoptamos:** puertas de aprobación humana, contexto persistido en el repo, unidades de trabajo, selección de perfil por tarea, trazabilidad.
- **No adoptamos:** el flujo completo de 33 etapas para todo el proyecto. Es demasiada ceremonia para 10 semanas; usamos perfiles livianos y evaluamos su efecto en la retrospectiva.
- **Cautela:** AI-DLC es un proyecto joven que cambia rápido y su propia documentación advierte que la IA generativa puede equivocarse. **Fijamos la versión** que instalemos y la registramos en este documento.

---

#### 3. Herramientas seleccionadas

| Herramienta | Uso principal | Datos permitidos | Responsable |
|---|---|---|---|
| AI-DLC Workflows (versión: _[x.y.z]_) | Estructurar el trabajo en fases, aprobaciones y artefactos | Repositorio del grupo | DreamTeam |
| **opencode** | Agente CLI donde se ejecuta AI-DLC (`/aidlc`); es una de las herramientas con soporte nativo del repositorio oficial | Solo el repositorio del grupo | DreamTeam |
| **Gemini CLI** | Asistente CLI complementario: análisis del monolito, generación de código, pruebas y documentación | Solo el repositorio del grupo | DreamTeam |
| **Kilo Code** | Asistente integrado al IDE: edición, refactor, depuración y revisión asistida | Solo el repositorio del grupo | DreamTeam |

**Regla:** toda herramienta nueva se propone al grupo y se registra aquí **antes** de usarla con código del proyecto.

**Compatibilidad con AI-DLC.** El repositorio oficial de AI-DLC (AWS Labs) lista soporte nativo para Claude Code, Kiro, Codex CLI, Cursor, GitHub Copilot y **opencode**. **Gemini CLI y Kilo Code no aparecen en esa lista oficial**, aunque existen herramientas de terceros (como `aidlc-kit`) que declaran soporte para ellos. Por eso acordamos:

- Los flujos formales de AI-DLC (`/aidlc ...`, etapas, aprobaciones y artefactos) se ejecutan con **opencode**.
- Los artefactos de AI-DLC son archivos Markdown en el repositorio, así que **Gemini CLI y Kilo Code pueden leerlos** como contexto, sin ejecutar el motor de AI-DLC. Cualquier uso con reglas adaptadas a mano se registra como experimento en el registro de reflexión.
- Las herramientas con distinto proveedor de modelo pueden tener políticas de datos diferentes: **antes de usar cada una, revisamos sus términos de privacidad** (algunos planes gratuitos pueden usar los datos para mejorar el producto). Aplican igualmente las reglas de la sección 6.1.

---

#### 4. Mapeo del flujo del Capstone: dónde se usa la IA

Leyenda: 🟢 uso recomendado · 🟡 uso con supervisión reforzada · 🔴 no usar IA como autora

##### 4.1 Planificación

| Actividad | IA | Etapa AI-DLC relacionada | Validación humana |
|---|---|---|---|
| Convertir objetivos en requisitos e historias de usuario | 🟢 | Requirements Analysis, User Stories | Mob Elaboration: el equipo valida y prioriza |
| Descomponer el trabajo en unidades (OCR, Búsqueda, ACL, IAM, CI/CD) | 🟡 | Units Generation | El equipo aprueba fronteras y dependencias |
| Planificar entregas y riesgos | 🟡 | Delivery Planning | El equipo decide prioridades y estimaciones |
| Analizar el monolito Paperless-ngx y sus acoplamientos | 🟡 | Análisis del código existente (brownfield) | Contraste con el código real y la documentación oficial |
| Diseño de arquitectura, ACL y contratos (API/eventos) | 🟡 | Application Design | Mob Construction + ADR firmado por 2 integrantes |
| Modelo de identidad y permisos (IAM, AuthN/AuthZ) | 🔴/🟡 | Decisión de diseño | Decide el responsable de seguridad; la IA solo explica o revisa |

##### 4.2 Codificación

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| Código repetitivo (DTOs, controladores, repositorios) | 🟢 | Code Generation | Code review + pruebas |
| Capa anticorrupción (ACL) y adaptadores | 🟡 | Code Generation | Pruebas de contrato + 2 revisores |
| Productores/consumidores de eventos | 🟡 | Code Generation | Pruebas de integración (duplicados, orden, reintentos) |
| Dockerfiles y configuración de despliegue | 🟡 | Infraestructura | Revisión de secretos, puertos y permisos |
| Autenticación, autorización, tokens | 🔴 | — | Revisión de seguridad obligatoria; IA no la escribe sola |
| Explicar y refactorizar código legado | 🟢 | Análisis del código existente | Tests de regresión antes y después |
| Depuración | 🟢 | Build and Test | Entender la causa antes de aplicar el arreglo |

##### 4.3 Pruebas

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| Pruebas unitarias a partir del comportamiento esperado | 🟢 | Build and Test | Verificar que fallan cuando deben fallar |
| Pruebas de integración y de contrato | 🟡 | Build and Test | Ejecución en CI y revisión de cobertura real |
| Datos de prueba | 🟢 | — | Solo **documentos sintéticos**; nunca documentos reales |
| Casos borde y regresiones | 🟢 | Build and Test | El equipo decide cuáles implementar |

##### 4.4 Documentación

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| README e instrucciones de ejecución | 🟢 | — | Probar los pasos tal como están escritos |
| Diagramas y descripción de arquitectura | 🟡 | Application Design | Debe coincidir con lo implementado |
| ADRs (decisiones de arquitectura) | 🟡 | Aprobaciones | La decisión y sus razones son humanas |
| Documentación de API y eventos | 🟢 | — | Contrastar con el contrato vigente |
| Retrospectivas y reflexión crítica sobre la IA | 🟡 | Aprendizajes del flujo | El análisis y las conclusiones son del equipo |

---

#### 5. Perfiles de AI-DLC por tipo de tarea (propuesta)

AI-DLC ofrece perfiles de flujo con distinta cantidad de etapas. Proponemos usar los más livianos y ajustar según los resultados.

| Tarea del capstone | Perfil sugerido | Por qué |
|---|---|---|
| Fase 01: análisis del monolito y extracción de OCR | **Classic** (18 de 33 etapas) o **Feature** si hace falta más análisis | Es trabajo de diseño y construcción sobre un sistema existente |
| Fase 02: extracción de Búsqueda e integración completa | **Classic** o **Express** (10 de 33) | Ya conocemos el patrón por la Fase 01 |
| Corrección de un defecto conocido | **Bugfix** (9 de 33) | Arreglo focalizado con prueba de regresión |
| Refactor sin cambiar comportamiento | **Refactor** (10 de 33) | Entender el código y probar que no hay regresión |
| Docker, CI/CD, despliegue | **Infrastructure** (13 de 33) | Enfocado en entorno, despliegue y observabilidad |
| Vulnerabilidad o problema de IAM puntual | **Security patch** (10 de 33) | Respuesta acotada con verificación |

> Los números de etapas provienen de la documentación oficial de AI-DLC (versión 2.x) y pueden cambiar. Verificar en el repositorio antes de decidir.

**Cuándo NO usar Express:** trabajo ambiguo, entre varios módulos, regulado o de arquitectura pesada; su velocidad viene de quitar justamente esos puntos de decisión.

---

#### 6. Directrices de uso ético y seguro

##### 6.1 Datos y privacidad

- **Nunca** compartir con una IA: contraseñas, API keys, tokens, claves privadas, `.env` reales, cadenas de conexión.
- Paperless-ngx maneja documentos que pueden contener información personal: usar **solo documentos sintéticos** para probar OCR y Búsqueda.
- Anonimizar logs, dominios y correos antes de compartirlos.
- Mantener secretos fuera del repositorio (`.gitignore`) y usar escaneo de secretos.

##### 6.2 Seguridad del código generado

- Tratar el código de la IA como **código de un tercero no confiable**: revisar entradas, errores, permisos y dependencias.
- No agregar dependencias sugeridas sin verificar que existen, están mantenidas y su licencia es compatible.
- Revisión especial para: JWT/OAuth2, RBAC/ABAC, endpoints expuestos, logs con datos sensibles.
- En AI-DLC, algunos entornos ejecutan hooks y comandos en la máquina: **solo confiar en carpetas propias o revisadas**.

##### 6.3 Integridad académica y propiedad intelectual

- Cada integrante debe poder **explicar y defender** cualquier parte del proyecto, incluida la generada con IA.
- Respetar la licencia de Paperless-ngx y de las dependencias.
- Cumplir las reglas del curso sobre uso de IA; ante dudas, consultar al tutor.

##### 6.4 Exactitud y alucinaciones

- La IA puede inventar APIs, parámetros o referencias. **Verificar contra documentación oficial.**
- No usar una respuesta de IA como única fuente para decisiones de arquitectura o seguridad.

##### 6.5 Higiene de contexto (Context Engineering)

- Dar el conjunto de información **más pequeño con mayor señal**; no volcar todo el repositorio.
- Preferir recuperación **just-in-time**: referenciar archivos y cargar solo lo necesario.
- En tareas largas: compactar el historial, mantener notas/artefactos en archivos y delegar exploraciones a sesiones o sub-agentes separados.
- Escribir instrucciones estructuradas (rol, tarea, restricciones, formato de salida) y usar ejemplos cuando ayuden.

---

#### 7. Validación y revisión humana obligatoria

##### 7.1 Puertas de aprobación

Cada etapa de AI-DLC termina con una aprobación humana. **Nadie aprueba algo que no leyó.** Quien aprueba deja constancia (en el artefacto o en el PR) de qué revisó.

##### 7.2 Checklist del autor (antes de abrir el PR)

- [ ] Entiendo cada línea y puedo explicarla.
- [ ] Ejecuté el código y las pruebas localmente.
- [ ] No hay secretos, datos personales ni rutas internas en el código, logs ni prompts.
- [ ] Verifiqué dependencias y APIs contra documentación oficial.
- [ ] El cambio respeta la arquitectura y los contratos acordados.
- [ ] Declaré el uso de IA y el perfil de AI-DLC usado (sección 8).

##### 7.3 Checklist del revisor

- [ ] El cambio hace lo que dice y nada más.
- [ ] Hay pruebas significativas (no solo para subir cobertura).
- [ ] Revisé seguridad: entradas, autenticación/autorización, errores, logs.
- [ ] La documentación coincide con el comportamiento real.
- [ ] Si toca seguridad o contratos entre servicios, hay **segunda aprobación**.

##### 7.4 Niveles de revisión

| Nivel | Aplica a | Requisito |
|---|---|---|
| Estándar | Código repetitivo, pruebas, documentación | 1 revisor + CI en verde |
| Reforzado | ACL, mensajería/eventos, acceso a datos, infraestructura | 2 revisores + pruebas de integración |
| Crítico | Autenticación, autorización, secretos | Responsable de seguridad + 2 revisores |

---

#### 8. Trazabilidad y registro en el repositorio

- Los artefactos que genere AI-DLC (planes, requisitos, diseños, estado y auditoría) se **versionan en Git** junto al código. No se editan a mano sin dejar constancia.
- Cada PR indica: **¿se usó IA?**, herramienta, perfil de AI-DLC, qué se verificó manualmente y riesgos pendientes.
- Decisiones de arquitectura: ADR indicando si la IA aportó alternativas y **quién decidió**.
- Opcional en commits: `AI-Assisted: <herramienta>`.

**Plantilla de PR:**

```markdown
## Uso de IA
- ¿Se usó IA? Sí / No
- Herramienta(s) y versión:
- Perfil de AI-DLC (si aplica):
- Para qué:
- Qué verifiqué manualmente:
- Riesgos o dudas pendientes:
```

#### 9. Casos de uso y ejemplos

##### Ejemplo 1: arrancar la Fase 01 con AI-DLC (OCR)

**Instrucción al agente:** `/aidlc classic Extraer el subsistema de OCR de Paperless-ngx como microservicio containerizado, con una capa anticorrupción hacia el monolito.`

**Esperado:** la IA formula preguntas, propone requisitos y unidades; el equipo valida en una sesión corta (Mob Elaboration) y aprueba cada etapa.

##### Ejemplo 2: pruebas de contrato (🟢, revisión estándar)

**Instrucción:** "Dado este contrato OpenAPI del servicio de Búsqueda, propón casos de prueba para 200, 400 y 404 con casos borde. Devuelve solo la lista."

**Revisión:** el equipo elige y implementa los casos, y confirma que fallan si se rompe el contrato.

##### Ejemplo 3: consumidor de eventos (🟡, revisión reforzada)

**Instrucción:** "Con este esquema del evento `document.uploaded`, escribe un consumidor idempotente con reintentos y backoff, sin lógica de negocio."

**Revisión:** prueba de integración con duplicados y orden alterado; 2 revisores.

##### Ejemplo 4: lo que NO hacemos

- Pegar un `.env` o un token "para ver por qué falla".
- Pedir "implementa todo el login" y fusionarlo sin revisión de seguridad.
- Subir documentos reales de personas para probar OCR.
- Aprobar una etapa de AI-DLC sin leer el artefacto.

---

#### 10. Restricciones (resumen)

1. Sin secretos, credenciales ni datos personales en prompts.
2. Sin código de seguridad crítica fusionado sin revisión del responsable.
3. Sin dependencias nuevas sin verificar existencia, mantenimiento y licencia.
4. Sin PR con código de IA que el autor no pueda explicar.
5. Sin herramientas no registradas en este documento.
6. Sin aprobar etapas de AI-DLC "en automático".
7. Sin ejecutar AI-DLC en carpetas o repositorios no revisados.
8. Sin cambiar la versión de AI-DLC a mitad de un flujo activo sin avisar al grupo.

---

#### 11. Roles (rotativos)

| Rol | Responsabilidad |
|---|---|
| **AI Steward** (rota cada semana) | Verifica que se cumplan estas directrices, mantiene este documento y el registro de reflexión |
| **Responsable de seguridad** | Valida decisiones de IAM y revisa cambios de nivel crítico |
| **Aprobador de etapa** | Persona que lee y aprueba cada puerta de AI-DLC (distinta de quien generó el artefacto, cuando sea posible) |

---

#### 12. Incidentes y mejora continua

- Si se comparte un secreto o dato sensible con una IA: **avisar al grupo de inmediato**, rotar la credencial y registrar el incidente.
- Revisar este documento al final de cada sprint: qué funcionó, qué errores de la IA se detectaron, qué reglas ajustar.
- Los cambios a este archivo se hacen por PR con al menos dos aprobaciones.

---

#### 13. Referencias

- AWS DevOps & Developer Productivity Blog: *AI-Driven Development Life Cycle: Reimagining Software Engineering* (31 de julio de 2025). https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/
- Repositorio oficial AI-DLC Workflows (AWS Labs, licencia MIT-0). https://github.com/awslabs/aidlc-workflows
- Guía de perfiles de flujo. https://github.com/awslabs/aidlc-workflows/blob/main/docs/guide/workflow-profiles.md
- Material del curso SD6, Semana 1 (Jala University).

---

#### 14. Registro de cambios

| Fecha | Versión | Cambio | Autor |
|---|---|---|---|
| _11 de  octubre_ | 1.0 | Versión inicial basada en AI-DLC | _Catriel Pereira_ |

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