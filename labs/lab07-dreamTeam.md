# Software Development 6 - Laboratory 7

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)
**Institución:** Jala University
**Materia:** Software Development 6
**Documento:** Pruebas de integración, migración de datos y rollback
**Fecha:** 15 de noviembre, 2026

## 1. Contexto y alcance

Los laboratorios 3 a 5 definieron cómo se extrae el módulo OCR de Paperless-ngx: una capa anticorrupción (ACL) entre el monolito y un microservicio, contratos de eventos versionados y un enrutamiento gradual de tipo Strangler Fig. El laboratorio 6 hizo lo propio con el servicio de búsqueda. Este laboratorio comprueba que esas piezas se integran y define cómo se mueven los datos hacia el nuevo servicio sin perderlos y con una vía de vuelta.

El laboratorio pide dos actividades:

| Actividad | Qué pide | Dónde se aborda |
| --- | --- | --- |
| **#1 - Test de integración, frontend ↔ backend** | Pruebas para respuestas HTTP positivas (200, 201, 204) y negativas (400, 401, 404, 500), y validación del esquema de las respuestas (campos, tipos y formatos) en los endpoints críticos. | Sección 4 |
| **#1 - Test de integración, backend moderno ↔ ACL** | Pruebas de eventos de entrada y salida y, según el enfoque, de llamadas HTTP; validación del esquema y del mapeo de payloads entre el sistema moderno y el legado. | Sección 5 |
| **#2 - Migración de datos, riesgo y rollback** | Elegir una estrategia principal (expand-migrate-contract o dual-write con backfill) y describir alcance, riesgos, plan de verificación, runbook, ventanas y reversión, con estructuras temporales, trabajos de backfill y chequeos de consistencia cuando apliquen. | Secciones 6 y 7 |

**Entrega:** un PDF único con objetivos, tareas detalladas, criterios de aceptación, ejemplos de tests (códigos HTTP y esquemas), matriz de pruebas ejecutadas y evidencias (capturas o registros), el enlace al código de las pruebas, la estrategia de migración y las listas de verificación de consistencia. La sección 8 reúne la matriz y las evidencias; la sección 9, la reflexión.

**Criterios de evaluación y dónde se cubren:**

| Criterio | Qué exige el nivel más alto | Cobertura |
| --- | --- | --- |
| Tests frontend ↔ backend | Endpoints críticos cubiertos; códigos 200, 201, 204, 400, 401, 404 y 500 probados; esquemas validados automáticamente; ejemplos claros. | Sección 4 |
| Tests backend moderno ↔ ACL | Eventos de entrada y salida y HTTP probados; mapeo verificado con ejemplos reales; fallos inducidos manejados; broker real o Testcontainers. | Sección 5 |
| Migración de datos | Estrategia bien definida; backfill e idempotencia; plan claro de cutover. | Secciones 6 y 7 |
| Documentación y organización | PDF completo con las evidencias incluidas. | Secciones 4 a 8 y `images/lab07/` |
| Participación y reflexión | Todos participan; reflexiones consistentes. | Sección 9 |

**Alcance de este documento.** Se presenta lo ejecutado y verificado, con una distinción explícita entre lo real y lo simulado en cada prueba. Lo que no se pudo ejecutar se declara en cada sección y se resume en la sección 9; no se presenta un diseño como si fuera una integración ejecutada.

## 2. Resumen

Se construyó una suite de pruebas de integración en tres niveles para el flujo frontend ↔ backend, se probó la integración backend ↔ ACL contra un broker Valkey real en Docker y con las pruebas .NET de la propia ACL, y se diseñó y ensayó con datos sintéticos una estrategia de migración de los resultados OCR. La validación de esquemas es automática: cada respuesta se compara con el esquema OpenAPI que publica el backend, y esa comparación ya reveló tres diferencias reales entre el esquema publicado y las respuestas (sección 4.6).

| Componente | Pruebas | Resultado | Dependencias reales y simuladas |
| --- | --- | --- | --- |
| Frontend ↔ backend, HTTP con esquema (nivel B) | 19 | 19 pasaron | Django, DRF y base de datos reales; broker de Celery simulado |
| Cliente Angular (nivel A) | 11 | 11 pasaron | Respuestas HTTP simuladas |
| Interfaz y backend reales (nivel C) | 5 | 5 pasaron | Chromium, Angular y Django reales; sin carga de documentos |
| ACL .NET: mapeo, esquema, duplicados y fallas | 330 | 330 pasaron (Linux) | ACL real; servicio OCR y almacén de trabajos simulados |
| Puente de Paperless con **broker real** (Valkey en Docker, TLS y ACL) | 7 | 7 pasaron, con 2 caídas reales del broker | Broker, publicador y consumidor reales; servicio OCR simulado |
| Pruebas OCR y ACL existentes de Paperless, sin infraestructura externa | 448 + 64 | Pasaron; 14 omitidas (PostgreSQL) | Base de datos y contratos reales; cliente del broker simulado |
| Ensayo de migración (expand, backfill, falla, rollback) | 5 | 5 pasaron | Migraciones y ruta de aplicación OCR reales; resultado del servicio sintético |

**¿Pasan todas las pruebas de integración ejecutadas?** Sí, con tres excepciones declaradas: una prueba de paridad de contratos falla en la corrida amplia (1 de 1642) porque el catálogo de contratos se reconstruyó localmente (sección 5.3); cuatro pruebas .NET fallan en Windows por una dependencia de Linux y pasan en el contenedor Linux (sección 5.7); y la carga de un documento de extremo a extremo con el servicio OCR real **no se ejecutó todavía**: el servicio OCR ya arranca en el stack local (sección 5.6), pero ese caso queda pendiente. Tampoco se ejecutaron las 16 pruebas `live` del puente con servicio .NET real ni las 8 de recuperación tras `SIGKILL` (sección 5.4).

**Evidencias.** Tres capturas originales de la aplicación real y once registros de ejecución, con su comando, fecha y SHA-256, en `images/lab07/` (sección 8.1).

## 3. Punto de partida

| Repositorio | Rama y commit | Uso en el laboratorio |
| --- | --- | --- |
| Paperless-ngx (`paperless-ngx`) | `sprint-1` en `1397ba0`; las pruebas están en la rama `lab-7-integration-test` | Código bajo prueba y pruebas nuevas (sección 4.2) |
| OCR (`ocr-service`) | `sprint-1` en `970524d` | Catálogo de contratos de eventos (`contracts/catalog`) y stack Docker local |
| Search (`search-service`) | `sprint-1` en `101788f` | Fuera del alcance de este laboratorio |
| Estrategia previa | [Laboratorio 3](lab03-dreamTeam.md), Strangler Fig y rollback del OCR | Base de la estrategia de migración (sección 6) |

**Decisiones de alcance.**

- Flujo crítico de la Actividad #1: carga y consulta de documentos, más la creación y eliminación de recursos reales de la API REST v10 de Paperless (sección 4.3).
- Entorno de prueba aislado y desechable (bases de datos y directorios temporales, datos sintéticos). Detalle en la sección 4.2.
- Validación de esquemas con `jsonschema` 4.26.0, que ya es dependencia transitiva de `drf-spectacular` en `uv.lock`; no se añadió ninguna dependencia al proyecto.
- Actividad #2: estrategia principal expand-migrate-contract sobre el enrutamiento Strangler Fig del laboratorio 3, ensayada con datos sintéticos (secciones 6 y 7). Es una propuesta que el equipo debe validar.

## 4. Actividad #1 - Test de integración: frontend ↔ backend

### 4.1 Alcance y enfoque

El frontend Angular de Paperless se comunica con el backend Django REST Framework por HTTP. Para no presentar como integración real lo que no lo es, las pruebas se separan en tres niveles con garantías distintas:

| Nivel | Qué ejecuta | Qué demuestra | Qué NO demuestra |
| --- | --- | --- | --- |
| **A. Angular con respuestas simuladas** | El servicio real `UploadDocumentsService` de Angular con `HttpTestingController` (sin socket). | Cómo reacciona el cliente Angular a cada código HTTP con las formas de respuesta observadas en el backend real. | Comunicación con un backend real. |
| **B. HTTP contra el backend** | Django y DRF reales (rutas, autenticación, permisos, serializadores, base de datos) mediante peticiones HTTP, con validación automática de cada cuerpo contra el esquema OpenAPI que publica el propio backend. | Contrato real de cada endpoint: código, cabeceras, campos, tipos y formatos. | Que el navegador Angular real use ese contrato. |
| **C. Frontend y backend reales** | Chromium real, aplicación Angular real (`ng serve`) y una instancia real y desechable de Django. Sin simulaciones de la API. | Que la interfaz real provoca las peticiones y el backend real responde 200, 201, 204 y 404. El 401 se verifica con una llamada HTTP directa al backend real (no la provoca la interfaz). | La subida de documentos (ver 4.6, H5, y 4.9). |

### 4.2 Entorno, rama y commit

| Elemento | Valor |
| --- | --- |
| Repositorio y rama | `paperless-ngx`, rama `sprint-1` |
| Commit base | `1397ba0f55e2b9a57360f3a4b5a12dba9a1a9a44` |
| Estado del código de pruebas | Las pruebas se ejecutaron como archivos nuevos sobre el commit base (los registros de `images/lab07/logs/` lo indican en su encabezado). El mismo contenido está ahora en la rama **`lab-7-integration-test`** de `paperless-ngx`, que parte de `sprint-1` en `1397ba0`, en cuatro commits: `4677424` (pruebas HTTP del nivel B), `732cd89` (nivel A y nivel C), `a9b66b3` (ensayo de la Actividad 2) y `ba3bd16` (pruebas con broker real). Commit final de las pruebas: `ba3bd16`. La rama está solo en el repositorio local; falta publicarla. |
| Enlace al repositorio | https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx (rama `sprint-1`; la URL web se deriva del remoto `origin`) |
| Archivos añadidos | `src/documents/tests/test_api_frontend_backend_contract.py` (nivel B), `src-ui/src/app/services/upload-documents.http-status.spec.ts` (nivel A), `src-ui/e2e/api-contract/frontend-backend.spec.ts` y `src-ui/playwright.integration.config.ts` (nivel C) |
| Backend (niveles B y C) | WSL2 Ubuntu, Python 3.12.16, Django 5.2.16, entorno virtual creado fuera del repositorio con `uv sync --frozen --python 3.12 --group testing` |
| Frontend (niveles A y C) | Windows 11, Node 22.23.5 (portable; el equipo tenía 22.21.1 y Angular CLI exige 22.22.3 o superior), pnpm 11.15.1, Playwright 1.62.1 con Chrome Headless Shell 151.0.7922.34 |
| Base de datos y archivos | Bases SQLite temporales de pytest (nivel B) y base temporal creada por `src-ui/e2e/backend.py` con datos sembrados (nivel C). Directorios temporales para originales, miniaturas y `scratch`. |
| Aplicación modificada | **No.** No se cambió ningún archivo de la aplicación. Las diferencias encontradas se documentan en 4.6. El cambio local de `.gitignore` que existe en `paperless-ngx` (`/export-paper/` y `.env-paper`) es anterior a este trabajo y no forma parte de las pruebas; no debe incluirse en su commit. |

### 4.3 Endpoints críticos seleccionados

| Endpoint y operación | Por qué es crítico | Códigos cubiertos |
| --- | --- | --- |
| `POST /api/documents/post_document/` | Carga de documentos (`UploadDocumentsService` de Angular). | 200, 400, 401, 403 (observado) y 500 (nivel A) |
| `GET /api/documents/` | Consulta y listado de documentos. | 200, 401, 500 inducido |
| `GET /api/documents/{id}/` | Consulta de un documento. | 200, 401, 404 |
| `DELETE /api/documents/{id}/` | Eliminación de documentos. | 204 y 404 posterior |
| `POST /api/tags/` | Creación de un recurso (201). | 201, 400, 401 |
| `DELETE /api/tags/{id}/` | Eliminación de un recurso (204). | 204, 401 |

