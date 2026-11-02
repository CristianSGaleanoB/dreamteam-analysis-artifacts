# Software Development 6 — Laboratory 5

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Orquestación y coreografía de la ingesta en Paperless-ngx  
**Fecha:** 1 de noviembre, 2026

Este laboratorio separa el flujo legado verificable de la arquitectura objetivo: el upload actual está coordinado por el monolito; la coreografía propuesta requiere mensajería asíncrona que la PoC todavía no demuestra.

## Objetivos

- Identificar y justificar el uso de orquestación y coreografía en el Capstone.
- Analizar el flujo de carga de documentos entre el sistema legacy y el sistema modernizado.
- Representar visualmente las interacciones entre servicios en ambos contextos (legacy vs. modern).

## Entrega 1: Análisis de Orquestación vs. Coreografía

### Conclusión arquitectónica

El flujo de upload actual es principalmente **orquestado**. `PostDocumentView` recibe el multipart, deja el archivo en `SCRATCH_DIR` y encola `consume_file`; ese task selecciona y ejecuta la cadena de plugins. El `ConsumerPlugin` conduce el parseo/OCR local, la persistencia y la señal de finalización. El worker, por tanto, conserva el control del orden y del estado de la ingesta.

Las señales de Django aportan reacciones internas desacopladas, por ejemplo actualizar Tantivy después de `document_consumption_finished`, pero no convierten el proceso en coreografía distribuida: no hay eventos de dominio intercambiados entre servicios autónomos ni un broker de eventos para `DocumentReceived` y `OcrCompleted`.

### Estado actual y diseño objetivo

| Perspectiva | Estado actual verificable | Diseño objetivo analizado |
| --- | --- | --- |
| Inicio y control de la ingesta | `PostDocumentView` prepara el archivo local y `consume_file` coordina plugins y consumo. | `TaskCoordinator` / `consume_file` mantiene el gobierno de la ingesta dentro del monolito. |
| OCR | Parser y OCR se ejecutan localmente desde el worker. | `OcrAcl` traduce el modelo legado, aplica reintentos y timeout; el `Ocr Job Coordinator` gobierna un job dentro del servicio OCR. |
| Comunicación entre límites | Celery usa Valkey; `ProgressManager` / `BaseStatusManager` entrega estado al grupo `status_updates` de la capa Channels y el navegador lo recibe por WebSocket. Los efectos posteriores usan señales Django internas. | La coreografía se expresa con `DocumentReceived` y `OcrCompleted` mediante un broker; las señales Django permanecen para efectos internos. |
| Evidencia de la PoC | No corresponde al runtime legado. | La PoC llama de forma síncrona a `MockOcrService`. No prueba coreografía real: broker, MinIO, Keycloak y OCR real no están implementados por esa evidencia. |

### Comparación de decisiones

| Decisión | Controlador del flujo | Comunicación | Fortaleza | Tradeoff | Evidencia |
| --- | --- | --- | --- | --- | --- |
| Upload legado orquestado | `PostDocumentView` inicia; `consume_file` y sus plugins ordenan la ingesta. | HTTP multipart, staging local, Celery/Valkey, `ProgressManager` hacia Channels y señales. | Orden, permisos y persistencia quedan trazables en un único flujo. | El worker concentra coordinación y dependencias de infraestructura local. | Código legado referenciado abajo y vista `legacy_upload_sequence`. |
| Orquestación objetivo del límite OCR | `TaskCoordinator` conserva el flujo; `OcrAcl` traduce, reintenta y aplica timeout; `Ocr Job Coordinator` controla un job OCR. | Llamadas internas en el monolito y contratos del límite OCR. | Protege el dominio Django y conserva el control de aplicación del resultado. | Añade una capa de adaptación y gestión explícita de estados. | Diseño C4 y PoC de ACL; no evidencia de despliegue distribuido. |
| Coreografía objetivo entre servicios | Ningún coordinador central gobierna el intercambio entre límites; cada participante reacciona a su evento. | `DocumentReceived` y `OcrCompleted` a través de broker; señales Django solo para efectos internos. | Reduce acoplamiento temporal entre monolito y OCR. | Exige contratos, idempotencia, observabilidad y consistencia eventual. | La PoC usa `MockOcrService` síncrono, por lo que no valida esta alternativa. |

## Entrega 2: Diagrama de interacción – Subida al Legacy

### Secuencia dinámica: upload legado

![Secuencia dinámica del upload legado](../architecture/images/legacy_upload_sequence.png)

La vista LikeC4 [`legacy_upload_sequence`](../architecture/model.c4) muestra únicamente participantes existentes en el flujo legado: usuario, Angular UI, `PostDocumentView`, staging local `SCRATCH_DIR`, Celery/Valkey, worker `consume_file` y plugins, `ProgressManager` / `BaseStatusManager`, parser/OCR local, PostgreSQL, filesystem local, `document_consumption_finished`, Tantivy y progreso por Channels/WebSocket. El status manager envía las actualizaciones al grupo `status_updates`; los plugins le reportan el avance, pero no publican directamente en Channels. Sus ramas distinguen éxito y error de parseo/OCR, y el bloque opcional representa la conexión WebSocket activa.

