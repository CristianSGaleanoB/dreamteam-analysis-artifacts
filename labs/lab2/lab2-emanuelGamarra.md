# Software Development 6: Laboratory 2 - Emanuel Gamarra

**Estudiante:** Emanuel Gamarra  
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

- **Tarea elegida:** API REST `GET /hello` desarrollada con Node.js, Express y JavaScript (CommonJS). El endpoint recibe el parámetro `name` y devuelve un saludo personalizado (HTTP 200), o un error de validación (HTTP 400) si el nombre es inválido.
- **Prompts usados (cortos):**
  - **Kilo Code:** extensión de VS Code con el modelo `Kilo Auto Free`.
  - **Antigravity CLI:** versión 1.3.2 con `Gemini 3.8 Flash (High)`, utilizada como sustituto de Gemini CLI debido a un error de autenticación con Google.

  Ambas herramientas recibieron el mismo prompt, solicitando la API, dos pruebas automatizadas con Jest y Supertest y un README breve con instrucciones de ejecución. Las implementaciones se realizaron en directorios independientes.

  **Prompts utilizados:** Se empleó un único prompt en inglés, especificando el endpoint, las validaciones, las respuestas esperadas y los archivos requeridos. El texto completo se encuentra en el [INFORME.md](../../pocs/lab02/emanuel/actividad1/INFORME.md)

- **Evidencia (capturas de prompts y respuestas):**
  - **Kilo Code:**
    - Prompt:

      ![alt text](../images/lab02/prompt-for-kilocode-Emanuel.png)

    - Response:

      ![alt text](../images/lab02/response-from-kilocode-Emanuel.png)

  - **Gemini CLI:**
    - Prompt:

      ![alt text](../images/lab02/prompt-for-antigravity-Emanuel.png)

    - Response:

      ![alt text](../images/lab02/response-from-antigravity-Emanuel.png)

- **Ajustes necesarios para que funcione:**

  En ambas implementaciones se presentó un conflicto con el puerto 3000, ocupado por otro proceso. Se utilizó el puerto 3001 para verificar el funcionamiento de las APIs.

  Durante el uso de Antigravity CLI, la herramienta intentó consultar archivos de la implementación de Kilo Code. Se rechazó el acceso para mantener la independencia del experimento.

  ![alt text](../images/lab02/observation-on-antigravity-Emanuel.png)

- **Código y pruebas:**
  - [Kilo Code](../../pocs/lab02/emanuel/actividad1/kilo-code/)
  - [Antigravity CLI](../../pocs/lab02/emanuel/actividad1/gemini-cli/)

### 1.2. Comparación manual y aprendizajes

- **Implementación manual (sin IA):**

  Se desarrolló la misma API utilizando Express, sin asistencia de IA. Se separó la aplicación (`app.js`) del inicio del servidor (`server.js`), se configuraron manualmente las dependencias y se implementaron las pruebas con Jest y Supertest.

  La implementación superó las dos pruebas automatizadas. Durante el desarrollo fue necesario corregir un detalle en el formato del mensaje devuelto por el endpoint.

  ![alt text](../images/lab02/tests-manual-code-Emanuel.png)

- **Tabla comparativa:**

| Ítem                | Kilo Code                 | Antigravity CLI                        | Manual                                  |
| :------------------ | :------------------------ | :------------------------------------- | :-------------------------------------- |
| Tiempo              | 3 min 12 s                | 5 min 57 s                             | 13 min 51 s                             |
| Claridad            | Código compacto y simple  | Separación entre aplicación y servidor | Código sencillo, con estructura modular |
| Errores encontrados | Conflicto del puerto 3000 | Conflicto del puerto 3000              | Corrección menor en el mensaje          |
| Rendimiento         | 2/2 tests aprobados       | 2/2 tests aprobados                    | 2/2 tests aprobados                     |

- **Conclusiones accionables:**

  Kilo Code obtuvo el menor tiempo de implementación, mientras que Antigravity CLI también generó una solución funcional y modular. Ambas herramientas demostraron utilidad para tareas de generación de código, pruebas y documentación.

**Entregables:**

- **3 aprendizajes personales:**
  1. **Productividad:** las herramientas de IA permiten acelerar considerablemente tareas pequeñas cuando los requisitos están claramente definidos.
  2. **Supervisión humana:** es necesario revisar el código, los problemas de ejecución y los permisos de acceso solicitados por los agentes.
  3. **Comprensión técnica:** la implementación manual requiere más tiempo, pero permite comprender directamente la configuración, las validaciones y las pruebas del proyecto.
- **Enlaces a los entregables:**
  - [Informe completo de comparación](../../pocs/lab02/emanuel/actividad1/INFORME.md)
  - [Código y pruebas de las tres implementaciones](../../pocs/lab02/emanuel/actividad1/)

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