No todos los endpoints producen todos los códigos. Por ejemplo, la carga responde 200 (no 201) porque aún no existe el documento cuando se responde; el 201 se cubre con la creación de etiquetas. Para el 500 no se alteró ningún dato: el fallo se induce dentro del proceso de prueba (ver FB-12).

### 4.4 Matriz de casos ejecutados

Todos los casos pasaron. Los tests se llaman `test_fbNN_*` en `src/documents/tests/test_api_frontend_backend_contract.py`. "Real" y "simulado" se explican en 4.1; en el nivel B lo real es Django, DRF, la base de datos y el esquema OpenAPI, y lo simulado es solo el broker de Celery (`consume_file.apply_async` se sustituye por un doble) y el sistema de archivos (directorios temporales).

#### Nivel B: HTTP contra el backend (19 ejecuciones, 14 funciones de prueba)

| ID | Endpoint y operación | Escenario y entrada sanitizada | HTTP esperado | HTTP obtenido | Qué se valida | Resultado |
| --- | --- | --- | --- | --- | --- | --- |
| FB-01 | `GET /api/documents/` | Administrador autenticado; un documento de muestra. | 200 | 200 | Esquema `PaginatedDocumentList`: `count`, `next`, `previous`, `results[]`; cabecera `Content-Type: application/json`; `count == 1`. | Pasó |
| FB-02 | `GET /api/documents/{id}/` | Administrador; documento `id=1`. | 200 | 200 | Esquema `Document`: 19 campos obligatorios, tipos, `nullable` y formatos `date` y `date-time` (este último con una comprobación tolerante basada en `datetime.fromisoformat`, ver 4.7). | Pasó |
| FB-03 | `POST /api/tags/` | `{"name": "lab7-contract-tag", "is_inbox_tag": false}` | 201 | 201 | Esquema `Tag`; `name` coincide; la etiqueta existe en la base de datos. | Pasó |
| FB-04 | `POST /api/documents/post_document/` | multipart: PDF de muestra sintético y `title`. | 200 (no 201) | 200 | Esquema declarado `string`; el cuerpo es un UUID válido (id de tarea); el 201 no está documentado; la tarea se encola una vez. | Pasó |
| FB-05 | `DELETE /api/tags/{id}/` | Etiqueta creada en la prueba. | 204 | 204 | Cuerpo vacío; el esquema no declara contenido; la fila ya no existe. | Pasó |
| FB-06 | `DELETE /api/documents/{id}/` | Documento de muestra con índice de búsqueda temporal. | 204 | 204 | Cuerpo vacío; un `GET` posterior devuelve 404. | Pasó |
| FB-07 | `POST /api/tags/` | Cuerpo sin `name`. | 400 | 400 | Forma `{campo: [mensajes]}`; contiene `name`; no se crea ninguna etiqueta. | Pasó |
| FB-08 | `POST /api/documents/post_document/` | multipart sin archivo. | 400 | 400 | Forma `{campo: [mensajes]}` con `document`; no se encola ninguna tarea. | Pasó |
| FB-09 | Cinco operaciones (`GET` listado, `GET` detalle, `POST` carga, `POST` etiqueta, `DELETE` etiqueta) | Sin credenciales. | 401 | 401 (x5) | Forma del cuerpo `{"detail": <texto>}` sin otras claves; cabecera `WWW-Authenticate: Token`. | Pasó |
| FB-09b | `GET /api/documents/` | Token inválido. | 401 | 401 | Cuerpo `{"detail": "Invalid token."}`. | Pasó |
| FB-10 | `GET /api/documents/999999/` y `GET /api/tags/999999/` | Identificador inexistente. | 404 | 404 (x2) | Forma del cuerpo `{"detail": <texto>}` sin otras claves. | Pasó |
| FB-11 | `POST /api/documents/post_document/` | Usuario autenticado sin permiso `add_document`. | 403 (observado) | 403 | Texto `Insufficient permissions`; no se encola tarea. Distinto de 401. | Pasó |
| FB-12 | `GET /api/documents/` | Error interno inducido dentro de la prueba (ver abajo). | 500 | 500 | El cuerpo no contiene el mensaje de la excepción, ni `Traceback`, ni `RuntimeError`, ni rutas; el número de documentos no cambia. | Pasó |
| FB-13 | Validador de esquemas | Cargas útiles alteradas a propósito: falta `mime_type`, `id` de tipo incorrecto, `created` (formato `date`) y `modified` (formato `date-time`) con formato incorrecto, `correspondent` de tipo incorrecto, `root_document` con un valor no nulo de tipo incorrecto (no se tolera como desviación conocida). | rechazo | rechazo | Demuestra que el validador sí falla ante un contrato roto, incluida una desviación conocida que deja de ocurrir. | Pasó |

**Cómo se induce el 500 (FB-12):** se sustituye `DocumentViewSet.get_queryset` por una función que lanza `RuntimeError("lab7-simulated-db-failure-with-secret-marker")`, solo durante esa llamada y dentro del proceso de prueba. El cliente se crea con `raise_request_exception=False`, de modo que se comporta como un cliente HTTP real y recibe la respuesta 500 de Django. La respuesta real fue una página HTML genérica (`Server Error (500)`) sin detalles internos.

#### Nivel A: Angular con respuestas simuladas (8 pruebas nuevas, 3 existentes)

Archivo: `src-ui/src/app/services/upload-documents.http-status.spec.ts`. Dependencias: `HttpTestingController` (simulado, sin red). Las formas de respuesta replican exactamente lo observado en el nivel B.

| ID | Operación | Escenario | Comportamiento verificado | Resultado |
| --- | --- | --- | --- | --- |
| NG-01 | `POST .../post_document/` | Se sube un archivo. | Petición `POST` multipart con los campos `document` (nombre correcto) y `from_webui=true`. | Pasó |
| NG-02 | Respuesta 200 | Cuerpo `"<uuid>"` o `{"task_id": ...}`. | El servicio guarda el UUID como `taskId` y no marca fallo. | Pasó (2 pruebas) |
| NG-03 | Progreso | Evento de progreso de subida. | La fase pasa a `UPLOADING`. | Pasó |
| NG-04 | Respuesta 400 | `{"document": ["No file was submitted."]}` | La fase es `FAILED` y el mensaje son los errores del campo `document`. | Pasó |
| NG-05 | Respuestas 401, 403 y 500 | Cuerpos observados en el backend real. | La fase es `FAILED` con mensaje `HTTP error: <código> <texto>` y sin mostrar el cuerpo crudo del servidor. | Pasó (3 pruebas) |

#### Nivel C: frontend y backend reales

Archivo: `src-ui/e2e/api-contract/frontend-backend.spec.ts`. Dependencias reales: Chromium, aplicación Angular, Django, SQLite temporal con datos sembrados. Ninguna ruta de la API está simulada.

| ID | Operación y escenario | HTTP esperado | HTTP obtenido | Qué se valida | Resultado |
| --- | --- | --- | --- | --- | --- |
| E2E-01 | La interfaz abre `/documents` y dispara `GET /api/documents/?...` | 200 | 200 | `Content-Type` JSON; `count == 61`; presencia y tipo de `id`, `title`, `content`, `tags`, `created`, `added`, `modified`, `mime_type`, `original_file_name`; la pantalla muestra "61 documents". | Pasó |
| E2E-02 | La interfaz abre `/documents/1/details` y dispara `GET /api/documents/1/?...` | 200 | 200 | `id == 1` y los mismos campos y tipos. | Pasó |
| E2E-03 | La interfaz abre `/documents/999999/details` y dispara `GET /api/documents/999999/` | 404 | 404 | Cuerpo con la única clave `detail` de tipo texto. | Pasó |
| E2E-04 | Llamada HTTP directa sin credenciales y otra con `Referer` del servidor de desarrollo | 401 y 200 | 401 y 200 | 401: cuerpo `{"detail": "Authentication credentials were not provided."}` y `WWW-Authenticate: Token`. 200: confirma el inicio de sesión automático solo en modo `DEBUG`. | Pasó |
| E2E-05 | Desde la interfaz: crear la etiqueta `lab7-e2e-<marca de tiempo>` y luego eliminarla | 201 y 204 | 201 y 204 | 201: `id`, `name`, `slug` con sus tipos y `name` igual al enviado. 204: cuerpo vacío. | Pasó |

### 4.5 Ejecución

Todos los comandos se ejecutaron el 15 de noviembre de 2026 sobre `paperless-ngx`, rama `sprint-1`, commit base `1397ba0` más los archivos nuevos descritos en 4.2.

| Nivel | Directorio | Comando | Resultado real |
| --- | --- | --- | --- |
| B | `paperless-ngx/src` (WSL) | `pytest -o addopts= -p no:cacheprovider documents/tests/test_api_frontend_backend_contract.py -v` | **19 passed** en 20,54 s |
| A | `paperless-ngx/src-ui` (Windows) | `pnpm exec jest --coverage=false --verbose src/app/services/upload-documents` | **11 passed** (8 nuevas y 3 existentes), 2 suites |
| C | `paperless-ngx/src-ui` | Terminal 1 (WSL): `python e2e/backend.py`. Terminal 2: `pnpm exec playwright test --config playwright.integration.config.ts` | **5 passed** en 32,3 s |

Notas de reproducción: el nivel B puede ejecutarse con el entorno virtual normal del proyecto en Linux o macOS (`uv sync --group testing`, luego `pytest`). Para registrar los intercambios sanitizados que aparecen en 4.7 se definió la variable `LAB7_EVIDENCE_FILE`. La configuración `playwright.integration.config.ts` reutiliza un backend ya levantado (`reuseExistingServer: true`), porque en este equipo el backend corre en WSL y `npm run e2e:backend` usaría el entorno virtual de Linux desde Windows. Playwright arranca `ng serve` con `npm run start:e2e`, por lo que `npm` y un Node 22.22.3 o superior deben estar en el `PATH`. Los registros de la sección 4.8 se generaron con las opciones adicionales `--no-header -W ignore` de pytest, que solo recortan la salida.

### 4.6 Hallazgos y diferencias frente a lo esperado

Ninguna se corrigió en la aplicación; se documentan tal como se observaron.

| # | Hallazgo | Evidencia | Tratamiento en las pruebas |
| --- | --- | --- | --- |
| H1 | La carga **responde 200, no 201**, con el id de tarea de Celery como cadena JSON. El documento aún no existe al responder. | FB-04; el esquema OpenAPI documenta solo `200` de tipo `string`. | Se afirma 200 y se comprueba que el 201 no está documentado. El 201 se cubre con `POST /api/tags/`. |
| H2 | **El esquema publicado no coincide con la respuesta** en tres puntos: `permissions` figura como obligatorio en `Document` pero el serializador lo elimina salvo con `full_perms=true`; `root_document` es `null` en documentos sin versiones pero el esquema declara un entero; `document_count` figura como obligatorio en `Tag`, pero la respuesta 201 no lo incluye porque es una anotación de consulta. | FB-01, FB-02, FB-03. La respuesta real de FB-02 (4.7) trae `"root_document": null` y no trae `permissions`. | Cada diferencia es una "desviación conocida" explícita en el código. Si una deja de ocurrir, la prueba falla para que se retire la entrada. Son imprecisiones del esquema, no fallos de comportamiento. |
| H3 | Un usuario **anónimo recibe 401** (no 403), con `WWW-Authenticate: Token`. Un usuario autenticado sin permiso recibe **403** con texto plano. | FB-09, FB-11, E2E-04. `PaperlessBasicAuthentication.authenticate_header` siempre devuelve una cabecera, por lo que DRF elige 401. | Se afirman ambos códigos por separado. |
| H4 | En la interfaz real de desarrollo, las peticiones no llevan credenciales: el backend autentica automáticamente al primer usuario con permisos de staff cuando `DEBUG` está activo y el `Referer` es `http://localhost:4200/`. | E2E-04: 401 sin `Referer` y 200 con él. | Se documenta; no es comportamiento de producción. |
| H5 | **La subida real de un PDF contra la instancia e2e falló con 500**: `ConsumerError ... MissingDependencyError: Could not find program 'unpaper' on the PATH`. `e2e/backend.py` ejecuta Celery en modo inmediato (`CELERY_TASK_ALWAYS_EAGER`), así que la carga dispara el OCR dentro del proceso y requiere las herramientas OCR del sistema, que no están instaladas en este WSL. | Intento manual con `curl` contra el backend desechable; extracto saneado en `logs/06-upload-500-unpaper.txt`. | No se cuenta como prueba superada ni como 500 de diseño. La subida se cubre en los niveles A y B. |
| H6 | El 500 real devuelve HTML genérico de Django, no JSON. El detalle queda solo en el registro del servidor. | FB-12. | Se afirma que el cuerpo no filtra información. |