No se representa MinIO, Keycloak, un servicio OCR, un broker nuevo ni un servicio Search como participantes de esta secuencia, porque no pertenecen al flujo legacy verificable.

### Trazabilidad de evidencia técnica

| Hecho | Evidencia verificable |
| --- | --- |
| Angular construye `FormData`, usa `DocumentService` y conserva el `task_id` para el estado. | [`upload-documents.service.ts:19-43`](../../paperless-ngx/src-ui/src/app/services/upload-documents.service.ts) |
| La ruta expone `POST /api/documents/post_document/`; la vista exige autenticación y permiso `documents.add_document`, prepara `SCRATCH_DIR`, encola `consume_file` y devuelve el id de task. | [`urls.py:147-150`](../../paperless-ngx/src/paperless/urls.py), [`views.py:3443-3511`](../../paperless-ngx/src/documents/views.py) |
| `consume_file` selecciona la cadena de plugins y ejecuta cada plugin. | [`tasks.py:182-250`](../../paperless-ngx/src/documents/tasks.py) |
| El consumidor invoca parser/OCR local, persiste en una transacción y emite `document_consumption_finished`. | [`consumer.py:507-681`](../../paperless-ngx/src/documents/consumer.py) |
| El handler de la señal agrega o actualiza el índice Tantivy. | [`handlers.py:795-803`](../../paperless-ngx/src/documents/signals/handlers.py) |
| `ProgressManager` construye la actualización y `BaseStatusManager` ejecuta `channel_layer.group_send('status_updates')`; Angular procesa `STATUS_UPDATE` por WebSocket. | [`helpers.py:75-150`](../../paperless-ngx/src/documents/plugins/helpers.py), [`websocket-status.service.ts:170-281`](../../paperless-ngx/src-ui/src/app/services/websocket-status.service.ts) |
| La configuración usa Channels sobre Redis-compatible y Celery sobre la URL de Valkey/Redis. | [`settings/__init__.py:270-278`](../../paperless-ngx/src/paperless/settings/__init__.py), [`settings/__init__.py:680-685`](../../paperless-ngx/src/paperless/settings/__init__.py) |

La documentación vigente también describe el [endpoint de carga multipart](https://docs.paperless-ngx.com/api/#posting-documents) y el [broker Redis-compatible, incluido Valkey](https://docs.paperless-ngx.com/configuration/#message-broker).

Enlace a la documentación oficial del proyecto: [Critical Flows (wiki)](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/system-analysis/critical-flows).

## Entrega 3: Diagrama de interacción – Subida al Modern

### Secuencia modernizada del upload

![Secuencia modernizada del upload](../architecture/images/modernized_upload_sequence.png)

La vista LikeC4 [`modernized_upload_sequence`](../architecture/model.c4) muestra el flujo objetivo: el usuario y Angular usan el mismo `POST /api/documents/post_document/`; el monolito conserva el gobierno de la ingesta (`TaskCoordinator` / `consume_file`, permisos y persistencia final en PostgreSQL) y delega solo el paso OCR mediante el Strangler Fig (`Parser Dispatcher` → `OcrAcl`).

- **Orquestación conservada en el límite:** `TaskCoordinator` ordena la ingesta; el `OCR Job Coordinator` gobierna solo su job interno (registro, timeout, reintento).
- **Coreografía entre servicios:** `DocumentReceived v1` y `OcrCompleted v1` via `Event Broker` (async, `AMQP / Redis Streams TBD`), con `jobId` / correlación e idempotencia en `Job Store` de ambos lados; intercambio de bytes por Claim Check en MinIO (`jobs/{jobId}/input|output`).
- **Señales Django como efectos internos:** `document_consumption_finished` → Tantivy sigue siendo local; la aplicación final de datos y permisos queda en Paperless-ngx.
- **Objetivo vs PoC:** la PoC actual llama de forma síncrona a `MockOcrService` y no prueba broker, MinIO, Keycloak ni OCR real; el diagrama representa el objetivo, no la evidencia.
- **Search fuera de alcance:** `search-service` no participa en esta secuencia; su extracción es fase posterior.

Enlace a la documentación oficial del proyecto: [Critical Flows (wiki)](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/system-analysis/critical-flows).

## Referencias

- [Modelo LikeC4](../architecture/model.c4)
- [Documentación de la API de Paperless-ngx](https://docs.paperless-ngx.com/api/)
- [Configuración de Paperless-ngx](https://docs.paperless-ngx.com/configuration/)
- [Documentación de LikeC4: dynamic views](https://likec4.dev/dsl/dynamic-views/)
- [Saga pattern: orquestación vs. coreografía (microservices.io)](https://microservices.io/patterns/data/saga.html)
- [Documentación oficial del proyecto (wiki)](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/home)