| Fase          | Punto de uso de IA                                                                                                                                                                   | Herramienta                                                                              | Riesgos                                                                                                                        | Validación humana                                                                                                                                   | Criterio de éxito (métrica)                                                                                        |
| :------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| Planificación | Redactar requisitos e historias de usuario; proponer unidades de trabajo (OCR, Búsqueda, ACL, IAM, CI/CD); analizar acoplamientos del monolito; borradores de alternativas de diseño | AI-DLC (perfil Classic) con el asistente de IA elegido por el equipo                     | Requisitos inventados o mal interpretados; fronteras de módulos incorrectas; decisiones de arquitectura delegadas sin criterio | Sesión de equipo para validar historias y unidades; aprobación en cada etapa; decisiones de arquitectura e IAM en un ADR aprobado por 2 integrantes | 100% de las historias con criterios de aceptación aprobados por el equipo antes de implementarlas                  |
| Codificación  | Código repetitivo (DTOs, controladores, repositorios); explicación y refactor de código legado; borradores de ACL, consumidores/productores de eventos y Dockerfiles; depuración     | AI-DLC (Classic/Express según la tarea) con el asistente de IA elegido por el equipo     | Código inseguro o que no se entiende; dependencias inexistentes o con licencia incompatible; filtración de secretos en prompts | Code review en cada PR (2 revisores en nivel reforzado; revisión de seguridad en nivel crítico); el autor debe poder explicar cada línea            | 100% de los PR con declaración de uso de IA y revisión aprobada; 0 secretos detectados en el repositorio           |
| Pruebas       | Borradores de pruebas unitarias, de integración y de contrato; propuesta de casos borde; datos de prueba sintéticos                                                                  | Asistente de IA elegido por el equipo, dentro del flujo de AI-DLC (etapa Build and Test) | Pruebas que pasan sin verificar nada; cobertura aparente; uso de documentos reales con datos personales                        | Verificar que cada prueba falla cuando debe; ejecución en CI; el equipo decide qué casos implementar                                                | Cobertura mínima `[umbral acordado, p. ej. 70%]` en los servicios extraídos; pruebas de integración en verde en CI |
| Documentación | Borradores de README, documentación de API y eventos, descripciones de arquitectura y retrospectivas                                                                                 | Asistente de IA elegido por el equipo                                                    | Documentación que no coincide con el sistema real; atribución o contenido incorrecto                                           | Probar los pasos del README tal como están escritos; contrastar con contratos vigentes; conclusiones y decisiones redactadas por el equipo          | Un integrante ajeno al autor reproduce la instalación y ejecución solo con la documentación                        |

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

## Actividad 3: Webinar API con Node.js, Express y TypeScript

Esta actividad es **individual**.

**Qué se pide:** una API mínima para recuperar y gestionar sesiones de webinar con API Key.

- **Stack:** Node.js, Express y TypeScript. Calidad con `eslint` y `prettier`. Base de datos: Cosmos DB o MongoDB local.
- **Configuración (`.env`):** `PORT=3005` y `DB_URL=<cadena-conexion>`.
- **Autenticación:** encabezado obligatorio `api-key`, con dos alcances: `standard` (básico) y `admin` (gestión).
- **Endpoints** (base `/webinar`):

  | Método y ruta                        | Descripción                          | Alcance              |
  | :----------------------------------- | :----------------------------------- | :------------------- |
  | `GET /health`                        | Estado de la API                     | Libre                |
  | `GET /sessions?accessToken=<string>` | Devuelve `SessionData`               | `standard` o `admin` |
  | `POST /sessions`                     | Crea una sesión                      | `admin`              |
  | `GET /sessions`                      | Lista todas las sesiones             | `admin`              |
  | `DELETE /sessions/:sessionId`        | Elimina una sesión                   | `admin`              |
  | `POST /apikeys`                      | Crea una API Key `{ apiKey, scope }` | `admin`              |

- **`SessionData`:** campos obligatorios `sessionId`, `accessCode`, `description` y `url`. Campos opcionales: `video.hmsToken`, `scene.glb`, `scene.videoPanels[]`, `netcode.url`, `netcode.room` y `netcode.accessToken`.
- **Entregar:** código funcionando con conexión a la base de datos, un README breve (configuración de `.env`, cómo ejecutar y ejemplos de petición con `api-key`) y 1 prueba básica (unitaria o de integración) para un endpoint.

### 3.1. Implementación y evidencia

Se desarrolló individualmente la API REST para la gestión de sesiones de webinar utilizando **Node.js, Express y TypeScript**, con persistencia en **MongoDB local mediante Docker Compose**. La solución implementa los seis endpoints solicitados, autenticación mediante API Keys y autorización basada en dos alcances: `standard` y `admin`.

El código fuente se encuentra disponible en [pocs/lab02/emanuel/actividad3](../../pocs/lab02/emanuel/actividad3/).

- **Base de datos utilizada:**

  Se utilizó **MongoDB 8**, ejecutado mediante Docker Compose y conectado a la aplicación utilizando Mongoose. Se configuró un volumen para persistir los datos y se utilizó el puerto `27018` del host para evitar conflictos con otra instancia local de MongoDB.

  Para simplificar el entorno académico, MongoDB se configuró sin autenticación interna, una decisión limitada al desarrollo local y no recomendable para producción.