### 4.7 Ejemplos sanitizados de solicitudes, respuestas y pruebas

Datos sintéticos de prueba (sin documentos, claves ni tokens reales). Las respuestas se obtuvieron en la ejecución de 4.5 y se recortaron donde se indica.

**`POST /api/tags/` → 201** (FB-03)

```http
POST /api/tags/ HTTP/1.1
Accept: application/json; version=10
Content-Type: application/json

{"name": "lab7-contract-tag", "is_inbox_tag": false}
```

```json
{"id": 1, "slug": "lab7-contract-tag", "name": "lab7-contract-tag", "color": "#a6cee3",
 "text_color": "#000000", "match": "", "matching_algorithm": 1, "is_insensitive": true,
 "is_inbox_tag": false, "owner": 2, "user_can_change": true, "parent": null, "children": []}
```

Campos obligatorios del esquema `Tag`: `children`, `document_count`, `id`, `name`, `slug`, `text_color`, `user_can_change`. `document_count` no aparece en la respuesta (hallazgo H2).

**`GET /api/documents/{id}/` → 200** (FB-02, recortado: se omiten `versions[].checksum` y campos vacíos)

```json
{"id": 1, "correspondent": null, "document_type": null, "storage_path": null,
 "title": "test", "content": "test content", "tags": [],
 "created": "2026-11-15", "created_date": "2026-11-15",
 "modified": "2026-11-15T20:04:00.338842Z", "added": "2026-11-15T20:04:00.333242Z",
 "deleted_at": null, "archive_serial_number": null, "original_file_name": null,
 "archived_file_name": "2026-11-15 test.pdf", "duplicate_documents": [],
 "owner": null, "user_can_change": true, "is_shared_by_requester": false,
 "notes": [], "custom_fields": [], "page_count": null, "mime_type": "application/pdf",
 "root_document": null, "versions": [{"id": 1, "is_root": true, "version_label": null}]}
```

**`POST /api/documents/post_document/` → 200** (FB-04). Multipart con el campo `document` (PDF de muestra) y `title`. Respuesta, un JSON de una sola cadena:

```json
"5e3c4488-0208-463d-91f1-3de41a2e4793"
```

**Respuestas negativas** (FB-07, FB-08, FB-09, FB-10, FB-11, FB-12)

```text
POST /api/tags/ {"colour": 1} (sin name)           -> 400 {"name": ["This field is required."]}
POST /api/documents/post_document/ (sin archivo)   -> 400 {"document": ["No file was submitted."]}
GET  /api/documents/ (sin credenciales)            -> 401 {"detail": "Authentication credentials were not provided."}
                                                         WWW-Authenticate: Token
GET  /api/documents/ (token inválido)              -> 401 {"detail": "Invalid token."}
GET  /api/documents/999999/                        -> 404 {"detail": "No Document matches the given query."}
POST /api/documents/post_document/ (sin permiso)   -> 403 Insufficient permissions
GET  /api/documents/ (error interno inducido)      -> 500 <h1>Server Error (500)</h1>
```

**Ejemplo de prueba con validación automática de esquema** (nivel B, `test_api_frontend_backend_contract.py`)

El esquema se obtiene del propio backend (`drf-spectacular`), se busca el esquema declarado para la operación y el código, y se valida la respuesta con `jsonschema`. Se traduce el dialecto OpenAPI 3.0 (`nullable`) a JSON Schema y se activa una comprobación propia de `date-time`, porque `jsonschema` la omite si no hay un paquete opcional instalado. Esa comprobación usa `datetime.fromisoformat` y es tolerante: rechaza `yesterday` o `31/12/2026`, pero acepta cualquier ISO 8601 que Python 3.11 o superior interprete, incluso solo la fecha. El formato `date` lo comprueba `jsonschema` de forma nativa.

```python
def test_fb03_create_tag_returns_201_and_tag_schema(admin_client, openapi, components, record):
    response = admin_client.post(
        "/api/tags/",
        {"name": "lab7-contract-tag", "is_inbox_tag": False},
        format="json",
    )

    assert response.status_code == 201
    schema = declared_json_schema(openapi, "/api/tags/", "post", 201)
    validate_schema(
        schema,
        response.json(),
        components,
        known=(DOCUMENT_COUNT_ABSENT_ON_CREATE,),
    )
    assert response.json()["name"] == "lab7-contract-tag"
    assert Tag.objects.filter(name="lab7-contract-tag").count() == 1
```

```python
def validate_schema(fragment, instance, components, *, known=()):
    """Raise AssertionError listing every violation of ``fragment`` by ``instance``."""
    root = {**_to_json_schema(fragment), "components": components}
    validator = Draft202012Validator(root, format_checker=FORMAT_CHECKER)
    errors = list(validator.iter_errors(instance))
    ...  # cada error se compara con las desviaciones conocidas (H2);
         # cualquier otro error, o una desviación que ya no ocurre, hace fallar la prueba
```

### 4.8 Evidencias de ejecución

Los registros completos y sanitizados (rutas y usuarios locales sustituidos) están en `images/lab07/logs/`. Se reproducen aquí para que el PDF sea autocontenido.

**Nivel B** (`logs/01-backend-http-contract.log`):

```text
# repo: paperless-ngx  branch: sprint-1  base commit: 1397ba0  (tests are uncommitted local files)
# python: Python 3.12.16  os: WSL2 Ubuntu
collected 19 items
test_fb01_list_documents_returns_200_and_paginated_schema PASSED [  5%]
test_fb02_retrieve_document_returns_200_and_document_schema PASSED [ 10%]
test_fb03_create_tag_returns_201_and_tag_schema PASSED [ 15%]
test_fb04_upload_document_answers_200_with_task_id_not_201 PASSED [ 21%]
test_fb05_delete_tag_returns_204_without_body PASSED [ 26%]
test_fb06_delete_document_returns_204_then_resource_is_404 PASSED [ 31%]
test_fb07_create_tag_without_name_returns_400_field_errors PASSED [ 36%]
test_fb08_upload_without_file_returns_400_and_queues_nothing PASSED [ 42%]
test_fb09_anonymous_access_returns_401_with_detail[list-documents] PASSED [ 47%]
test_fb09_anonymous_access_returns_401_with_detail[retrieve-document] PASSED [ 52%]
test_fb09_anonymous_access_returns_401_with_detail[upload] PASSED [ 57%]
test_fb09_anonymous_access_returns_401_with_detail[create-tag] PASSED [ 63%]
test_fb09_anonymous_access_returns_401_with_detail[delete-tag] PASSED [ 68%]
test_fb09b_invalid_token_returns_401 PASSED [ 73%]
test_fb10_unknown_resource_returns_404_with_detail[document] PASSED [ 78%]
test_fb10_unknown_resource_returns_404_with_detail[tag] PASSED [ 84%]
test_fb11_authenticated_user_without_permission_gets_403_on_upload PASSED [ 89%]
test_fb12_induced_server_error_returns_safe_500 PASSED [ 94%]
test_fb13_validator_detects_missing_fields_wrong_types_and_bad_formats PASSED [100%]
============================= 19 passed in 20.54s ==============================
```

**Nivel A** (`logs/02-angular-simulated.log`):

```text
PASS src/app/services/upload-documents.service.spec.ts
PASS src/app/services/upload-documents.http-status.spec.ts
  UploadDocumentsService HTTP status handling (simulated backend)
    √ sends a multipart POST with the document and from_webui fields
    √ 200: stores the bare string body as the task id (upload answers 200, not 201)
    √ 200: also accepts an object body carrying task_id
    √ reports upload progress events before the final response
    √ 400: surfaces the field errors returned for the document field
    √ 401: marks the upload as failed with a generic HTTP error message
    √ 403: marks the upload as failed with a generic HTTP error message
    √ 500: marks the upload as failed with a generic HTTP error message
Test Suites: 2 passed, 2 total
Tests:       11 passed, 11 total
```

**Nivel C** (`logs/03-e2e-real-stack.log`):

```text
# frontend: Windows 11, Node v22.23.5, ng serve --configuration=e2e (http://localhost:4200)
# backend: WSL2 Ubuntu, Python 3.12, src-ui/e2e/backend.py (http://localhost:8001, disposable SQLite, seeded data)
Running 5 tests using 1 worker
[E2E-01] GET /api/documents/ -> 200
  ok 1 [chromium] E2E-01 document list: UI request is answered 200 with documents (2.4s)
[E2E-02] GET /api/documents/1/ -> 200
  ok 2 [chromium] E2E-02 document detail: UI request is answered 200 with the document (2.0s)
[E2E-03] GET /api/documents/999999/ -> 404
  ok 3 [chromium] E2E-03 unknown document: backend answers 404 with a detail message (1.7s)
[E2E-04a] GET /api/documents/ -> 401
[E2E-04b] GET /api/documents/ -> 200
  ok 4 [chromium] E2E-04 anonymous API call is answered 401, UI origin is auto-authenticated (DEBUG only) (428ms)
[E2E-05a] POST /api/tags/ -> 201
[E2E-05b] DELETE /api/tags/4/ -> 204
  ok 5 [chromium] E2E-05 tag created from the UI (201) and deleted from the UI (204) (3.3s)
  5 passed (32.3s)
```

**Capturas del navegador real** (nivel C, tomadas por Playwright al terminar cada prueba, sobre una instancia desechable nueva):

![Figura 1: listado de documentos en la interfaz real (E2E-01, 61 documentos, respuesta 200)](images/lab07/01-e2e-real-document-list-200.png)

![Figura 2: detalle de documento en la interfaz real (E2E-02, respuesta 200)](images/lab07/02-e2e-real-document-detail-200.png)

![Figura 3: gestión de etiquetas durante E2E-05: la etiqueta se acaba de crear (aviso "Successfully created tag", 201) y se muestra el diálogo de confirmación de borrado que dispara el DELETE (204). La captura se toma en ese instante, antes de que la lista se actualice](images/lab07/03-e2e-real-tags-delete-dialog.png)

La prueba E2E-05 elimina por la API la etiqueta que creó si falla algún paso posterior, para no dejar datos en la instancia desechable.

### 4.9 Limitaciones y pendientes

- **Subida real de documentos con frontend y backend reales:** no ejecutada (H5). Requiere instalar la cadena OCR del sistema (`unpaper`, `tesseract`, `ghostscript`) o ejecutar `e2e/backend.py` dentro del contenedor de Paperless. La subida está cubierta por el nivel A (cliente Angular, respuestas simuladas) y el nivel B (backend real, broker simulado).
- **500 real en el navegador:** el 500 se prueba en el nivel B con un fallo inducido en el proceso de prueba. No se indujo un 500 en el nivel C para no alterar una instancia ni depender de un fallo de infraestructura.
- **Validación automática de esquemas** solo en el nivel B (todos los endpoints seleccionados que devuelven cuerpo en 200 y 201). Los cuerpos de error (400, 401, 404) se validan contra esquemas escritos a mano en la prueba, porque el esquema OpenAPI no los documenta. El nivel C comprueba campos y tipos con aserciones explícitas, no con el esquema.
- **Alcance de endpoints:** se cubrieron seis operaciones críticas. Search, OCR y otros recursos (correspondientes, tipos de documento, etc.) no se cubrieron en esta actividad.
- **Commit:** las pruebas aún no están en un commit; falta registrar el hash final y publicar la rama para que el enlace del repositorio apunte a ellas.
- **Node:** Angular CLI exigió Node 22.22.3 o superior; se usó una copia portable (22.23.5) sin modificar la instalación global.

## 5. Actividad #1 - Test de integración: backend moderno ↔ ACL

**Alcance alcanzado:** (1) revisión del flujo y ejecución de las pruebas ACL existentes que no requieren infraestructura externa (no `live`), incluidas las 330 pruebas .NET de la ACL sobre mapeo, esquema, duplicados y fallas (5.7); (2) siete pruebas nuevas del puente de Paperless contra un **broker Valkey real en Docker** con TLS y un usuario ACL, incluidas dos caídas reales del broker (sección 5.5); (3) comprobación del estado real del stack local de integración (sección 5.6). **No se ejecutó el servicio OCR ni la ACL .NET en un flujo completo de carga y OCR**: en las pruebas con broker real el papel del servicio lo simula la propia prueba. No se usó Testcontainers; el contenedor lo gestiona la prueba con la CLI de Docker, sin añadir dependencias. La sección 5.4 detalla lo pendiente.

### 5.1 Flujo y contratos

Flujo observado en `src/documents/tests/test_ocr_event_bridge_integration.py` y en los módulos `documents/ocr_*`:

1. Paperless valida y registra la solicitud (`DeliveryStore.register`) y la publica en un stream de Valkey (`OcrPublisher` y `ValkeyTransport`).
2. El servicio .NET (ACL y OCR) procesa la solicitud y publica un resultado en otro stream.
3. Paperless consume el resultado (`OutcomeConsumer`), lo guarda como recibo inmutable (`OcrDeliveryReceipt`) y, si es válido, lo aplica al documento (`ocr_canonical_application`, `tasks.update_document_content_maybe_archive_file`).

Contratos: catálogo de esquemas y vectores `document-received.v1`, `ocr-completed.v1`, `ocr-failed.v1`, entre otros. Las pruebas esperan el catálogo en `paperless-ngx/specs/ocr-migration-design/contracts`, carpeta ignorada por Git y ausente en este checkout. Se reconstruyó **localmente** copiando `ocr-service/contracts/catalog`, la copia vendorizada de ese catálogo según el README del servicio (protegida por `manifest.sha256`). No se verificó que sea idéntica al directorio de origen original (ver el fallo de paridad en 5.3). Esta copia no se versiona. Para reproducir la sección 5, desde la carpeta que contiene los repositorios:

```bash
mkdir -p paperless-ngx/specs/ocr-migration-design
cp -r ocr-service/contracts/catalog paperless-ngx/specs/ocr-migration-design/contracts
```

### 5.2 Casos de la Actividad y pruebas que los cubren

Ejecución del 15 de noviembre de 2026, `paperless-ngx` `sprint-1` en `1397ba0`, WSL2, Python 3.12.16, SQLite de prueba. **Dependencias reales:** base de datos Django, esquemas y vectores reales del catálogo de contratos, índice de búsqueda local Tantivy temporal. **Dependencia simulada:** el cliente del broker (`Mock`). Ninguna de estas pruebas usa Valkey, ni el servicio .NET, ni Testcontainers. Las pruebas de aplicación de este grupo (`test_ocr_canonical_application.py` y `test_ocr_application_recovery.py`) usan las mismas dependencias reales y ninguna usa el broker.

| Caso | Prueba y ubicación | Qué verifica | Dependencias | Resultado |
| --- | --- | --- | --- | --- |
| Solicitud válida y mapeo de campos | `test_registration_retains_exact_identity_and_pending_intent` (`test_ocr_delivery.py`) | Registra la solicitud del vector `events.v1.json`; conserva `request_id`, `event_id` y el cuerpo exacto; estado `pending` y `send_count == 0`. | BD real, contrato real, sin broker | Pasó |
| Resultado válido y traducción al modelo de Paperless | `test_receipt_is_durable_and_deduplicates_new_transport_entries` (`test_ocr_delivery.py`); `test_checked_result_reaches_original_writer_once_and_restart_does_not_repeat` y `test_real_local_index_receives_the_canonical_text` (`test_ocr_canonical_application.py`) | El resultado `ocr-completed` se guarda como recibo inmutable; el texto y el PDF de archivo llegan al documento (`content`, `archive_checksum`) y al índice de búsqueda real, una sola vez y sin repetirse tras un reinicio. | BD real, índice Tantivy real, sin broker | Pasó |
| Payload inválido | `test_invalid_options_digest_and_outcome_cannot_register`, `test_invalid_json_never_creates_an_intent`, `test_malformed_quarantine_is_payload_free_and_idempotent` (`test_ocr_delivery.py`); `test_invalid_outcomes_commit_payload_free_quarantine_before_dlq_and_ack` (`test_ocr_event_bridge.py`) | Rechazo con `UNSUPPORTED_PROFILE`; JSON inválido no crea intención; un resultado malformado se pone en cuarentena sin guardar su contenido (`MALFORMED_JSON`). | BD real, contrato real; broker simulado en la última | Pasó |
| Evento o resultado duplicado | `test_duplicate_registration_and_reopened_store_reuse_one_record`, `test_receipt_is_durable_and_deduplicates_new_transport_entries` (`test_ocr_delivery.py`); `test_duplicate_then_conflicting_terminal_outcome` (`test_ocr_event_bridge.py`); `test_duplicate_signed_outcome_keeps_one_receipt` (`test_ocr_signed_bridge.py`) | Un duplicado deja un único recibo; un resultado conflictivo se manda a cuarentena con `EVENT_CONFLICT` sin reemplazar el original. | BD real; broker simulado | Pasó |
| Falla de servicio o broker y recuperación | `test_failed_commit_never_acknowledges`, `test_ack_failure_replay_reuses_durable_receipt`, `test_failed_dlq_retains_pending_delivery` (`test_ocr_event_bridge.py`); `test_definitive_broker_rejection_is_classified` (`test_ocr_transport.py`) | Si falla el guardado no se confirma el mensaje; si falla la confirmación, la repetición reutiliza el recibo durable; si falla el envío a cuarentena de un mensaje inválido, la entrega no se confirma y el recibo de cuarentena queda guardado; un rechazo del broker se clasifica como `BROKER_REJECTED`. | BD real; el fallo del broker es **inducido sobre un doble**, no sobre un broker real | Pasó |

### 5.3 Ejecución y evidencias

| Qué | Comando (directorio `paperless-ngx/src`) | Resultado real | Registro |
| --- | --- | --- | --- |
| Entrega, publicación, puente, transporte, intake y puente firmado | `pytest documents/tests/test_ocr_publication.py documents/tests/test_ocr_delivery.py documents/tests/test_ocr_event_bridge.py documents/tests/test_ocr_transport.py documents/tests/test_ocr_intake.py documents/tests/test_ocr_signed_bridge.py -m "not live" -v` | **448 passed, 14 skipped** en 63,67 s. Los 14 omitidos son pruebas específicas de PostgreSQL. | `logs/04-acl-non-live.log` |
| Aplicación del resultado al documento | `pytest documents/tests/test_ocr_canonical_application.py documents/tests/test_ocr_application_process.py documents/tests/test_ocr_application_recovery.py -m "not live" -v` | **64 passed**, 8 deselected (marcadas `live`) en 22,25 s. Las 64 provienen de `test_ocr_canonical_application.py` y `test_ocr_application_recovery.py`; las 8 omitidas son todas de `test_ocr_application_process.py`, que está marcado `live` completo (5.4). | `logs/05-acl-application-non-live.log` |
| Pruebas seleccionadas con `-k ocr` (no `live`) y la paridad de contratos | `pytest documents/tests paperless/tests/ocr_contracts -m "not live" -k ocr -q` | **1641 passed, 14 skipped, 1 failed** en 137,25 s. Incluye las 5 pruebas del ensayo de la Actividad 2. La fallida es `test_ocr_contract_parity.py::test_source_revision_matches_the_service_pin` (explicada abajo). | `logs/08-acl-wide-non-live.log` |

Resumen de los registros (primeras y últimas líneas relevantes):

```text
# Lab 7 / Activity 1.2 / ACL non-live tests (real Django DB + real contract vectors, mocked broker client)
# repo: paperless-ngx  branch: sprint-1  base commit: 1397ba0
================== 448 passed, 14 skipped in 63.67s (0:01:03) ==================

# Lab 7 / Activity 1.2 / ACL result application to Paperless document (non-live: ...)
====================== 64 passed, 8 deselected in 22.25s =======================
```

La prueba fallida `test_ocr_contract_parity.py::test_source_revision_matches_the_service_pin` espera exactamente 15 entradas en el catálogo de origen y encontró 20 en la copia reconstruida (`assert 20 == 15`, línea 88 de ese archivo). Es una consecuencia de reconstruir localmente el catálogo, que no es el directorio de origen original, y no se interpreta como un defecto del código probado; tampoco se corrigió.

### 5.4 Lo que NO se alcanzó y por qué

| Pendiente | Motivo verificado | Qué haría falta |
| --- | --- | --- |
| Las 16 pruebas `live` de `test_ocr_event_bridge_integration.py` (publicación Python, procesamiento .NET real, duplicados y recuperación sobre Valkey real, firmas, TLS, roles ACL) | Exigen una infraestructura desechable que ese archivo describe: Valkey con TLS y varios usuarios ACL, el host .NET sintético (`I5_SERVICE_TOOL`, `I5_DOTNET`), PostgreSQL compartido y el ejecutor `tests/run_ocr_integration.py`, **que no existe en este checkout ni en otras carpetas de `Documents/JALA`** (solo se menciona en `ocr-service/tools/README.md`). Docker ya está activo, pero falta ese ejecutor. Las pruebas de 5.5 cubren la parte Python con un Valkey real y no sustituyen a estas. | Localizar o recrear el ejecutor, levantar Valkey con TLS y roles ACL y PostgreSQL, compilar el host sintético (.NET 10 está instalado en Windows) y ejecutar `pytest -m live`. |
| 8 pruebas `live` de `test_ocr_application_process.py` (recuperación de la aplicación del resultado tras `SIGKILL` de un subproceso) | El archivo completo está marcado `live`; las 8 quedaron deseleccionadas con `-m "not live"` y no se ejecutaron. Son relevantes para el caso de recuperación. | Ejecutarlas con `-m live` cuando el entorno lo permita (no se comprobó cuál es su requisito exacto). |
| Servicio OCR y ACL .NET reales en la prueba de mensajería | La prueba con broker real (5.5) simula al servicio: escribe el resultado en el stream. No prueba el lado .NET ni la firma de eventos entre procesos reales. | Ejecutar las pruebas `live` o el flujo completo del stack local (5.6). |
| Flujo completo de carga y OCR real | No demostrado. El stack local ya está levantado con el servicio OCR y la ACL con G5 activo (5.6), pero no se ejecutó la carga de un documento. Las pruebas no `live` prueban cada frontera por separado con datos sintéticos y no equivalen a ese flujo. | Un usuario de Paperless y la admisión del documento en la cohorte del OCR; luego ejecutar la carga y observar el resultado aplicado. |
| Pruebas específicas de PostgreSQL (14 omitidas) | Se ejecutó con SQLite. | Ejecutar con PostgreSQL. |

### 5.5 Pruebas con broker real (Valkey en Docker)