- **Código fuente:** [pocs/lab02/emanuel/actividad3](../../pocs/lab02/emanuel/actividad3/)

  La implementación sigue una estructura organizada en rutas, controladores, servicios, modelos, middlewares y tipos TypeScript. Las operaciones permiten crear, consultar, listar y eliminar sesiones, además de generar API Keys.

  `SessionData` incluye los cuatro campos obligatorios: `sessionId`, `accessCode`, `description` y `url`. El servidor genera automáticamente los identificadores y tokens de consulta.

- **Cómo ejecutar y configuración de `.env`:**

  Se configuraron las variables de entorno necesarias para el puerto de la aplicación y la conexión a MongoDB:

  ```env
  PORT=3005
  DB_URL=mongodb://127.0.0.1:27018/webinar_db
  ```

  Para iniciar el proyecto:

  ```bash
  npm install
  docker compose up -d
  npm run seed:admin
  npm run dev
  ```

  El script `seed:admin` permite generar la primera API Key administrativa, necesaria para acceder a las operaciones protegidas. La configuración completa y los ejemplos de peticiones se encuentran en el `README.md`.

- **Evidencia de funcionamiento:**
  - API en ejecución y conexión con la BD:

    Se verificó que MongoDB estuviera disponible mediante Docker Compose y que Express estableciera correctamente la conexión antes de iniciar el servidor HTTP.

    ![alt text](../images/lab02/mongodb-container-up-Emanuel.png)

    ![alt text](../images/lab02/db-connection-result-Emanuel.png)

  - Peticiones HTTP y control de acceso mediante `api-key`:

    Se implementaron seis operaciones bajo la ruta base `/webinar`, incluyendo un endpoint público de salud, operaciones administrativas y consultas individuales de sesiones.

    Las API Keys utilizan los alcances `standard` y `admin`. Las credenciales se generan mediante funciones criptográficas de Node.js y sus hashes SHA-256 se almacenan en MongoDB. El middleware comprueba tanto la validez de las claves como los permisos requeridos.

    Se verificaron respuestas HTTP 200, 201 y 204 para operaciones exitosas, así como 400, 401, 403 y 404 ante solicitudes inválidas o no autorizadas.

    Capturas obtenidas para pruebas realizadas:
    - Creación de una sesión con HTTP 201

    ![alt text](../images/lab02/result-session-create-Emanuel.png)
    - Listado de sesiones realizado por un administrador

    ![alt text](../images/lab02/result-listing-sessions-Emanuel.png)
    - Consulta individual mediante `accessToken` con alcance standard

    ![alt text](../images/lab02/result-standard-session-Emanuel.png)
    - Comparación entre permisos standard y admin

    ![alt text](../images/lab02/result-negative-insufficient-permissions-Emanuel.png)
    - Eliminación con HTTP 204 y posterior HTTP 404

    ![alt text](../images/lab02/result-delete-session-Emanuel.png)

- **Prueba básica ejecutada:**

  Se implementaron cuatro pruebas automatizadas con Jest y Supertest, cubriendo el estado de la API sin conexión a MongoDB y las respuestas HTTP 401 y 403 ante claves ausentes, inválidas o con permisos insuficientes. Las pruebas utilizan dependencias simuladas para comprobar los endpoints sin requerir credenciales reales.

  Adicionalmente, se realizó una validación integral con MongoDB, verificando la creación de sesiones (201), consulta individual (200), restricciones de acceso (403), listado administrativo (200) y eliminación (204), seguida de una consulta que devuelve 404.

  **Resultado:** 4/4 pruebas automatizadas aprobadas y flujo integral satisfactorio. También se verificó el proyecto mediante ESLint, TypeScript y compilación sin errores.

  ![alt text](../images/lab02/results-jest-tests-Emanuel.png)

- **Dificultades y ajustes:**

  Durante el desarrollo se presentaron algunos problemas que requirieron ajustes:
  - **Conflicto de puertos:** se modificó el puerto expuesto por MongoDB a `27018` y se actualizó la cadena de conexión.
  - **Autenticación:** se corrigió una omisión de `next()` en el middleware que impedía continuar hacia el controlador después de una autorización exitosa.
  - **API Keys:** se verificó la correspondencia entre las credenciales utilizadas y sus registros almacenados en MongoDB.
  - **Refactorización:** se extrajeron funciones comunes para autenticar claves y construir respuestas de error, reduciendo código duplicado.
  - **Herramientas de calidad:** se ajustaron dependencias y configuraciones de ESLint para mantener la compatibilidad con TypeScript.

  Finalmente, se obtuvo una API funcional con persistencia, autorización por alcances y pruebas automatizadas, reforzando conceptos de arquitectura por capas, seguridad básica y validación de endpoints.