Archivo: `src/documents/tests/test_ocr_real_broker_lab7.py` (nuevo, marcado `live`; se omite si no hay Docker). Comando desde `paperless-ngx/src`: `pytest documents/tests/test_ocr_real_broker_lab7.py -v`. Resultado real del 15 de noviembre de 2026: **7 passed en 15,34 s** (`logs/09-acl-real-valkey-broker.log`), repetido sin fallos.

**Real:** un servidor Valkey 9 (`valkey/valkey:9-alpine`) en un contenedor desechable, solo TLS, con un usuario ACL `paperless_acl` limitado a `lab7.*` y un administrador para observar; los certificados y las contraseñas se generan en cada ejecución, se guardan en un directorio temporal y no se versionan; el publicador (`OcrPublisher`), el transporte (`ValkeyTransport`) y el consumidor (`OutcomeConsumer`) reales de Paperless; la base de datos Django y el catálogo de contratos con sus vectores; las caídas reales del broker (`docker stop` y `docker start`). **Simulado:** el servicio OCR y la ACL .NET. La prueba escribe en el stream de resultados el vector `ocr-completed-valid` del catálogo con una conexión de administrador.

| ID | Caso | Qué comprueba en el broker real | Resultado |
| --- | --- | --- | --- |
| BR-01 | Solicitud válida y mapeo | La publicación se confirma y el stream de solicitudes contiene una sola entrada cuyo cuerpo es idéntico al contrato `events.v1.json`, con el `request_id` del intento. | Pasó |
| BR-02 | Resultado válido | El resultado se consume, se guarda un recibo con `request_id` y `causation_id` coherentes con la solicitud, `XPENDING` queda en 0 (confirmado) y una segunda lectura devuelve 0. | Pasó |
| BR-03 | Resultado duplicado | Dos entradas idénticas en el stream producen un único recibo lógico y ambas quedan confirmadas. | Pasó |
| BR-04 | Payload inválido | Un JSON malformado va al stream de mensajes muertos con la razón `MALFORMED_JSON`, sin su contenido; el original se confirma y el recibo de cuarentena no guarda el cuerpo. | Pasó |
| BR-05 | Consumidor que cae sin confirmar | Un primer consumidor lee la entrada y no la confirma (`XPENDING` = 1); otro consumidor la recupera tras `reclaim_after_ms` y queda un solo recibo. | Pasó |
| BR-06 | Caída del broker con un solo envío | El resultado es `exhausted`, el stream queda vacío tras reiniciar el broker y una nueva llamada a `publish` sigue en `exhausted`: la solicitud no se reenvía a ciegas. | Pasó |
| BR-07 | Caída del broker con política de reintentos | Con hasta 8 envíos y reinicio del broker a los 1,5 s, la publicación termina `confirmed`, con al menos 2 envíos y una sola entrada en el stream con el cuerpo exacto. | Pasó |

Extracto del registro (`logs/09-acl-real-valkey-broker.log`):

```text
test_br01_request_is_published_to_the_real_stream_with_the_exact_contract_body PASSED
test_br02_valid_outcome_is_consumed_stored_once_and_acknowledged PASSED
test_br03_duplicate_outcome_keeps_one_logical_receipt PASSED
test_br04_malformed_outcome_is_quarantined_to_the_real_dead_letter_stream PASSED
test_br05_unacknowledged_delivery_is_reclaimed_by_another_consumer PASSED
test_br06_outage_exhausts_a_single_send_and_is_never_resent_blindly PASSED
test_br07_retry_policy_publishes_once_the_broker_comes_back PASSED
============================== 7 passed in 15.34s ==============================
```

### 5.6 Estado real del stack local de integración

El repositorio `ocr-service` incluye un stack Docker local (`ocr-service/docker/local-compose.sh`, proyecto `sd6-ocr-local`) con Paperless (Django), ACL, servicio OCR, Keycloak, Valkey y PostgreSQL. Registro en `logs/10-docker-stack-state.txt` (estados, banderas y nombres de archivo; nunca contenido de claves ni de archivos `.env`).

**Punto de partida.** Con `local-compose.sh start` Paperless respondía, pero el servicio OCR se caía al arrancar y la ACL tenía G5 desactivado.

**Qué impedía el arranque y cómo se resolvió**, en el orden en que apareció cada causa:

| # | Causa observada | Resolución |
| --- | --- | --- |
| 1 | Activación parcial: G5, broker, trust y artifacts desactivados en el servicio y G5 desactivado en la ACL. | Recreación de `ocr-service` y `acl` con la superposición `compose.ocr-enabled.local.yaml`. |
| 2 | `Invalid G3 trust configuration`: no existían las claves privadas de firma del worker y de la ACL (`event-signing.pem`), que son entradas privadas del propietario. | Se generaron claves ES256 nuevas y un registro de confianza nuevo; la huella SHA-256 del registro se añadió a las variables `Trust__RegistrySha256` y `Acl__G5__Runtime__RegistryDigest` de los archivos de entorno privados. El registro anterior se respaldó. |
| 3 | El firmador rechaza una clave privada legible por grupo u otros, y un montaje de Windows muestra todo como `rwxrwxrwx`. | Nuevo override `compose.windows-trust.yaml`, que copia cada clave a un `tmpfs` con modo 0400 antes de arrancar, igual que el override de Windows que ya existía para PostgreSQL. El script `docker/lab7-local-compose.sh` reúne todos los archivos de composición. |
| 4 | La base `ocr` no existía: el volumen de PostgreSQL del 10 de noviembre contenía un clúster vacío (solo las tres bases de plantilla) cuya inicialización se había omitido, y el servicio caía con `OCR_STORAGE_REJECTED`. | `ocr-db` pasó a un volumen nuevo (`sd6-ocr-local_ocr-database-lab7`); su inicialización oficial creó la base `ocr` y los roles. El volumen anterior no se tocó. |
| 5 | Faltaba el esquema `ocr_service`, y el trabajo `ocr-migrate` falla si usa el rol del runtime (exige un rol distinto). La política `pg_hba.conf` solo admite al administrador por socket local y a `ocr_migrator` por TLS. | A `ocr_migrator` se le asignó, mediante el acceso local del administrador, una contraseña aleatoria que solo se usó para esta migración y no se guardó; el trabajo terminó con `OCR schema migration completed.` |

**Resultado.** Las nueve piezas del stack están levantadas: Paperless, Keycloak, las dos bases de Paperless y de Keycloak, los dos brokers, la base del OCR, la ACL con G5 activo y el servicio OCR, que permanece en ejecución sin errores en su registro. Paperless responde en `http://localhost:18000` (`/accounts/login/` devuelve 200 y la API sin credenciales devuelve 401).

**Comprobación de la carga de un documento.** Con un usuario de prueba (`lab7-test`) se subió por la API un PDF sintético: la respuesta fue 200, la tarea terminó con éxito y Paperless creó el documento. Sin embargo, **el documento lo procesó el parser legado** (`pdftotext`) y los registros de la ACL y del servicio OCR no muestran actividad: el servicio OCR no fue invocado.

**Causa.** La imagen de Paperless del stack (`sd6-ocr-local/django:local`, construida el 10 de noviembre) no contiene el código de integración OCR: no tiene ningún módulo `ocr_*` en `documents/` y su última migración es la `0026`, mientras que el código del repositorio (`sprint-1`, `1397ba0`) incluye esos módulos y las migraciones `0027` a `0029`. Con esa imagen las variables de entorno de la integración no tienen efecto, y el flujo de extremo a extremo no se puede ejecutar aunque el servicio OCR y la ACL estén en marcha.

**Lo que queda por hacer.** Reconstruir la imagen de Paperless desde el código actual, aplicar las migraciones `0027` a `0029` a la base de Paperless del stack (el paso de expand de la sección 6, reversible con `migrate documents 0026_alter_document_archive_checksum_and_more`) y repetir la carga con un PDF escaneado, admitiendo el documento en la cohorte de la integración. Esto no se ejecutó.

Las claves de confianza, la huella y la contraseña de migración son de un entorno local desechable; no deben reutilizarse fuera de él.

### 5.7 Pruebas de la ACL (.NET): mapeo y esquema moderno ↔ legado

Esta es la parte del laboratorio sobre **validar esquema y mapeo de payloads entre el sistema moderno y el legado**. La ACL (`paperless-ngx/PaperlessAcl`) es la capa anticorrupción que traduce entre el modelo legado de Paperless y los eventos del servicio OCR.

Comando: `dotnet test tests/PaperlessAcl.Tests/PaperlessAcl.Tests.csproj --filter "FullyQualifiedName!~Integration"`. Entorno de referencia: contenedor Linux `mcr.microsoft.com/dotnet/sdk:10.0.402`, sobre una copia de los fuentes (con el catálogo de contratos de 5.1 y el proyecto hermano de `ocr-service` montados de solo lectura). Resultado real del 15 de noviembre de 2026: **330 pasaron, 0 fallaron** (`logs/11-acl-dotnet-tests.log`). Una primera ejecución en Windows dio 326 correctas y 4 fallidas; las 4 son del entorno (una prueba arranca `/usr/bin/false`) y no se repitieron en Linux.

**Real:** el código real de la ACL y sus contratos versionados. **Simulado:** el servicio OCR y el almacén de trabajos (las pruebas usan dobles `MockOcrServiceClient` y almacén en memoria); no hay broker ni red. Esta capa prueba el mapeo y el esquema; el transporte con un broker real está en 5.5.

| Caso del laboratorio | Pruebas (clase y nombre) | Qué comprueban |
| --- | --- | --- |
| Solicitud válida y mapeo de campos hacia el contrato | `MappingTests` (10): `NormalizeMode_RemapsLegacyModes` (por ejemplo, `skip` y `skip_noarchive` pasan a `auto`; `force`, `redo`, `off` se conservan), `ToOptionsSnapshot_AppliesDefaults`, `BuildInputObjectKey_UsesJobPrefix`, `ResolveTrigger_UsesReprocessWhenDocumentIdExists` | La traducción del modelo legado (modos y opciones OCR de Paperless) al contrato moderno, con valores por defecto y la clave de objeto por trabajo. |
| Esquema de los payloads | `ContractTests` (2): `DocumentReceivedExample_MatchesV1Models`, `OcrCompletedExample_MatchesV1Models`; además `G5RequestPreparationTests` (34) y `G5ResultMaterializerTests` (29) | Los ejemplos de los contratos `document-received.v1` y `ocr-completed.v1` encajan en los modelos de la ACL; la preparación de solicitudes y la materialización de resultados G5 validan su forma. |
| Resultado válido y traducción al modelo legado | `HappyPathTests` (2): `ProcessDocumentAsync_ReturnsTranslatedLegacyResult`, `ProcessDocumentAsync_UploadsInputAndCleansUpOnSuccess` | El resultado del servicio se traduce al resultado que espera el legado y se limpian los objetos temporales. |
| Payload inválido | `IdempotencyTests.CompletionWithoutOutcome_IsRejectedAsInvalid`, `FailureAndTimeoutTests.AnnouncedArchiveWithoutBytes_ReturnsArchiveMissing`; `G5ConnectorTests` (43), entre ellas el rechazo de formas de operación inválidas | Un resultado incompleto o con archivo anunciado sin bytes se rechaza con un error tipado. |
| Evento duplicado | `IdempotencyTests.RedeliveredCompletion_IsRejectedAsDuplicate` | Una finalización reentregada se rechaza como duplicado. |
| Falla de servicio y reintentos acotados | `FailureAndTimeoutTests` (4): `ThrowingService_ReturnsServiceUnavailable`, `SlowService_ReturnsTimeoutAfterBoundedRetries`, `FailedOutcome_MapsToTypedFailure` | Un servicio caído o lento produce un fallo controlado y tipado tras reintentos acotados; un resultado fallido se traduce a un fallo tipado. |

Extracto del registro:

```text
# environment: Docker image mcr.microsoft.com/dotnet/sdk:10.0.402 (Linux), working on a copy of the sources
Passed!  - Failed:     0, Passed:   330, Skipped:     0, Total:   330, Duration: 5 s - PaperlessAcl.Tests.dll (net10.0)
MappingTests: 10   ContractTests: 2   IdempotencyTests: 2   FailureAndTimeoutTests: 4   HappyPathTests: 2
```

El resto de las 330 pruebas (`Configuration*`, `G5*`, `G4IntakeTests`, `HistoricalHostingTests`) cubren la configuración, el conector G5, la admisión y el hosting histórico, y también pasaron. La carpeta `tests/PaperlessAcl.Tests/Integration` queda fuera de esta ejecución y no se evaluó.

## 6. Actividad #2 - Estrategia de migración de datos (OCR)

**Estado:** estrategia diseñada a partir del código y de los documentos del equipo; sus mecánicas se ensayaron con datos sintéticos desechables (sección 7.5). **No se migró ningún dato real y no se ejecutó el servicio OCR real.** Las partes de la estrategia que dependen de él están marcadas como no ensayadas. La estrategia es una propuesta que el equipo debe validar.

### 6.1 Alcance, datos y estrategia elegida

| Elemento | Definición |
| --- | --- |
| Qué se migra | El resultado OCR de los documentos ya existentes de Paperless que sean elegibles (PDF e imágenes escaneadas, el alcance rasterizado definido en el [laboratorio 3](lab03-dreamTeam.md)). Por documento cambian: `Document.content`, `archive_filename`, `archive_checksum`, el PDF de archivo y la miniatura. La entrada del índice de búsqueda se actualiza como derivado. |
| Qué NO se migra ni se toca | Los archivos originales y su `checksum`, los metadatos, los permisos, el propietario, las etiquetas y los demás documentos (Tika, Gotenberg y formatos Office permanecen en el monolito). |
| Fuente de verdad | La base de datos y los medios de Paperless. El servicio OCR no escribe en la base de datos Django (laboratorio 3); Paperless aplica el resultado dentro de su transacción. El índice de búsqueda es derivado y reconstruible. |
| Estructuras nuevas | Seis tablas del libro de registro OCR creadas por las migraciones `0027_ocr_delivery_receipts`, `0028_ocr_application_coordination` y `0029_ocr_g4_intake`: `OcrDeliveryAttempt`, `OcrDeliveryReceipt`, `OcrMutation`, `OcrMutationTarget`, `OcrApplication` y `OcrIntake`. Las tres migraciones solo contienen `CreateModel`: no modifican ni eliminan columnas existentes. |
| Estrategia principal | **Expand, migrate, contract**, sobre el enrutamiento gradual Strangler Fig ya definido en el laboratorio 3. |
| Por qué no dual-write | El servicio OCR no persiste en la base de Paperless: no hay dos almacenes que mantener sincronizados. Un dual-write duplicaría la escritura de `content` sin beneficio y complicaría la reversión. |
| Cómo conviven las rutas | Con las variables de entorno sin definir (los booleanos se leen como falso salvo que se activen) el OCR legado procesa todo. La ruta nueva solo actúa sobre documentos admitidos explícitamente. Variables presentes en `paperless/settings/__init__.py`: `OCR_SERVICE_MICROSERVICE`, `PAPERLESS_OCR_G1_ENABLED`, `PAPERLESS_OCR_I7_APPLICATION_ENABLED` y `PAPERLESS_OCR_I7_DOCUMENT_IDS` (lista de documentos admitidos). Activar la aplicación sin la coordinación G1 hace que Django falle al arrancar con `ImproperlyConfigured`. |

### 6.2 Fases

| Fase | Qué se hace | Mecanismo real del repositorio | Ensayado |
| --- | --- | --- | --- |
| 0. Preparación | Respaldo comprobable y línea base: conteos, `checksum` de originales, `archive_checksum`, texto actual. Banderas apagadas. | `manage.py document_exporter` (existe) y copia de la base y de los medios. | No (el respaldo se simuló con una instantánea dentro de la prueba, ver MIG-05) |
| 1. Expand | Aplicar las migraciones 0027 a 0029. Aditivas y reversibles. | `manage.py migrate documents 0029_ocr_g4_intake` | **Sí** (MIG-01), incluida la reversa a `0026` y la reaplicación |
| 2. Migrate (backfill) | Por documento y en lotes: registrar la solicitud, obtener y comprobar el resultado, aplicarlo. Un fallo no detiene el lote. | `register_application`, `stage_materialized_result` y la tarea `update_document_content_maybe_archive_file(ocr_application_id=...)`; por línea de comandos, `manage.py ocr_reprocess_apply --request-id <uuid>`. | **Sí**, con resultados sintéticos del servicio (MIG-02, MIG-03) |
| 3. Verificación | Comprobaciones de 6.4 después de cada lote. Antes de aplicar: comparar el resultado del servicio con el del OCR legado. | Función `verify()` del ensayo; `manage.py ocr_compare --request-id --reference --catalog` (existe). | Parcial: `verify()` sí; `ocr_compare` no (requiere el servicio) |
| 4. Cutover | Habilitar la aplicación para la cohorte aprobada y ampliarla por incrementos. Parar ante los criterios de 7.3. | Variables de 6.1 y `manage.py ocr_reconcile application-freeze/unfreeze` | Parcial: pausa y reanudación sí (MIG-04); conmutación real de banderas no |
| 5. Contract | Retirar la ruta OCR legada y las banderas solo tras vencer la ventana de reversión y cumplirse los criterios. El expand no se revierte: las tablas del libro de registro se conservan como trazabilidad. | Cambio de código y configuración posterior | No |

### 6.3 Idempotencia y backfill

Mecanismos presentes en el código (`ocr_coordination_models.py`, `ocr_application.py`):

- **Clave de idempotencia:** `OcrApplication` usa el `request_id` como clave primaria, `origin_reference` es único y existe una restricción única `(target, generation)`.
- **Enlace con la entrada:** `stage_materialized_result` rechaza un resultado cuyo `request_id`, `generation` o `input_digest` (checksum de la entrada) no coincida con la solicitud (`I7_RESULT_BINDING`).
- **Máquina de estados:** `waiting`, `ready`, `applying`, `applied`, `superseded`, `authorization_denied`, `quarantined`, `outcome_unknown` y `recovery_required`.
- **Repetición segura:** si la aplicación ya está en `applied`, la tarea no hace nada. Si está en un estado de fallo, se rechaza con `I7_APPLICATION_NOT_READY` y no se reintenta a ciegas; la recuperación exige una acción de operador con `ocr_reconcile`.
- **Selección y orden del backfill (propuesta):** documentos elegibles ordenados por identificador, en lotes, registrando por documento la solicitud y su estado. Los cambios concurrentes los protege el bloqueo de propiedad de la coordinación (`OcrMutationTarget`); su comportamiento bajo carga concurrente **no se ensayó**.

Comportamiento observado en el ensayo: ejecutar el mismo lote dos veces no cambia ningún dato; un fallo deja el documento intacto y la aplicación en `recovery_required`; un nuevo intento del lote rechaza ese documento y respeta los demás (7.5).

### 6.4 Verificación y consistencia

| Comprobación | Cómo | Implementada en el ensayo |
| --- | --- | --- |
| Número de documentos | `Document.objects.count()` antes y después. | Sí |
| Originales intactos | SHA-256 del archivo original antes y después. | Sí |
| Texto migrado | `content` es igual al texto del resultado del servicio. | Sí |
| PDF de archivo coherente | `archive_checksum` coincide con el SHA-256 del PDF en disco. | Sí |
| Estado de las solicitudes | Todas en `applied`; las demás, listadas para el operador. | Sí |
| Columnas heredadas | Resumen SHA-256 de `pk`, `title`, `content`, `checksum` y `archive_checksum` antes de expandir y después de expandir y revertir. | Sí |
| Índice de búsqueda | Cada documento migrado aparece al buscar su texto nuevo. | No (la prueba usa un doble del índice en el ensayo); existe una prueba del repositorio con el índice real (5.2) |
| Permisos y propietario | `owner` y permisos idénticos antes y después. | No |
| Equivalencia con el OCR legado | `ocr_compare` por documento. | No (requiere el servicio OCR) |

### 6.5 Criterios de aceptación

La migración de una cohorte se acepta solo si se cumplen todos:

1. Cero documentos perdidos o duplicados, y cero originales modificados.
2. Todo documento aplicado cumple las comprobaciones de 6.4 (texto, `archive_checksum`, estado `applied`).
3. Una segunda ejecución del backfill no cambia ningún dato.
4. Todo documento fallido queda sin cambios, con su solicitud retenida y visible para el operador.
5. El rollback de la cohorte restaura exactamente la instantánea previa y una repetición posterior no la sobrescribe.
6. Las métricas de calidad del laboratorio 3 (consistencia de resultados frente al legado, tasa de fallback, antigüedad de trabajos pendientes) están dentro de los umbrales acordados. Esos umbrales son objetivos de diseño y no se midieron aquí.

### 6.6 Riesgos y mitigaciones

| Riesgo | Mitigación | Estado del control |
| --- | --- | --- |
| Pérdida o alteración de contenido por un lote defectuoso | Respaldo previo, instantánea por documento, lotes pequeños y parada ante el primer criterio incumplido. | Instantánea y restauración ensayadas con datos sintéticos; respaldo real no ensayado |
| Aplicación duplicada o tardía de un resultado | Clave idempotente, estado `applied` y restricción `(target, generation)`. | Ensayado (MIG-02, MIG-05) |
| Falla a mitad de lote | Aislamiento por documento, estado `recovery_required` y `ocr_reconcile`. | Ensayado con una falla inducida (MIG-03); la recuperación posterior del documento fallido no se ensayó |
| Archivo y base de datos inconsistentes | Checksum del PDF comprobado contra el archivo y escritura dentro de la transacción de Paperless. | Comprobado en el ensayo (MIG-02) |
| Resultado distinto del OCR legado | `ocr_compare` y ejecución en sombra antes de aplicar. | No ensayado |
| Reversión incompleta | Tres niveles (6.7) y verificación posterior. | Niveles 1, 2 y 3 ensayados por separado |
| Exposición de documentos o permisos | Credenciales separadas, permisos mínimos y comprobación de `owner` y permisos antes y después. | No ensayado |

### 6.7 Reversión

| Nivel | Cuándo | Acción | Ensayado |
| --- | --- | --- | --- |
| 1. Detener trabajo nuevo | Ante cualquier criterio de parada | Apagar las banderas y congelar la admisión (`ocr_reconcile application-freeze`) | Sí, congelar y reanudar (MIG-04) |
| 2. Revertir datos | Resultado incorrecto o inconsistente | Restaurar `content`, `archive_checksum`, `archive_filename`, PDF de archivo y miniatura desde el respaldo o la instantánea; conservar las filas `OcrApplication` como evidencia. Una repetición posterior no las vuelve a aplicar porque están en `applied`; para migrar de nuevo ese documento se necesita una nueva solicitud con otra generación, lo cual **no se ensayó**. | Sí, con instantánea en la prueba (MIG-05) |
| 3. Revertir el esquema | Solo si no se necesita el libro de registro | `manage.py migrate documents 0026_alter_document_archive_checksum_and_more`. Elimina las seis tablas OCR y su trazabilidad: exportar antes lo que deba conservarse. | Sí (MIG-01), con datos heredados intactos |

### 6.8 Límites de esta estrategia

- El servicio OCR real, el broker y el almacén de trabajos PostgreSQL del servicio (`OcrService.Database.Migrate`) no se ensayaron.
- Los resultados del servicio son sintéticos; no se evalúa la calidad del OCR.
- La cohorte del ensayo es de 5 documentos; no se midieron tiempos, volúmenes ni concurrencia, por lo que el tamaño de lote y la ventana son propuestas a calibrar.
- Se probó SQLite; PostgreSQL no.

## 7. Actividad #2 - Runbook, consistencia y rollback

### 7.1 Roles (por asignar)

Operador de migración (ejecuta los pasos), aprobador de datos (autoriza continuar o revertir) y observador (revisa métricas y registros). Los nombres los define el equipo; este documento no los asigna.

### 7.2 Ventanas y límites (propuesta, sin medición)

Ejecutar en una ventana de baja actividad, con la admisión de trabajo nuevo congelada. Lotes pequeños al inicio (el ensayo usó 5 documentos) y ampliación por incrementos solo tras cumplir 6.5. Los tamaños y duraciones definitivos requieren medirlos con el servicio real.

### 7.3 Criterios de parada y reversión

Detener y pasar a 6.7 ante cualquiera de estos hechos: un original modificado; un `archive_checksum` distinto del archivo; un documento con contenido que no es el del resultado; una solicitud en `recovery_required` que el operador no pueda resolver; una segunda ejecución que cambie datos; o la pérdida de un documento.

### 7.4 Runbook paso a paso

Los comandos se ejecutan desde `paperless-ngx/src`. La columna final indica si el paso se ensayó.

| Paso | Acción | Verificación | Ensayado |
| --- | --- | --- | --- |
| 1 | Confirmar rama y commit desplegados, banderas apagadas y `manage.py showmigrations documents`. | Migraciones hasta `0026` aplicadas y `0027` a `0029` pendientes. | No |
| 2 | Respaldo: base de datos (copia de SQLite o `pg_dump`), carpeta de medios y `manage.py document_exporter <destino>`. | El respaldo se puede abrir y sus conteos coinciden. | No |
| 3 | Registrar la línea base: conteo de documentos, SHA-256 de originales, `archive_checksum` y resumen de columnas heredadas. | Valores guardados. | Parcial: se ensayó con funciones auxiliares de la prueba (`snapshot`, `legacy_row_digest`); no existe un comando de operador. |
| 4 | Expand: `manage.py migrate documents 0029_ocr_g4_intake`. | Seis tablas nuevas; resumen de columnas heredadas idéntico. | Sí (MIG-01), con el ejecutor de migraciones de Django |
| 5 | Registrar las solicitudes del lote y preparar sus resultados (`register_application` y `stage_materialized_result`). | Cada solicitud en `ready`; ningún documento cambió todavía. | Parcial: solo se ensayó con funciones de Python dentro de la prueba (MIG-02); no hay comando de operador para este paso. |
| 6 | Ejecución en sombra: `manage.py ocr_compare --request-id <uuid> --reference <archivo> --catalog <ruta>`. Requiere el conector G5 configurado con la comparación habilitada; si no, falla con `COMPARISON_DISABLED`. | Informe de comparación sin diferencias críticas. | No (requiere el servicio) |
| 7 | Backfill de un lote: por documento, aplicar con `manage.py ocr_reprocess_apply --request-id <uuid>`. Registrar los que fallen y seguir. | Estados `applied`; los fallidos, listados. | Sí, con la tarea equivalente (MIG-02, MIG-03); el comando en sí no se ejecutó |
| 8 | Verificar el lote con las comprobaciones de 6.4. | Sin violaciones. | Sí (MIG-02) |
| 9 | Repetir el backfill del mismo lote. | Ningún dato cambia. | Sí (MIG-02) |
| 10 | Revisar los fallidos: `manage.py ocr_reconcile application-inspect <document_id>`. Para una solicitud en `recovery_required`: `application-resolve <request_id> --owner-token <uuid> --disposition confirm_complete\|abandon_before_effects --operator-user <id> --reference <ref>`. `application-retry` solo aplica a solicitudes en `waiting`, `ready` u `outcome_unknown` con el dueño detenido. | Cada fallido resuelto o retenido de forma explícita. | Solo `application-inspect` (MIG-03) |
| 11 | Parada de emergencia o pausa de un documento: `manage.py ocr_reconcile application-freeze <document_id>`. Mientras esté congelado, registrar una solicitud nueva falla con `G1_ADMISSION_FROZEN` (por eso se congela después de registrar las solicitudes del lote, o solo como parada). Reanudar con `application-unfreeze <document_id> --operator-user <id> --reference <ref>`. | `admission_frozen` verdadero y luego falso; tras reanudar se admite una solicitud nueva. | Sí (MIG-04) |
| 12 | Si se cumple un criterio de 7.3: nivel 1 y nivel 2 de 6.7, reconstruir el índice con `manage.py document_index reindex` y verificar contra la línea base. | Datos idénticos a la línea base e índice coherente. | Parcial: la restauración se ensayó con una instantánea y escrituras directas dentro de la prueba (MIG-05), sin comando de operador; la reconstrucción del índice no se ejecutó. |
| 13 | Contract: retirar la ruta legada solo tras la ventana de reversión. | Criterios de 6.5 sostenidos. | No |

Condiciones de activación que el runbook no repite entera: la lista de variables de 6.1 no es exhaustiva. Activar la aplicación exige además el conector G5 habilitado (`PAPERLESS_OCR_G5_CONNECTOR_ENABLED`), identificadores de documento positivos y, salvo perfil general, los resúmenes de entrada sintéticos; la bandera de la ACL debe estar apagada (`paperless/settings/__init__.py`, alrededor de las líneas 954 a 1050). Si `OCR_SERVICE_MICROSERVICE` está definida, `PAPERLESS_OCR_I7_APPLICATION_ENABLED` se ignora y la activación se deriva del perfil general o de la lista de documentos.

### 7.5 Ensayo ejecutado

Archivo: `src/documents/tests/test_ocr_data_migration_rehearsal.py` (nuevo, commit `a9b66b3` de la rama `lab-7-integration-test`), 5 pruebas. Comando: `pytest documents/tests/test_ocr_data_migration_rehearsal.py -v`. Resultado real del 15 de noviembre de 2026, `paperless-ngx` `sprint-1` en `1397ba0`: **5 passed en 12,77 s** (`logs/07-activity2-rehearsal.log`).

**Real:** migraciones de Django aplicadas y revertidas con `MigrationExecutor`; la ruta de aplicación OCR de Paperless (`register_application`, almacén de recibos, `stage_materialized_result` y la tarea `update_document_content_maybe_archive_file`); el comando `ocr_reconcile`; la base de datos SQLite y los archivos en directorios temporales. **Simulado:** el resultado del servicio OCR (texto y PDF sintéticos por documento), el índice de búsqueda y la generación de miniaturas (dobles compartidos con las pruebas existentes), y el respaldo (instantánea dentro de la prueba).

| ID | Qué ensaya | Qué comprueba | Resultado |
| --- | --- | --- | --- |
| MIG-01 | Expand y su reversa | Desde `0026` se crean 3 documentos heredados y se anota su resumen. Tras migrar a `0029` aparecen las 6 tablas y el resumen no cambia. Tras volver a `0026` las tablas desaparecen y el resumen sigue igual. Tras reaplicar, las tablas vuelven. | Pasó |
| MIG-02 | Dry run, backfill, verificación e idempotencia | 5 documentos. Tras preparar los resultados ningún documento cambió y las 5 solicitudes están en `ready`. Tras el backfill, 5 en `applied` y `verify()` sin violaciones (originales intactos, texto del servicio, `archive_checksum` igual al archivo). Un segundo backfill no cambia nada ni crea solicitudes. | Pasó |
| MIG-03 | Falla a mitad del lote | Se induce un error al generar la miniatura del tercer documento. Los otros 4 se aplican y verifican; el fallido queda intacto con su solicitud en `recovery_required`. Repetir el lote rechaza solo al fallido con `I7_APPLICATION_NOT_READY` y no altera a los demás. `application-inspect` lista la solicitud retenida. | Pasó |
| MIG-04 | Pausa y reanudación | `application-freeze` marca la admisión como congelada y una nueva solicitud se rechaza con `G1_ADMISSION_FROZEN`; `application-unfreeze` la restaura y una solicitud nueva vuelve a admitirse (queda en `ready`). | Pasó |
| MIG-05 | Rollback de datos | Tras un backfill completo se restauran contenido, checksum, nombre y archivos (PDF de archivo y miniatura) desde la instantánea previa; el estado queda idéntico a la línea base. Repetir el backfill después no vuelve a aplicar los resultados. | Pasó |

Extracto del registro (`logs/07-activity2-rehearsal.log`):

```text
# repo: paperless-ngx  branch: sprint-1  base commit: 1397ba0  (tests are uncommitted local files)
collected 5 items
test_expand_is_additive_and_its_rollback_restores_the_legacy_schema PASSED [ 20%]
test_backfill_applies_the_outcome_once_and_a_rerun_changes_nothing PASSED [ 40%]
test_failure_mid_batch_is_isolated_held_for_the_operator_and_not_retried_blindly PASSED [ 60%]
test_freeze_stops_new_admission_and_unfreeze_restores_it PASSED [ 80%]
test_rollback_restores_content_and_archive_and_a_rerun_does_not_reapply PASSED [100%]
============================== 5 passed in 12.77s ==============================
```

Ejemplo de la verificación (`verify()` del ensayo, recortado):

```python
for document in documents:
    after = snapshot(document)
    if after.original_sha != before[document.pk].original_sha:
        problems.append(f"{document.pk}: original file changed")
    if after.archive_checksum != sha256(after.archive_bytes):
        problems.append(f"{document.pk}: archive checksum does not match file")
    if after.content != service_text(document):
        problems.append(f"{document.pk}: content is not the service text")
```

No hay capturas de pantalla de este ensayo: se ejecuta por línea de comandos y su evidencia es el registro anterior. Para obtener una captura de terminal original, ejecutar el comando en una terminal y capturarla con el sistema operativo.

### 7.6 Lista de verificación

- [x] Definir datos de muestra y respaldo o reconstrucción comprobable. *(Datos sintéticos que la propia prueba reconstruye; la instantánea es interna a la prueba. Un respaldo real con `document_exporter` o `pg_dump` no se ensayó.)*
- [x] Preparar entorno aislado y registrar versiones. *(Sección 4.2.)*
- [x] Ejecutar backfill y repetirlo para comprobar idempotencia. *(Con resultados sintéticos del servicio; MIG-02.)*
- [x] Comparar origen y destino con los criterios propuestos en 6.5 (aún no acordados por el equipo). *(Comprobaciones marcadas "Sí" en 6.4; faltan índice real, permisos y `ocr_compare`.)*
- [ ] Simular cutover y una falla relevante. *(La falla relevante sí, MIG-03; la conmutación real de banderas y el cutover con el servicio, no.)*
- [ ] Ensayar rollback y comprobar integridad y disponibilidad posteriores. *(Parcial: niveles 1, 2 y 3 de 6.7 ensayados por separado con datos sintéticos y comprobación de integridad; no se comprobó la disponibilidad ni se ensayó un rollback tras un cutover con escrituras nuevas.)*
- [x] Registrar comandos, horas, resultados y evidencias sin exponer secretos.

**Runbook detallado y evidencia:** secciones 7.4 y 7.5. Pendiente: ejecución con el servicio OCR real y con PostgreSQL.

## 8. Matriz de ejecución y entrega

Las filas siguientes corresponden a las Actividades #1 y #2. Rama y commit de todas: `paperless-ngx`, rama `lab-7-integration-test` (parte de `sprint-1`, commit base `1397ba0`), commits listados en la sección 4.2. Los comandos están en las secciones 4.5, 5.3 y 7.5. Todas las capturas son originales y su procedencia está registrada en `images/lab07/README.md` (ver 8.1). Las filas de lo que ejecuten otras personas las completa quien lo ejecute.

| ID | Caso | Entorno / comando | Resultado real | Evidencia |
| --- | --- | --- | --- | --- |
| FB-01 | `GET /api/documents/` → 200 con esquema | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-02 | `GET /api/documents/{id}/` → 200 con esquema | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-03 | `POST /api/tags/` → 201 con esquema | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-04 | `POST post_document` → 200 (no 201) con esquema | Nivel B, pytest, broker simulado | Pasó | `logs/01-backend-http-contract.log` |
| FB-05 | `DELETE /api/tags/{id}/` → 204 sin cuerpo | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-06 | `DELETE /api/documents/{id}/` → 204 y luego 404 | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-07 | `POST /api/tags/` inválido → 400 | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-08 | `POST post_document` sin archivo → 400 | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-09, FB-09b | Sin credenciales y token inválido → 401 (6 ejecuciones) | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-10 | Recurso inexistente → 404 (2 ejecuciones) | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-11 | Sin permiso `add_document` → 403 (observado) | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| FB-12 | Error interno inducido → 500 seguro | Nivel B, pytest, fallo inducido en proceso | Pasó | `logs/01-backend-http-contract.log` |
| FB-13 | El validador detecta contratos rotos | Nivel B, pytest | Pasó | `logs/01-backend-http-contract.log` |
| NG-01 a NG-05 | Cliente Angular ante 200, 400, 401, 403 y 500 | Nivel A, jest, **respuestas simuladas** | Pasó (11 pruebas con las 3 existentes) | `logs/02-angular-simulated.log` |
| E2E-01 | UI real → `GET /api/documents/` → 200 | Nivel C, Playwright, **frontend y backend reales** | Pasó | `logs/03-e2e-real-stack.log`, Figura 1 |
| E2E-02 | UI real → `GET /api/documents/1/` → 200 | Nivel C | Pasó | `logs/03-e2e-real-stack.log`, Figura 2 |
| E2E-03 | UI real → documento inexistente → 404 | Nivel C | Pasó | `logs/03-e2e-real-stack.log` |
| E2E-04 | Sin credenciales → 401; con `Referer` de desarrollo → 200 | Nivel C | Pasó | `logs/03-e2e-real-stack.log` |
| E2E-05 | UI real: crear etiqueta (201) y eliminarla (204) | Nivel C | Pasó | `logs/03-e2e-real-stack.log`, Figura 3 |
| E2E-UP | Subida real de PDF contra la instancia e2e | Intento manual con `curl` | **Falló: 500 por falta de `unpaper` en el entorno**. No cuenta como prueba superada. | Sección 4.6, H5 |
| ACL-01 a ACL-05 | Solicitud, resultado, payload inválido, duplicados, falla y recuperación | Pytest no `live`, BD real, broker simulado (doble) | Pasó (448 + 64 pruebas en dos grupos; 1641 pasaron y 1 falló en la corrida amplia, explicada en 5.3) | `logs/04-acl-non-live.log`, `logs/05-acl-application-non-live.log`, `logs/08-acl-wide-non-live.log` |
| BR-01 a BR-07 | Solicitud, resultado, duplicado, payload inválido, consumidor caído y dos caídas del broker | Pytest `live`, **Valkey real en Docker con TLS y ACL**, Django y consumidor reales, **servicio OCR simulado** | Pasó (7 pruebas) | `logs/09-acl-real-valkey-broker.log`, sección 5.5 |
| ACL-NET | Mapeo y esquema moderno ↔ legado en la ACL, duplicados y fallas con reintentos acotados | `dotnet test` en contenedor Linux (.NET 10), ACL real, servicio y almacén simulados | Pasó (330 de 330) | `logs/11-acl-dotnet-tests.log`, sección 5.7 |
| STACK | Stack local Paperless, ACL y OCR: activación de G5, claves de confianza, volumen y esquema de la base del OCR, y comprobación de una carga de documento | Docker: `local-compose.sh start`, `lab7-local-compose.sh` (recreación de `ocr-service`, `acl` y `ocr-db`) y migración del esquema | Las nueve piezas arriba; **el servicio OCR corre sin errores**, pero la imagen de Paperless no tiene el código de integración y la carga se procesó con el parser legado | `logs/10-docker-stack-state.txt`, sección 5.6 |
| ACL-LIVE | Las 16 pruebas `live` del puente con servicio .NET real y las 8 de recuperación tras `SIGKILL` | No ejecutado | **No ejecutado** | Sección 5.4 |
| MIG-01 | Expand: migraciones 0027 a 0029, reversa a 0026 y reaplicación, con datos heredados intactos | Pytest, SQLite desechable, migraciones reales | Pasó | `logs/07-activity2-rehearsal.log` |
| MIG-02 | Dry run, backfill de 5 documentos, verificación e idempotencia | Pytest, ruta de aplicación OCR real, **resultados del servicio sintéticos** | Pasó | `logs/07-activity2-rehearsal.log` |
| MIG-03 | Falla a mitad del lote, aislamiento y retención para el operador | Igual que MIG-02, falla inducida | Pasó | `logs/07-activity2-rehearsal.log` |
| MIG-04 | Pausa y reanudación de la admisión (`ocr_reconcile`) | Igual que MIG-02 | Pasó | `logs/07-activity2-rehearsal.log` |
| MIG-05 | Rollback de datos desde instantánea y no reaplicación | Igual que MIG-02, **instantánea dentro de la prueba, no respaldo real** | Pasó | `logs/07-activity2-rehearsal.log` |
| MIG-LIVE | Backfill con el servicio OCR real, `ocr_compare`, PostgreSQL, respaldo real con `document_exporter` o `pg_dump`, rollback tras cutover con escrituras nuevas | No ejecutado | **No ejecutado** | Secciones 6.8 y 7.6 |

- [x] Endpoints críticos y estados HTTP aplicables probados con esquemas automáticos. *(Actividad #1, frontend ↔ backend: hecho para los seis endpoints de 4.3; falta la confirmación del equipo sobre qué endpoints son "críticos".)*
- [ ] Integración backend ↔ ACL probada en ambos sentidos con fallos inducidos. *(Parcial, a juicio del equipo: eventos de entrada y salida sobre un broker Valkey real con dos caídas reales y recuperación (5.5), y mapeo, esquema, duplicados y fallas con 330 pruebas .NET de la ACL (5.7). En ambas el servicio OCR y el almacén de trabajos son dobles y no hubo ejecución de extremo a extremo, aunque el servicio OCR real ya corre en el stack local; la imagen de Paperless del stack no contiene el código de integración (5.6). Marcar la casilla si el equipo acepta este alcance.)*
- [ ] Estrategia, backfill, consistencia, cutover y riesgos documentados. *(Estrategia, riesgos, backfill y consistencia: documentados y ensayados con datos sintéticos, secciones 6 y 7; cutover real con el servicio: pendiente.)*
- [ ] Rollback ensayado en datos de prueba y resultado registrado. *(Ensayado con datos sintéticos, MIG-01, MIG-04 y MIG-05; falta el ensayo con respaldo real y tras un cutover con escrituras nuevas. Pendiente de revisión del equipo.)*
- [ ] PDF único con objetivos, tareas, aceptación, ejemplos, matriz y evidencias.
- [ ] Enlace al repositorio y commit exacto de las pruebas incluidos en el PDF. *(Commits de la rama `lab-7-integration-test` en 4.2; falta publicar la rama para que el enlace funcione.)*
- [ ] Participación individual y reflexión registradas.

**Enlace al código de pruebas:** https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx (rama `lab-7-integration-test`, commits `4677424`, `732cd89`, `a9b66b3` y `ba3bd16`). Pendiente de publicar la rama.  
**Enlace al PDF final:** pendiente.

### 8.1 Procedencia de las evidencias

Las tres capturas son capturas originales hechas por Playwright (`page.screenshot`, opción `screenshot: 'on'` de `playwright.integration.config.ts`) de la aplicación Angular real conectada al backend Django real. No se editaron, recortaron, compusieron ni se generaron a partir de texto. Los registros son la salida real de cada comando con un encabezado de reproducibilidad y con rutas y usuarios locales sustituidos. `images/lab07/README.md` lista, por cada archivo, el comando, la fecha y su SHA-256. No existen capturas de terminal: la evidencia de los comandos son los registros de texto.

## 9. Reflexión y pendientes

### Aprendizajes clave

- **Separar lo real de lo simulado cambia lo que una prueba demuestra.** Una prueba con `HttpTestingController` o con un cliente de broker simulado valida el comportamiento del cliente, no la comunicación. Por eso las pruebas se organizaron por nivel y cada una declara sus dependencias reales y simuladas.
- **La validación automática de esquemas encuentra diferencias que la lectura no ve.** Al comparar cada respuesta con el esquema OpenAPI que publica el backend aparecieron tres diferencias (`permissions`, `root_document` y `document_count`). Se documentan como desviaciones conocidas y explícitas, y la prueba falla si dejan de ocurrir.
- **Los códigos HTTP reales no siempre son los esperados.** La carga de documentos responde 200 y no 201, porque el documento aún no existe al responder; el anónimo recibe 401 y el usuario sin permiso, 403.
- **La idempotencia y la recuperación están en el diseño de la aplicación del resultado OCR.** Una solicitud ya aplicada no se vuelve a aplicar, y una fallida queda retenida para el operador en lugar de reintentarse a ciegas. El broker real confirmó el mismo criterio: tras una caída con un solo envío disponible la publicación queda agotada y no se reenvía.
- **La activación parcial se rechaza al arrancar.** El servicio OCR no arranca con banderas incoherentes, sin su clave de firma, con una clave legible por otros ni sin el esquema de su base. Cada causa apareció por separado y obligó a resolverla, lo que evita un estado a medias en el stack.

### Pendientes

| Pendiente | Motivo | Qué haría falta |
| --- | --- | --- |
| Carga de un documento de extremo a extremo con el servicio OCR real | El stack está levantado (5.6), pero la imagen de Paperless es anterior al código de integración (sin módulos `ocr_*` ni migraciones 0027 a 0029) | Reconstruir la imagen desde `sprint-1`, aplicar las migraciones 0027 a 0029 a la base del stack, admitir un PDF escaneado en la cohorte y ejecutar la carga |
| Las 16 pruebas `live` del puente y las 8 de recuperación tras `SIGKILL` | Falta el ejecutor `tests/run_ocr_integration.py`, que no existe en el repositorio | Localizarlo o recrearlo, con Valkey con varios usuarios ACL, PostgreSQL y el host .NET sintético |
| Migración con el servicio OCR real, `ocr_compare`, PostgreSQL y respaldo real | El ensayo usó resultados sintéticos, SQLite y una instantánea dentro de la prueba | Repetir el ensayo con el stack completo |
| Capturas de terminal | Las capturas incluidas son de la interfaz real; la evidencia de los comandos son registros de texto | Capturar la terminal con el sistema operativo, sin editarla, y registrarla en `images/lab07/README.md` |
| Publicación de la rama `lab-7-integration-test` | Los commits están solo en el repositorio local | Hacer `push` y comprobar que el enlace del código apunta a ella |

### Participación individual

Cada integrante registra aquí su participación y su reflexión.

- **Cristian Galeano:** pendiente.
- **Catriel Pereira:** pendiente.
- **Alex Mamani:** pendiente.
- **Emanuel Gamarra:** pendiente.

## Recursos

- Código de las pruebas: https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx, rama `lab-7-integration-test` (commits `4677424`, `732cd89`, `a9b66b3` y `ba3bd16`; pendiente de publicar).
- Evidencias y su procedencia: [images/lab07/README.md](images/lab07/README.md).
- Laboratorios previos: [laboratorio 3](lab03-dreamTeam.md) (ACL y Strangler Fig), [laboratorio 4](lab04-dreamTeam.md) (componentes C3), [laboratorio 5](lab05-dreamTeam.md) (interacciones) y [laboratorio 6](lab06-dreamTeam.md) (búsqueda).
- PDF final: pendiente.
