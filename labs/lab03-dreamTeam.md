# Software Development 6: Laboratory 3

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Análisis del Sistema Legado y sus componentes
**Fecha:** 16 de octubre, 2026  

## Actividad #1 - Mapeo de Puntos de Integración y Fronteras del Módulo OCR

### 1. Inventario de Puntos de Interacción del Módulo OCR

**Formato de ubicación:** `ruta:símbolo@línea`, con la ruta completa desde la raíz del repositorio

**Cómo leer las tablas.** Cada tabla tiene dos columnas. **Punto de interacción** muestra el número, el **llamador -> receptor**, su ubicación y, al final, el tipo de **Interfaz** y la **Cobertura** en la documentación oficial. **Detalle** resume qué hace el punto y, con etiquetas, el resto de campos: **M** = Momento (cuándo o qué lo desencadena), **D** = Datos (estructura básica), **E** = Efecto (efecto colateral) y **Integración**. En las filas Implícita, *Por qué* resume la razón de esa clasificación.

**Tipo de integración** (clasificación técnica, distinta del tipo de interfaz): HTTP entrante, HTTP saliente, Celery (encolado, chord o tarea programada), señal de Django, llamada interna, subproceso, sistema de archivos, ORM, mensajería (Redis o Channels) y configuración (entorno o base de datos).

- **(A)** Todo encolado de `consume_file` o de Re-OCR crea una fila `PaperlessTask` en PENDING al publicarse.
- **(B)** Entrada común de `consume_file`: `input_doc` (`ConsumableDocument`: fuente, ruta del original, `root_document_id`, `mailrule_id`, MIME calculado) y `overrides` (`DocumentMetadataOverrides`, incluye `remote_ocr`).

**Tipo de interfaz** (relación del punto con el módulo OCR):

| Valor | Significado |
| --- | --- |
| Directa | El OCR lo invoca, lo llama o recibe su resultado. Ejemplo: la subida web que encola `consume_file`. |
| Implícita | La comunicación ocurre sin llamada explícita: señales Django, efectos en la base de datos, archivos en disco o configuración leída en tiempo de ejecución. |

**Cobertura en la documentación oficial:**

| Valor | Significado |
| --- | --- |
| Completa | La documentación describe el punto tal como lo implementa el código. |
| Parcial | Explica qué hace de cara al usuario, pero no el mecanismo interno (tareas, señales, excepciones, reintentos). |
| Sin cobertura | La documentación no lo menciona; solo se conoce leyendo el código. |
| No evaluado | No se contrastó contra la documentación. |

---

#### Interfaces reales de comunicación entre el módulo

##### 1. Puntos de entrada al pipeline de consumo/OCR

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Subida web -> `consume_file`**<br>`src/documents/views.py:PostDocumentView.post@3448` -> `@3500`<br>Interfaz: Directa. Cobertura: Parcial. | Vista Django recibe el archivo y encola `consume_file` (tarea Celery que ejecuta consumo y OCR). **M** el usuario sube un archivo. **D** archivo en `SCRATCH_DIR/<mkdtemp>/` + (B). **E** staging que no se elimina; ver (A). **Integración:** HTTP entrante + Celery. |
| **2.** **Subida de nueva versión -> `consume_file`**<br>`src/documents/views.py:update_version@2148` -> `@2199`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` y asocia el archivo a la cadena de versiones. **M** el usuario sube una versión. **D** archivo en `mkdtemp` + (B) con `root_document_id`. **E** staging sin limpiar; el resultado se asocia a la versión. **Integración:** HTTP entrante + Celery. |
| **3.** **Carpeta de consumo -> `consume_file`**<br>`src/documents/management/commands/document_consumer.py:_consume_file@321` -> `@360`<br>Interfaz: Directa. Cobertura: Parcial. | El comando `document_consumer` vigila la carpeta y encola `consume_file` por archivo nuevo. **M** aparece un archivo en la carpeta. **D** ruta detectada + (B). **E** según la documentación, el archivo se retira de la carpeta tras guardarse. **Integración:** Comando larga duración + Celery. |
| **4.** **Adjunto de correo -> `consume_file`**<br>`src/paperless_mail/mail.py` bucle de adjuntos `@1077-1104` (dentro de `_process_attachments@995`, dato inferido) -> `consume_file.s@1095`<br>Interfaz: Directa. Cobertura: Parcial. | Cada adjunto se encola como `consume_file` en un chord (grupo de tareas + callback final), crea la firma de la tarea, preparada y sin enviar. **M** `process_mail_accounts` halla mensaje nuevo con adjuntos. **D** adjunto en `mkdtemp(prefix="paperless-mail-")` + (B) con `mailrule_id`. **E** el callback `apply_mail_action` corre al terminar todos; si uno falla, el errback registra `ProcessedMail` FAILED. **Integración:** Celery (chord). |
| **5.** **Correo `.eml` -> `consume_file`**<br>`src/paperless_mail/mail.py:_process_eml@1128` -> `consume_file.s@1186`<br>Interfaz: Directa. Cobertura: Parcial. | Encola el `.eml` en un chord para consumir cuerpo y adjuntos juntos. **M** llega un `.eml` en bruto. **D** `.eml` en `mkstemp(suffix=".eml")` + (B). **E** un único callback corre al final. **Integración:** Celery (chord). |
| **6.** **Re-OCR (reprocess) -> tarea Re-OCR**<br>`src/documents/views.py:ReprocessDocumentsView.post@3364` -> `src/documents/bulk_edit.py:reprocess@405` -> `update_document_content_maybe_archive_file.apply_async@413` (tarea en `src/documents/tasks.py@345`)<br>Interfaz: Directa. Cobertura: Parcial. | `reprocess` encola con `apply_async` la tarea que repite el OCR y actualiza solo texto y campos del archivo. **M** el usuario pide reprocesar. **D** `(document_id, remote_ocr=False)`. **E** `PaperlessTask` tipo `REPROCESS_DOCUMENT` (ver (A)); actualiza sin emitir señales de Django. **Integración:** HTTP entrante + llamada interna + Celery. |
| **7.** **Rotación masiva -> `consume_file`**<br>`src/documents/bulk_edit.py:rotate@452` -> `@502`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` por documento; el PDF rotado pasa por el pipeline completo. **M** el usuario rota páginas en lote. **D** PDF rotado en `mkdtemp` nuevo. **E** regenera el contenido; staging sin limpiar. **Integración:** Llamada interna + Celery. |
| **8.** **Fusión masiva -> `consume_file`**<br>`src/documents/bulk_edit.py:merge@522` -> `@605`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` para el PDF resultante. **M** el usuario fusiona en lote. **D** PDF fusionado en `mkdtemp`. **E** recibe OCR por el pipeline normal; staging sin limpiar. **Integración:** Llamada interna + Celery. |
| **9.** **División masiva -> `consume_file`**<br>`src/documents/bulk_edit.py:split@741` -> `@787` -> chord `@802`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` por pieza dentro de un chord. **M** el usuario divide en lote. **D** una pieza por archivo en `mkdtemp`. **E** cada pieza recibe OCR; un callback corre al terminar todas. **Integración:** Llamada interna + Celery (chord). |
| **10.** **Borrado de páginas -> `consume_file`**<br>`src/documents/bulk_edit.py:delete_pages@820` -> `@853`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` por documento afectado. **M** el usuario borra páginas en lote. **D** PDF editado en `mkdtemp`. **E** se regenera el texto OCR. **Integración:** Llamada interna + Celery. |
| **11.** **`edit_pdf` -> `consume_file` (`apply_async`)**<br>`src/documents/bulk_edit.py:edit_pdf@873` -> `@946`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` con `apply_async` por documento. **M** el usuario edita un PDF en lote. **D** PDF editado en `mkdtemp`. **E** reprocesado inmediato con OCR. **Integración:** Llamada interna + Celery. |
| **12.** **`edit_pdf` -> `consume_file` (`.s` chord/grupo)**<br>`src/documents/bulk_edit.py:edit_pdf@873` -> `consume_file.s@979-986`; envío `chord(...).apply_async@991-996` (si se borra el original) o `group(...).delay@1001`<br>Interfaz: Directa. Cobertura: Parcial. | Prepara firmas (`.s`) y las envía juntas, en chord o grupo simple. **M** misma edición, envío conjunto. **D** firmas por documento. **E** si se borra el original, el callback `delete` elimina el documento y el errback `restore_archive_serial_numbers_task` restaura los ASN si falla. **Integración:** Celery (chord o grupo). |
| **13.** **`remove_password` -> `consume_file` (`apply_async`)**<br>`src/documents/bulk_edit.py:remove_password@1012` -> `@1073`<br>Interfaz: Directa. Cobertura: Parcial. | Encola `consume_file` con `apply_async` por documento. **M** el usuario quita la contraseña en lote. **D** PDF descifrado en `mkdtemp`. **E** reprocesado con OCR. **Integración:** Llamada interna + Celery. |
| **14.** **`remove_password` -> `consume_file` (`.s` chord/grupo)**<br>`src/documents/bulk_edit.py:remove_password@1012` -> `consume_file.s@1095-1103`; envío `chord(...).delay@1106-1109` o `group(...).delay@1110-1111`<br>Interfaz: Directa. Cobertura: Parcial. | Prepara firmas (`.s`) y las envía juntas. **M** misma acción, envío conjunto. **D** firmas de tareas. **E** reprocesado conjunto. **Integración:** Celery (chord o grupo). |
| **15.** **División por código de barras -> `consume_file`**<br>`src/documents/barcodes.py:BarcodePlugin@198-224` (las fuentes no nombran la función que contiene `@213`) -> `consume_file.apply_async@213`<br>Interfaz: Directa. Cobertura: Parcial. | El plugin de códigos de barras encola `consume_file` por pieza. **M** el plugin divide por códigos de barras. **D** piezas en `mkdtemp(prefix="paperless-barcode-split-")`. **E** cada pieza pasa por OCR; el `TemporaryDirectory` se limpia con `cleanup()`. **Integración:** Llamada interna (plugin) + Celery. |

##### 2. Tareas Celery y funciones de orquestación

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Tarea `consume_file` (entrada principal)**<br>`src/documents/tasks.py:consume_file@181-191` (decorador `@181`, definición `@182`), retorno `@276`<br>Interfaz: Directa. Cobertura: Parcial. | Ejecuta el pipeline completo para un archivo; la invocan todos los puntos de entrada de la sección 1 salvo Re-OCR. **M** mensaje en Redis (worker <- puntos de entrada). **D** entrada (B); sale `ConsumeFileSuccessResult`, `ConsumeFileStoppedResult`, `ConsumeFileDuplicateResult` o `None`. **E** abre un `TemporaryDirectory`; `PaperlessTask` pasa de PENDING a STARTED y a su estado final. **Integración:** Celery. |
| **2.** **Selección de la cadena de plugins**<br>`src/documents/tasks.py@198-213` (bloque interno de `consume_file`)<br>Interfaz: Directa. Cobertura: Sin cobertura. | Arma la lista ordenada de plugins; define qué corre antes y alrededor del OCR. **M** inicio de la tarea. **D** lista ordenada (composición no detallada en las fuentes). **E** define el orden del pipeline. **Integración:** Llamada interna. |
| **3.** **Bucle setup/run/cleanup por plugin**<br>`src/documents/tasks.py@224-276` (`setup@241`, `run@243`)<br>Interfaz: Directa. Cobertura: Sin cobertura. | Ejecuta cada plugin en orden (preparar, ejecutar, limpiar). **M** por cada plugin. **D** `overrides = plugin.metadata`; excepciones de parada, duplicado o genéricas. **E** parada = detenida (`@252-254`); duplicado = duplicado (`@256-261`); otro error envía FAILED sin permisos y relanza (`@263-271`). **Integración:** Llamada interna. |
| **4.** **`ConsumerPlugin.run`**<br>`src/documents/consumer.py:ConsumerPlugin.run@401-808`<br>Interfaz: Directa. Cobertura: Parcial. | Plugin principal: detecta MIME, elige parser (lee el archivo y extrae texto), ejecuta OCR, lee resultados, guarda documento y archivos y emite señales. **M** turno del plugin principal. **D** archivo -> `Document`, archivos y señales. **E** escribe en BD y disco, emite señales y borra originales. **Integración:** Llamada interna. |
| **5.** **`should_produce_archive`**<br>`src/documents/consumer.py:should_produce_archive@124-182` (llamadas `consumer.py@524-529`, `tasks.py@379-383`)<br>Interfaz: Directa. Cobertura: Parcial. | Decide si se genera el PDF de archivo (copia PDF buscable), según configuración y si el PDF ya trae texto. **M** antes de `parse`, en consumo normal y Re-OCR. **D** `(parser, mime_type, document_path, log)` -> `bool`. **E** lee `OcrConfig` (BD) y usa `pdftotext` para detectar texto nativo. **Integración:** Llamada interna. |
| **6.** **Registro: mejor parser para un archivo**<br>`src/paperless/parsers/registry.py:get_parser_for_file@332-407`; llamadores `consumer.py@464-470`, `tasks.py@361-366`, `src/documents/parsers.py@25-29`, `src/documents/views.py:get_metadata@1455`<br>Interfaz: Directa. Cobertura: Parcial. | Devuelve la mejor clase de parser por tipo de archivo; sin OCR remoto permitido excluye parsers remotos (`@384-389`), así decide OCR local o remoto. **M** al elegir parser (`run`, Re-OCR, fachada `documents/parsers.py`, vista `get_metadata`). **D** `(mime_type, filename, path, allow_remote)` -> clase de parser o `None`. **E** ninguno propio. **Integración:** Llamada interna. |
| **7.** **Inicialización perezosa del registro y entrypoints**<br>`src/paperless/parsers/registry.py:get_parser_registry@71-99` (entry points `@91-97`), `init_builtin_parsers@102-122`<br>Interfaz: Implícita. Cobertura: Parcial. | Construye el registro la primera vez que se usa; registra los integrados y descubre los de terceros por entry points (mecanismo de Python para hallar plugins instalados). **M** primer uso del registro. **D** registro de clases de parser. **E** descubre parsers de terceros (`paperless_ngx.parsers`). *Por qué:* el descubrimiento ocurre sin llamada explícita del OCR y determina qué parsers existen. **Integración:** Llamada interna. |
| **8.** **`worker_process_init` de Celery -> parsers integrados**<br>`src/paperless/celery.py:on_worker_process_init@41-54`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Registra los parsers integrados antes de cualquier tarea. **M** arranque de un proceso worker. **D** registro de parsers integrados. **E** parsers listos antes de la primera tarea. *Por qué:* se activa por un evento de Celery, no por llamada del OCR. **Integración:** Señal de Celery. |
| **9.** **Contrato `ParserProtocol`**<br>`src/paperless/parsers/__init__.py:configure@243-256`, `parse@258-287`, `get_text@293-301`, `get_date@303-311`, `get_archive_path@313-323`, `get_thumbnail@329-348`, `get_page_count@350-369`<br>Interfaz: Directa. Cobertura: Parcial. | Define las operaciones de todo parser: `configure`, `parse` y accesores de texto, fecha, ruta del archivo, miniatura y número de páginas. **M** cada consumo o Re-OCR. **D** operaciones del contrato. **E** ninguno propio. **Integración:** Llamada interna. |
| **10.** **OCR local Tesseract vía ocrmypdf**<br>`src/paperless/parsers/tesseract.py:RasterisedDocumentParser.parse@493-659` (`ocrmypdf.ocr@602`)<br>Interfaz: Directa. Cobertura: Parcial. | Extrae texto con OCR local; ocrmypdf lanza Tesseract (reconocimiento de texto) y, si corresponde, genera el PDF de archivo. **M** `parse` en modo local. **D** ruta y MIME -> texto y archivo (estado interno del parser). **E** temporales en el `mkdtemp` del parser; sin timeout por llamada; fallos como `ParseError`, salvo PDF cifrados o firmados (sección 9, fila 5). **Integración:** Llamada interna + subproceso (parser -> `ocrmypdf` -> Tesseract, Ghostscript, unpaper, qpdf). |
| **11.** **OCR remoto Azure Document Intelligence (HTTPS)**<br>`src/paperless/parsers/remote.py:RemoteDocumentParser.parse@237-283`; cliente de Azure `@467-495` (función contenedora no nombrada)<br>Interfaz: Directa. Cobertura: Parcial. | Extrae texto enviando el archivo a Azure por HTTPS; inactivo sin motor y credenciales (`score@138-172` devuelve `None`). **M** `parse` con motor y credenciales configurados. **D** archivo completo -> texto y `archive.pdf`. **E** el documento sale a Azure; `archive.pdf` queda en un directorio temporal. **Integración:** HTTP saliente. |
| **12.** **`configure(ParserContext)`**<br>`src/paperless/parsers/tesseract.py:configure@139-140`; `src/paperless/parsers/remote.py:configure@234-235`<br>Interfaz: Directa. Cobertura: Parcial. | Entrega al parser el contexto de ingesta; solo lleva el id de la regla de correo y ambos parsers lo ignoran. **M** antes de `parse`. **D** `ParserContext(mailrule_id)` (vacío en Re-OCR, `tasks.py@376`). **E** ninguno. **Integración:** Llamada interna. |
| **13.** **Tarea Re-OCR `update_document_content_maybe_archive_file`**<br>`src/documents/tasks.py:update_document_content_maybe_archive_file@344-469` (decorador `@344`, definición `@345`)<br>Interfaz: Directa. Cobertura: Parcial. | Rehace el OCR de un documento existente y actualiza texto y archivo directo en BD. **M** mensaje de Re-OCR en Redis (worker <- vista de reprocesado). **D** `(document_id, remote_ocr)`. **E** `.update()`, `LogEntry`, mueve archivos, actualiza Tantivy e índice LLM y limpia cachés; sin señales; captura todas las excepciones (`@466-469`) y termina en SUCCESS aunque falle. **Integración:** Celery. |
| **14.** **Tarea diferida `index_document`**<br>`src/documents/tasks.py:index_document@99-121`; encolada desde `src/documents/search/_backend.py:TantivyBackend.add_or_update@678` y `src/documents/tasks.py@752` (`apply_ai_suggestions`)<br>Interfaz: Implícita. Cobertura: Parcial. | Actualiza el índice de búsqueda (permite buscar por texto) de un documento. **M** se agota el bloqueo del índice (`SearchIndexLockError`) en `add_or_update`, o termina `apply_ai_suggestions`. **D** id de documento -> entrada de índice; `countdown=60`. **E** hasta 5 reintentos por `SearchIndexLockError`; el llamador original no se entera del fallo. *Por qué:* escribe en el índice el texto del OCR sin que el OCR la llame. **Integración:** Celery. |
| **15.** **Tarea `train_classifier`**<br>`src/documents/tasks.py:train_classifier@146-178`<br>Interfaz: Implícita. Cobertura: Parcial. | Entrena el clasificador (sugiere etiquetas, corresponsales y datos similares) con el texto OCR (`content`). **M** programada (cada hora por defecto, según la documentación) o por comando. **D** `content` de los documentos -> modelo en disco. **E** actualiza el clasificador que usan los matchers. *Por qué:* consume el texto OCR guardado sin llamada del OCR. **Integración:** Celery. |
| **16.** **Señales de ciclo de vida de Celery -> `PaperlessTask`**<br>`src/documents/signals/handlers.py:before_task_publish_handler@1158-1204`, `task_prerun_handler@1209-1227`, `task_postrun_handler@1230-1286`, `task_failure_handler@1291-1353`, `task_revoked_handler@1356-1388`<br>Interfaz: Implícita. Cobertura: Parcial. | Crean y actualizan los registros `PaperlessTask` que muestra la interfaz. **M** publicar, iniciar, terminar, fallar o revocar. **D** fila `PaperlessTask` (`task_id` único, estado, fecha, resultado). **E** resultado con `duplicate_of` = FAILURE; traza guardada hasta 5000 caracteres. *Por qué:* se activan por eventos de Celery y registran el estado de las tareas OCR. **Integración:** Señal de Celery + ORM. |

##### 3. Contrato de entrada/salida

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Entrada de la tarea `consume_file(input_doc, overrides)`**<br>`src/documents/tasks.py:consume_file@181-191`; `src/documents/data_models.py:ConsumableDocument@164-191`, `DocumentMetadataOverrides@13-37`<br>Interfaz: Directa. Cobertura: Sin cobertura. | Recibe el paquete de entrada y overrides opcionales como `remote_ocr` (`@37`); quien encola decide si se permite OCR remoto. **M** al encolar. **D** ver (B). **E** define la política de OCR remoto de la ejecución. **Integración:** Celery. |
| **2.** **`ParserContext(mailrule_id)` inyectado al parser**<br>`src/documents/consumer.py:ConsumerPlugin.run@499-501`; `src/paperless/parsers/__init__.py:ParserContext@78-113`<br>Interfaz: Directa. Cobertura: Parcial. | Contexto de ingesta con un único campo, el id de la regla de correo; ambos parsers lo ignoran. **M** antes de `parse` (`run` -> `parser.configure`). **D** `ParserContext(mailrule_id)`. **E** ninguno; la regla de correo no cambia el OCR. **Integración:** Llamada interna. |
| **3.** **`parse(document_path, mime_type, *, produce_archive=True)` -> `None`**<br>`src/paperless/parsers/__init__.py:parse@258-287`; `src/documents/consumer.py@530-534`; `src/documents/tasks.py@384-388`<br>Interfaz: Directa. Cobertura: Parcial. | Ejecuta el OCR sobre la copia de trabajo y guarda resultados internamente; no devuelve nada, se leen con accesores. **M** ejecución del OCR (`run` y Re-OCR). **D** `(document_path, mime_type, produce_archive)` -> `None`. **E** resultados en el parser; temporales. **Integración:** Llamada interna. |
| **4.** **`should_produce_archive(...)` -> `bool`**<br>`src/documents/consumer.py:should_produce_archive@124-182`; llamadas `consumer.py@524-529`, `src/documents/tasks.py@379-383`<br>Interfaz: Directa. Cobertura: Parcial. | Indica si debe crearse el PDF de archivo, según configuración y si el PDF ya contiene texto. **M** antes de `parse`. **D** `(parser, mime_type, document_path, log)` -> `bool`. **E** decide si se genera el PDF de archivo. **Integración:** Llamada interna. |
| **5.** **`get_text()` -> `str`**<br>`src/paperless/parsers/__init__.py:get_text@293-301`; `src/documents/consumer.py@548`<br>Interfaz: Directa. Cobertura: Parcial. | El consumidor lee el texto extraído. **M** tras `parse`. **D** `str`. **E** pasa a ser el `content` del documento, usado en coincidencias e indexación. **Integración:** Llamada interna. |
| **6.** **`get_date()` -> `datetime` o `None`**<br>`src/paperless/parsers/__init__.py:get_date@303-311`; `src/documents/consumer.py@549-558`<br>Interfaz: Directa. Cobertura: Parcial. | Devuelve la fecha del documento o `None`; Tesseract y el parser remoto devuelven siempre `None`. **M** tras `parse`. **D** `datetime` o `None`. **E** con `None` se ejecuta el plugin de fecha. **Integración:** Llamada interna. |
| **7.** **`get_archive_path()` -> `Path` o `None`**<br>`src/paperless/parsers/__init__.py:get_archive_path@313-323`; `src/documents/consumer.py@559`<br>Interfaz: Directa. Cobertura: Parcial. | Devuelve la ruta del PDF de archivo o `None`; Tesseract la fija solo si `produce_archive` fue verdadero. **M** tras `parse`. **D** `Path` o `None`. **E** `None` si no se generó archivo. **Integración:** Llamada interna. |
| **8.** **`get_thumbnail(document_path, mime_type)` -> `Path` (WebP)**<br>`src/paperless/parsers/__init__.py:get_thumbnail@329-348`; `src/documents/consumer.py@543-546`<br>Interfaz: Directa. Cobertura: Parcial. | Devuelve la miniatura (imagen pequeña de vista previa) en WebP, generada desde el PDF de archivo o el documento. **M** tras `parse`. **D** `(document_path, mime_type)` -> `Path` WebP. **E** se guarda junto al original y al archivo. **Integración:** Llamada interna. |
| **9.** **`get_page_count(document_path, mime_type)` -> `int` o `None`**<br>`src/paperless/parsers/__init__.py:get_page_count@350-369`; `src/documents/consumer.py@560-563`<br>Interfaz: Directa. Cobertura: Parcial. | Devuelve el número de páginas (PDF con pikepdf; `None` para otros tipos). **M** tras `parse`. **D** `int` o `None`. **E** se guarda en `page_count`. **Integración:** Llamada interna. |
| **10.** **Plugin de fecha `parse(filename, content)` -> `Iterator[datetime]`**<br>`src/documents/consumer.py@557-558`; `src/documents/plugins/date_parsing/base.py:parse@117-119`; `src/documents/plugins/date_parsing/regex_parser.py:parse@55-67`<br>Interfaz: Directa. Cobertura: Parcial. | Convierte nombre de archivo y texto OCR en fechas candidatas. **M** `get_date` devolvió `None`. **D** `(filename, content)` -> `Iterator[datetime]`. **E** fecha sugerida para el documento. **Integración:** Llamada interna (`run` -> `date_parser.parse`). |
| **11.** **Entrada de Re-OCR `(document_id, *, remote_ocr=False)`**<br>`src/documents/tasks.py:update_document_content_maybe_archive_file@344-349`, `@376`<br>Interfaz: Directa. Cobertura: Parcial. | Recibe el id y un indicador opcional de OCR remoto, y ejecuta el OCR con un `ParserContext` vacío. **M** reprocesado (vista -> tarea). **D** `(document_id, remote_ocr)` + `ParserContext()` vacío. **E** escribe los resultados directo en BD. **Integración:** Celery. |

##### 4. Configuración

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **`ApplicationConfiguration` (singleton en BD) -> `OcrConfig` / `RemoteOCRConfig`; BD primero, luego settings/env**<br>`src/paperless/config.py:_get_config_instance@22-28`, `OcrConfig.__post_init__@39-110`, `RemoteOCRConfig.__post_init__@210-224`<br>Interfaz: Implícita. Cobertura: Parcial. | Al crear un `OcrConfig` o `RemoteOCRConfig` se lee la fila única de BD y, si falta un valor, settings de Django o entorno; `deskew` y `rotate_pages` se comparan con `is not None`, el resto usa `or`. **M** cada instanciación. **D** fila única con campos de OCR. **E** una consulta por carga; no hay snapshot al arrancar. *Por qué:* configuración leída en tiempo de ejecución que condiciona el OCR. **Integración:** Configuración + ORM (lectura). |
| **2.** **`PAPERLESS_OCR_LANGUAGE` (defecto `eng`)**<br>`src/paperless/settings/__init__.py@926`; `src/paperless/config.py@75-76`; `src/paperless/parsers/tesseract.py:construct_ocrmypdf_parameters@265` (idioma `@282`); `src/documents/plugins/date_parsing/__init__.py:get_date_parser@64` (`@78-81`)<br>Interfaz: Implícita. Cobertura: Parcial. | Define el idioma de ocrmypdf y del parser de fechas. **M** al importar el proceso y en cada `OcrConfig`. **D** texto (`eng`). **E** fija idioma del OCR y de las fechas; el arranque lo valida con `tesseract --list-langs`. *Por qué:* ajuste de entorno que fija el idioma del reconocimiento. **Integración:** Configuración (entorno -> settings -> `OcrConfig.language`). |
| **3.** **`PAPERLESS_OCR_MODE` (defecto `auto`; `skip` y `skip_noarchive` -> `auto`)**<br>`src/paperless/settings/__init__.py@935-941`; `src/paperless/parsers/tesseract.py@292-301`, rama OFF `@530`<br>Interfaz: Implícita. Cobertura: Parcial. | Define si ocrmypdf fuerza el OCR, lo rehace, omite el texto existente o, en modo OFF, solo convierte a PDF/A. **M** cada `parse`. **D** modo (`auto`). **E** `skip` y `skip_noarchive` se reasignan a `auto` al cargar los settings. *Por qué:* determina cuánto OCR se aplica. **Integración:** Configuración (-> `OcrConfig.mode` -> banderas ocrmypdf). |
| **4.** **`PAPERLESS_OCR_OUTPUT_TYPE` (defecto `pdfa`) y `output_type` en BD**<br>`src/paperless/settings/__init__.py@929`; `src/paperless/config.py@42-44`; `src/paperless/parsers/tesseract.py@283`, `@288-290`, `_convert_pdf_to_pdfa@436-475`<br>Interfaz: Implícita. Cobertura: Parcial. | Define el formato de salida: tipo de ocrmypdf, estrategia de color de PDF/A y conversión con Ghostscript (convierte PDF). **M** cada `parse`. **D** tipo (`pdfa`). **E** define el formato del archivo de salida. *Por qué:* determina el archivo que produce el OCR. **Integración:** Configuración (entorno o BD -> `OcrConfig.output_type` -> ocrmypdf y Ghostscript). |
| **5.** **`PAPERLESS_ARCHIVE_FILE_GENERATION` (defecto `auto`) y campo en BD**<br>`src/paperless/settings/__init__.py@943-947`; `src/paperless/config.py@77-80`; `src/documents/consumer.py@149`, `@524-529`; `src/documents/tasks.py@379-383`<br>Interfaz: Implícita. Cobertura: Parcial. | Define, por documento y vía `should_produce_archive`, si se genera el PDF de archivo; incluye la comprobación de PDF con texto. **M** por documento. **D** modo (`auto`). **E** decide si se genera el archivo. *Por qué:* decide si el OCR produce archivo. **Integración:** Configuración (entorno o BD -> `should_produce_archive`). |
| **6.** **Ajustes de Tesseract: `OCR_IMAGE_DPI`, `OCR_CLEAN`, `OCR_DESKEW`, `OCR_ROTATE_PAGES`, `OCR_ROTATE_PAGES_THRESHOLD`, `OCR_PAGES`, `OCR_USER_ARGS`, `OCR_MAX_IMAGE_PIXELS`, `OCR_COLOR_CONVERSION_STRATEGY`**<br>`src/paperless/config.py@81-100` (dentro de `OcrConfig.__post_init__@39-110`); `src/paperless/parsers/tesseract.py:construct_ocrmypdf_parameters@265-383`<br>Interfaz: Implícita. Cobertura: Parcial. | Ajustes de entorno o BD, más `settings.THREADS_PER_WORKER`, que se traducen en argumentos de ocrmypdf: resolución, limpieza, enderezado, rotación, páginas, argumentos extra, límite de píxeles y color. **M** cada `parse`. **D** valores de resolución, limpieza, rotación, páginas, etc. **E** `OCR_USER_ARGS` con JSON inválido pasa a `{}` sin registro (`config.py@102-109`). *Por qué:* modifica el procesamiento de cada página. **Integración:** Configuración (-> `OcrConfig` -> argumentos ocrmypdf). |
| **7.** **`PAPERLESS_REMOTE_OCR_ENGINE`, `_API_KEY`, `_ENDPOINT` (todos `None`)**<br>`src/paperless/settings/__init__.py@1197-1199`; `src/paperless/config.py@213-221`; `src/paperless/parsers/remote.py:RemoteEngineConfig@60-76`, `score@167-172`, `parse@262-269`<br>Interfaz: Implícita. Cobertura: Parcial. | Credenciales de Azure Document Intelligence; con ellas el parser remoto puntúa 20 y se usa, sin ellas se omite. **M** cada puntaje o `parse` remoto. **D** tres valores (`None`). **E** la clave está en texto plano en BD (`src/paperless/models.py@320`). *Por qué:* activa o desactiva el OCR remoto en tiempo de ejecución. **Integración:** Configuración (entorno o BD -> `RemoteEngineConfig.from_app_config` -> `score`). |
| **8.** **`PAPERLESS_REMOTE_OCR_MODE` (defecto `always`)**<br>`src/paperless/settings/__init__.py@1200-1204`; `src/paperless/config.py:remote_ocr_by_default@226-235`; `src/documents/consumer.py@458-460`; `src/documents/tasks.py@365`; `src/documents/views.py@4252-4254`<br>Interfaz: Implícita. Cobertura: Parcial. | Define si el OCR remoto está activo por defecto; alimenta `allow_remote`. **M** consumo y Re-OCR. **D** modo (`always`). **E** con credenciales, todo documento soportado va a Azure; el valor se expone a la interfaz. *Por qué:* decide si los documentos pueden ir a Azure. **Integración:** Configuración (-> `remote_ocr_by_default` -> `allow_remote`). |
| **9.** **`PAPERLESS_REMOTE_OCR_ALLOW_INTERNAL_ENDPOINTS` (defecto `true`, solo env)**<br>`src/paperless/settings/__init__.py@1205-1208`; `src/paperless/parsers/remote.py@441-446` (función contenedora no nombrada)<br>Interfaz: Implícita. Cobertura: Parcial. | Variable solo de entorno que controla la protección SSRF (engañar a un servidor para que llame a direcciones internas). **M** al parsear con OCR remoto y al guardar la configuración. **D** booleano (`true`). **E** controla si se aceptan direcciones internas. *Por qué:* limita a qué direcciones puede conectarse el OCR remoto. **Integración:** Configuración (entorno -> guarda SSRF). |
| **10.** **Momento de lectura de la configuración**<br>`src/paperless/config.py:_get_config_instance@22-28`; `src/paperless/parsers/tesseract.py:__init__@112-117`; `src/documents/consumer.py@149`, `@458-460`; `src/documents/tasks.py@365`; `src/paperless/parsers/remote.py@167`, `@262`; `src/documents/views.py@4252-4254`<br>Interfaz: Implícita. Cobertura: Parcial. | Los settings se cargan una vez al importar el proceso; la BD se consulta en cada creación de `OcrConfig` o `RemoteOCRConfig` (por documento, ejecución de `consume_file`, tarea de Re-OCR, puntaje o parseo remoto y petición de la interfaz). **M** settings al importar; BD en cada instanciación. **D** regla de lectura. **E** la configuración puede cambiar a mitad de un documento; no se lee ningún ajuste de OCR al arrancar el worker. *Por qué:* regla que afecta a todas las filas anteriores. **Integración:** Configuración + ORM. |

##### 5. Modelo de datos

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **`_store` crea el `Document` con `title, content, mime_type, checksum, created, modified, page_count, original_filename`**<br>`src/documents/consumer.py:_store@839` (llamada `@659`), `Document.objects.create@884-893`<br>Interfaz: Implícita. Cobertura: Parcial. | Vía ORM (capa de Python que lee y escribe filas de BD), crea la fila con el texto OCR y los metadatos. **M** tras el OCR, antes de la señal `finished` (`run` -> `Document.objects.create`). **D** los ocho campos. **E** `content_length` se calcula solo. *Por qué:* efecto en BD que guarda el texto del OCR. **Integración:** ORM (escritura). |
| **2.** **Bloque `FileLock` en `run()` fija `filename`, `archive_filename`, `archive_checksum` y llama a `save()`**<br>`src/documents/consumer.py:ConsumerPlugin.run@685-752` (`filename@698`, `archive_filename@734`, `archive_checksum@745-747`, `save@752`)<br>Interfaz: Implícita. Cobertura: Parcial. | Bajo un bloqueo de archivo (`FileLock`, un proceso escribe a la vez) guarda rutas y checksum del PDF de archivo. **M** tras escribir los archivos. **D** `filename`, `archive_filename`, `archive_checksum`. **E** persiste las rutas y dispara `post_save`. *Por qué:* registra en BD el archivo generado por el OCR. **Integración:** ORM + archivos. |
| **3.** **Subida de versión: `_create_version_from_root` escribe `root_document, version_index, checksum, content, page_count, mime_type, original_filename, owner_id, created, title, added, modified`**<br>`src/documents/consumer.py:_create_version_from_root@249` (`create@272-285`, `owner_id@280`)<br>Interfaz: Implícita. Cobertura: Parcial. | Crea la fila de una nueva versión, enlazada al documento raíz y con su propietario; no escribe campos de archivo. **M** subida de nueva versión. **D** los doce campos (`owner_id` del documento raíz). **E** crea la fila de versión. *Por qué:* guarda en BD el texto OCR de la versión. **Integración:** ORM (escritura). |
| **4.** **Re-OCR: `.update()` escribe `content` y, si hay archivo, `archive_checksum` y `archive_filename`; sin `save()`**<br>`src/documents/tasks.py:update_document_content_maybe_archive_file@404-408`, `@430-432`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Actualiza directo la fila solo con texto y, si hay archivo, su checksum y nombre. **M** fin del OCR de Re-OCR. **D** `content`, `archive_checksum`, `archive_filename` (`Document.objects.filter(...).update()`). **E** no toca `page_count`, `mime_type`, `checksum` ni `modified`; no emite señales. *Por qué:* efecto en BD sin llamada explícita a otros componentes. **Integración:** ORM (escritura). |
| **5.** **Re-OCR escribe un `LogEntry` de auditoría con valores viejos y nuevos**<br>`src/documents/tasks.py@410-428`, `@434-444`; `src/documents/models.py:auditlog.register@1349-1354` (`exclude_fields@1353`)<br>Interfaz: Implícita. Cobertura: Parcial. | Registra en el historial de auditoría contenido, checksum y nombre del archivo antes y después. **M** tras `.update()`. **D** valores anterior y nuevo. **E** `content_length` y `modified` quedan fuera de la auditoría. *Por qué:* deja constancia en BD del cambio hecho por el OCR. **Integración:** ORM (escritura). |
| **6.** **`content_length` es `GeneratedField(Length("content"), db_persist=True)`**<br>`src/documents/models.py:Document.content_length@199-206`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Columna que la BD calcula y guarda a partir de `content`. **M** cambio de `content`. **D** `Length("content")` persistido. **E** el flujo OCR no la escribe. *Por qué:* la BD reacciona al cambio del texto sin que nadie la invoque. **Integración:** ORM (campo generado). |
| **7.** **`ApplicationConfiguration` leída por instanciación**<br>`src/paperless/config.py:_get_config_instance@22-28`; `src/paperless/models.py:ApplicationConfiguration@109-342`<br>Interfaz: Implícita. Cobertura: Parcial. | El OCR lee la fila única de configuración y nunca la escribe. **M** cada creación de `OcrConfig` o `RemoteOCRConfig`. **D** fila única. **E** una consulta por carga. *Por qué:* lectura en tiempo de ejecución que condiciona el OCR. **Integración:** ORM (lectura). |

##### 6. Sistema de archivos

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Los directorios `mkdtemp` de entrada (vistas, bulk_edit, barcodes, mail) nunca se eliminan**<br>`src/documents/export/sinks.py@346`, `src/documents/search/_schema.py@298`, `src/documents/parsers.py@276`, `src/documents/file_handling.py:delete_empty_directories@36` (`rmdir@53`)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | `mkdtemp` crea un directorio temporal único; los únicos `rmtree` o `rmdir` hallados en `documents/` no tocan los directorios de entrada y en `paperless_mail/` no hay ninguno. **M** cada entrada. **D** directorios `mkdtemp`. **E** solo se mueven o borran los archivos de dentro; los directorios quedan en disco. *Por qué:* deja residuos de la entrada al OCR. **Integración:** Sistema de archivos. |
| **2.** **Subida web y de nueva versión dejan el archivo en `SCRATCH_DIR/<mkdtemp>/`**<br>`src/documents/views.py:PostDocumentView.post@3448` (`mkdtemp@3470-3476`); `update_version@2148` (`mkdtemp@2178-2184`)<br>Interfaz: Implícita. Cobertura: Parcial. | Guarda el archivo en una carpeta de trabajo temporal (`SCRATCH_DIR`) mientras espera el OCR. **M** archivo recibido. **D** archivo subido. **E** staging a la espera del OCR. *Por qué:* la vista y el OCR se comunican por un archivo en disco. **Integración:** Sistema de archivos (escritura). |
| **3.** **Acciones masivas escriben PDFs resultado en nuevos `mkdtemp` bajo `SCRATCH_DIR`**<br>`src/documents/bulk_edit.py`: `rotate@452` (`mkdtemp@488`), `merge@522` (`@573`), `split@741` (`@767`), `delete_pages@820` (`@839`), `edit_pdf@873` (`@934`, `@973`), `remove_password@1012` (`@1057`)<br>Interfaz: Implícita. Cobertura: Parcial. | Guarda los PDF resultantes de rotar, fusionar, dividir, borrar páginas, editar y quitar contraseña antes del OCR. **M** fin de cada acción (7 sitios). **D** PDF resultante. **E** staging antes del OCR. *Por qué:* la acción masiva entrega el archivo al OCR por disco. **Integración:** Sistema de archivos (escritura). |
| **4.** **División por código de barras: `mkdtemp` hijo y `TemporaryDirectory`, limpiado con `cleanup()`**<br>`src/documents/barcodes.py`: `TemporaryDirectory@128`, `mkdtemp@190` (prefijo `paperless-barcode-split-`), `cleanup@248` (función contenedora de `@190` no nombrada)<br>Interfaz: Implícita. Cobertura: Parcial. | Prepara las piezas de la división en directorios aparte. **M** división por códigos de barras. **D** piezas del documento. **E** el `TemporaryDirectory` (se borra solo) se limpia con `cleanup()`. *Por qué:* el plugin entrega las piezas al OCR por archivos en disco. **Integración:** Sistema de archivos. |
| **5.** **Adjuntos de correo a `mkdtemp(prefix="paperless-mail-")`; `.eml` a `mkstemp(suffix=".eml")`**<br>`src/paperless_mail/mail.py:_process_attachments@995` (`mkdtemp@1060`); `_process_eml@1128` (`mkstemp@1136`)<br>Interfaz: Implícita. Cobertura: Parcial. | Guarda adjuntos en un directorio temporal y el `.eml` en un archivo temporal único (`mkstemp`) antes del pipeline. **M** mensaje con adjuntos o `.eml`. **D** adjuntos o `.eml`. **E** staging antes del OCR. *Por qué:* el correo entrega el archivo al OCR por disco. **Integración:** Sistema de archivos (escritura). |
| **6.** **Cada parser crea su `mkdtemp` en `__init__` y lo borra con `shutil.rmtree` en `__exit__`**<br>`src/paperless/parsers/tesseract.py:RasterisedDocumentParser@66` (`mkdtemp@115`, `rmtree@133`); `text.py@141`, `@155`; `tika.py@171`, `@203`; `remote.py@212`, `@228`; `mail.py@176`, `@193` (todos en `src/paperless/parsers/`)<br>Interfaz: Implícita. Cobertura: Parcial. | Cada parser (tesseract, texto, tika, remoto y correo) crea su directorio temporal al construirse y lo borra con `rmtree` (borra un árbol de directorios). **M** ciclo de vida del parser. **D** directorio temporal por parser. **E** se borra al salir; no cubre un worker caído. *Por qué:* temporales que genera el parser durante el OCR. **Integración:** Sistema de archivos. |
| **7.** **Consumo: copia de trabajo en `TemporaryDirectory` bajo `SCRATCH_DIR`; archivos finales bajo `FileLock(MEDIA_LOCK)`**<br>`src/documents/consumer.py:ConsumerPlugin.run@401` (`TemporaryDirectory@410`, `FileLock@685`, escritura `@705-743`, `generate_unique_filename@686`, borrados `@765-782`)<br>Interfaz: Implícita. Cobertura: Parcial. | Trabaja sobre una copia, escribe original, miniatura y archivo bajo bloqueo con nombres únicos y, tras el éxito, borra originales y copia de trabajo. **M** consumo normal. **D** copia de trabajo; original, miniatura y archivo. **E** borra originales y copia al terminar. *Por qué:* deja los resultados del OCR en su ubicación final. **Integración:** Sistema de archivos. |
| **8.** **`consume_file` abre un `TemporaryDirectory(dir=SCRATCH_DIR)` y lo pasa a los plugins**<br>`src/documents/tasks.py:consume_file@181` (`TemporaryDirectory@220`)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Directorio de trabajo compartido por los plugins durante una ejecución. **M** inicio de la tarea. **D** directorio compartido. **E** limpieza automática. *Por qué:* los plugins comparten archivos de trabajo en disco. **Integración:** Sistema de archivos. |
| **9.** **Re-OCR: commit en BD primero, después mueve archivo y miniatura bajo `FileLock`**<br>`src/documents/tasks.py:update_document_content_maybe_archive_file@344` (`transaction@394`, `FileLock@446`, mover archivo `@449`, miniatura `@450`)<br>Interfaz: Implícita. Cobertura: Parcial. | Confirma la actualización en BD y luego mueve archivo y miniatura bajo bloqueo. **M** fin del OCR de Re-OCR. **D** confirmación en BD, luego archivo y miniatura. **E** si falla entre ambos pasos, `archive_filename` apunta a un archivo no movido y la tarea figura SUCCESS. *Por qué:* publica el resultado del OCR en BD y disco. **Integración:** ORM + sistema de archivos. |

##### 7. Dependencias externas

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Librería OCRmyPDF (lanza Tesseract, Ghostscript, unpaper y qpdf)**<br>`src/paperless/parsers/tesseract.py:RasterisedDocumentParser.parse@493-659` (`import ocrmypdf@503`, `ocrmypdf.ocr@602`, reintento `@639`)<br>Interfaz: Directa. Cobertura: Parcial. | Librería de Python que ejecuta el OCR local y lanza esos programas. **M** `parse` local. **D** argumentos de ocrmypdf -> texto y PDF. **E** sin timeout por llamada; solo rige el límite global de Celery. **Integración:** Llamada interna + subproceso. |
| **2.** **Conversión PDF/A con Ghostscript sin OCR, vía API privada de ocrmypdf**<br>`src/paperless/parsers/tesseract.py:_convert_pdf_to_pdfa@436` (`@446`, `@447`, `generate_pdfa_ps@459`, `generate_pdfa@469`)<br>Interfaz: Directa. Cobertura: Parcial. | Convierte a PDF/A sin OCR con módulos internos de ocrmypdf (`_exec.ghostscript` y `pdfa`), sin subproceso propio. **M** modo OFF. **D** PDF -> PDF/A. **E** ata el servicio a una versión concreta de ocrmypdf. **Integración:** Llamada interna. |
| **3.** **OCR remoto: Azure Document Intelligence por HTTPS**<br>`src/paperless/parsers/remote.py@441-495` (función contenedora no nombrada; `AzureKeyCredential@469`, `file.open` y `f.read@483-484`, `begin_analyze_document@485`)<br>Interfaz: Directa. Cobertura: Parcial. | Envía el archivo completo, leído en memoria, a Azure y se autentica solo con clave (`AzureKeyCredential`). **M** `parse` remoto. **D** archivo completo en memoria -> texto. **E** inactivo por defecto; la clave se guarda en texto plano en BD. **Integración:** HTTP saliente (HTTPS). |
| **4.** **Índice de texto completo Tantivy (binding nativo), actualizado por Re-OCR**<br>`src/documents/search/_backend.py:import tantivy@21`; `src/documents/tasks.py:update_document_content_maybe_archive_file@344` (`add_or_update@458`)<br>Interfaz: Directa. Cobertura: Parcial. | Motor de búsqueda incrustado en el proceso; Re-OCR lo actualiza con `add_or_update`. **M** fin de Re-OCR. **D** documento -> índice. **E** el índice se actualiza en el mismo proceso. **Integración:** Llamada interna (binding nativo). |
| **5.** **Actualización del índice LLM tras Re-OCR**<br>`src/documents/tasks.py@460-462` (`AIConfig@460`, `llm_index_add_or_update_document@462`); `src/paperless_ai/indexing.py:llm_index_add_or_update_document@512`, `update_llm_index@416`<br>Interfaz: Directa. Cobertura: Parcial. | Actualiza el índice LLM con el proveedor de IA configurado. **M** fin de Re-OCR con LLM habilitado. **D** documento -> índice. **E** los errores de timeout se capturan en la misma tarea. **Integración:** Llamada interna (+ red si el proveedor es externo). |
| **6.** **`pdftotext` (poppler) para extraer texto de PDFs**<br>`src/paperless/parsers/utils.py:extract_pdf_text@68` (`run_subprocess@92`), `pdf_born_digital_text@169` (llama a `@192`); invocadores `src/paperless/parsers/tesseract.py@263` y `remote.py@277`<br>Interfaz: Directa. Cobertura: Parcial. | Extrae el texto de un PDF con `-layout` en un directorio temporal; lo usan el parser de Tesseract, el remoto y la comprobación de texto nativo. **M** después del OCR y en la comprobación de texto nativo. **D** PDF -> texto. **E** devuelve `None` si falla o no es PDF. **Integración:** Subproceso. |

##### 8. Consumidores downstream

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **Tres señales Django definen el fan-out posterior al OCR**<br>`src/documents/signals/__init__.py@3-5`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Declara las señales (avisos de Django que ejecutan las funciones conectadas) `document_consumption_started`, `document_consumption_finished` y `document_updated`. **M** arranque de la aplicación (`ready`). **D** tres señales. **E** la definición no ejecuta nada. *Por qué:* comunican el resultado del OCR sin llamada explícita. **Integración:** Señal de Django. |
| **2.** **Emisores de señales**<br>`src/documents/consumer.py:ConsumerPlugin.run@489`, `@673-681`, `@755-759`; `src/documents/tasks.py:bulk_update_documents@325`; `src/documents/views.py:update@1325` (envío `@1327`), `@2307`, `@2382` (funciones contenedoras de estos dos últimos no leídas)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | `run` emite `started` antes del OCR y `finished` dentro de `transaction.atomic()`, antes de copiar los archivos (si la copia falla, se revierte); `updated` solo para nuevas versiones (apunta al documento raíz, `skip_ai_index=True`); `bulk_update_documents` y las vistas también emiten. **M** consumo, cambios masivos y acciones en vistas. **D** `finished`: `document`, `logging_group`, `classifier`, `original_file`; `updated`: `document` y `skip_ai_index`. **E** Re-OCR no emite ninguna. *Por qué:* origen de las señales que activan a los consumidores del texto OCR. **Integración:** Señal de Django. |
| **3.** **`document_consumption_finished` -> etiqueta de bandeja y cuatro matchers**<br>`src/documents/apps.py:ready@24-28`; `src/documents/signals/handlers.py:add_inbox_tags@82`, `set_correspondent@95`, `set_document_type@156`, `set_tags@217`, `set_storage_path@282`<br>Interfaz: Implícita. Cobertura: Parcial. | Agregan la etiqueta de bandeja y ejecutan cuatro matchers (reglas de coincidencia) que asignan corresponsal, tipo, etiquetas y ruta de almacenamiento a partir del texto OCR. **M** tras crear el documento. **D** `Document` con `content`. **E** no corren tras Re-OCR. *Por qué:* reaccionan por señal al texto OCR guardado. **Integración:** Señal de Django (síncrona). |
| **4.** **El matching lee el texto OCR**<br>`src/documents/matching.py:match_correspondents@47`, `match_document_types@77`, `match_tags@106`, `match_storage_paths@135`, `matches@165` (`get_effective_content@168`)<br>Interfaz: Implícita. Cobertura: Parcial. | El clasificador predice corresponsal, tipo, etiquetas y ruta a partir de `document.suggestion_content`, el texto OCR efectivo. **M** dentro de `finished` (matchers -> clasificador). **D** `suggestion_content` -> predicciones. **E** ninguno propio. *Por qué:* lee el texto OCR de la BD. **Integración:** Llamada interna. |
| **5.** **`document_consumption_finished` -> índice Tantivy**<br>`src/documents/apps.py:ready@29` (otra vez en `@31`); `src/documents/signals/handlers.py:add_to_index@795`; `src/documents/search/_backend.py:TantivyBackend.add_or_update@678`<br>Interfaz: Implícita. Cobertura: Parcial. | Agrega o actualiza el documento en el índice leyendo `Document.content`. **M** mismo momento de `finished`. **D** `Document.content` -> entrada de índice. **E** el documento queda buscable; `apps.py` conecta `add_to_index` dos veces y Django ignora el duplicado (comportamiento del framework, no leído en las fuentes); Re-OCR actualiza el índice a mano. *Por qué:* reacciona por señal al texto OCR y lo indexa. **Integración:** Señal + llamada interna (`add_to_index` -> `TantivyBackend.add_or_update`). |
| **6.** **`document_consumption_finished` -> workflows (documento añadido)**<br>`src/documents/apps.py:ready@30`; `src/documents/signals/handlers.py:run_workflows_added@806` -> `run_workflows@857` (llamada `@813`)<br>Interfaz: Implícita. Cobertura: Parcial. | Inicia los workflows de documento añadido, que leen `Document.content`. **M** mismo momento de `finished`. **D** documento y su contenido. **E** ejecuta las acciones de los workflows; no corre tras Re-OCR. *Por qué:* reacciona por señal al resultado del consumo. **Integración:** Señal de Django. |
| **7.** **`document_consumption_finished` -> índice LLM (por tarea)**<br>`src/documents/apps.py:ready@32`; `src/documents/signals/handlers.py:add_or_update_document_in_llm_index@1420`; tarea `update_document_in_llm_index` en `src/documents/tasks.py` (línea no indicada); `src/paperless_ai/indexing.py:llm_index_add_or_update_document@512` (`document.content@691`)<br>Interfaz: Implícita. Cobertura: Parcial. | Si `llm_index_enabled` está activo y no llega `skip_ai_index`, encola con `apply_async` la tarea `update_document_in_llm_index`; el worker actualiza el índice LLM (búsqueda por IA) leyendo `Document.content`. **M** mismo momento de `finished`; el receptor también está conectado a `document_updated`. **D** `document`. **E** en el consumo no se encola dos veces (`updated` va con `skip_ai_index=True`); Re-OCR actualiza el índice por su cuenta; la documentación habla de actualización por horario (`administration.md:556`) y el código además actualiza por documento. *Por qué:* reacciona por señal al texto OCR. **Integración:** Señal + Celery (+ red si el proveedor es externo). |
| **8.** **Handler conectado en tiempo de ejecución para `document_consumption_finished` (quitar contraseña)**<br>`src/documents/workflows/actions.py@308` (`document_consumption_finished.connect(handler, weak=False)`), dentro de la función de la acción que quita contraseñas (función contenedora no nombrada)<br>Interfaz: Implícita. Cobertura: Parcial. | Handler de un solo uso, conectado cuando un workflow con acción "quitar contraseña" corre sobre un documento en consumo; al terminar llama a `execute_password_removal_action` y se desconecta. **M** consumo de un documento con ese workflow. **D** `document` y `original_file` de la señal. **E** quita la contraseña del documento ya consumido (`bulk_edit.remove_password` con `update_document=True`); no es receptor fijo de `apps.py`. *Por qué:* se conecta a la señal de fin sin aparecer en `apps.py`. Cobertura Parcial (`usage.md:643` dice que la eliminación se difiere hasta después del consumo inicial). **Integración:** Señal de Django. |
| **9.** **Receptores de `document_updated`**<br>`src/documents/apps.py:ready@33-35`; `src/documents/signals/handlers.py:run_workflows_updated@822`, `send_websocket_document_updated@835`<br>Interfaz: Implícita. Cobertura: Parcial. | Ejecutan workflows de actualización, envían refresco por websocket (canal en tiempo real con el navegador) y encolan el índice LLM (salvo `skip_ai_index`). **M** consumo de nueva versión (documento raíz), vistas y `bulk_update_documents`. **D** documento. **E** no se dispara en Re-OCR. *Por qué:* reaccionan por señal a un cambio del documento. **Integración:** Señal de Django. |
| **10.** **`post_save` sobre `Document`**<br>`src/documents/signals/handlers.py:update_filename_and_move_files@435` (decoradores `@432-434`), `update_llm_suggestions_cache@742` (decorador `@741`)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Se dispara al guardar con `save()`, no con `.update()`; mueve y renombra archivos y refresca la caché de sugerencias LLM. **M** cada `save()`. **D** documento. **E** Re-OCR la evita al usar `.update()`. *Por qué:* reacciona por señal al guardado. **Integración:** Señal de Django. |
| **11.** **Carga y entrenamiento del clasificador**<br>`src/documents/classifier.py:load_classifier@156`, `DocumentClassifier@198`; `src/documents/consumer.py@586`; `src/documents/views.py@1563`; `src/documents/management/commands/document_retagger.py@258`; `src/documents/tasks.py:train_classifier@146`<br>Interfaz: Implícita. Cobertura: Parcial. | `load_classifier` carga el clasificador desde disco; `train_classifier` lo entrena con el texto OCR; también lo invocan una vista y `document_retagger`. **M** inicio del consumo; entrenamiento programado o por comando. **D** modelo en disco; entrena con `content`. **E** sugerencias y matchers dependen del modelo. *Por qué:* el clasificador depende del texto OCR guardado. **Integración:** Llamada interna + Celery. |
| **12.** **Los workflows leen el texto OCR en un solo lugar**<br>`src/documents/workflows/ai.py@141` (`document.content.strip()`)<br>Interfaz: Implícita. Cobertura: Parcial. | Los workflows con IA leen `document.content`, así que dependen del contenido escrito por el OCR. **M** workflow con acción de IA. **D** texto OCR. **E** depende de que el OCR haya escrito `content`. *Por qué:* lectura en BD del texto OCR. **Integración:** Llamada interna + ORM (lectura). |
| **13.** **Lectores LLM/IA de `content`**<br>`src/paperless_ai/embedding.py@136`; `src/paperless_ai/ai_classifier.py@116` (`content[:4000]`), `@238` (`similar.content[:1000]`); `src/paperless_ai/indexing.py@691`<br>Interfaz: Implícita. Cobertura: No evaluado. | Los componentes de IA leen el texto OCR para embeddings, sugerencias de clasificación e indexación LLM. **M** generar embeddings, sugerencias o índice. **D** `content[:4000]` y `similar.content[:1000]`. **E** el texto puede salir a un proveedor externo. *Por qué:* leen el texto OCR de la BD. **Integración:** Llamada interna (+ HTTP saliente posible). |
| **14.** **Vistas API sobre los artefactos OCR**<br>`src/documents/views.py:suggestions@1545`, `preview@1789`, `thumb@1818`, `download@1836`, `file_response@1430`, `original_requested@1370`<br>Interfaz: Implícita. Cobertura: No evaluado. | Entregan por HTTP los artefactos del OCR; `preview` y `download` (por `file_response`) sirven el PDF de archivo si existe y no se pidió `?original=true`, si no el original (`download` como adjunto y con `follow_formatting` opcional, `preview` en línea); `thumb` sirve la miniatura WebP. **M** petición HTTP del cliente. **D** sugerencias, imagen o archivo. **E** lectura; resuelven antes el documento efectivo de la cadena de versiones y devuelven 403 sin permiso. *Por qué:* leen los archivos y textos que dejó el OCR. **Integración:** HTTP entrante. |
| **15.** **Invalidación de caché**<br>`src/documents/caching.py:clear_document_caches@315`; `src/documents/tasks.py@324`, `@464`, `@751`; `src/documents/signals/handlers.py@612`<br>Interfaz: Implícita. Cobertura: No evaluado. | Invalida las cachés del documento; la llaman la actualización masiva, Re-OCR, una tarea de indexación y un handler de señal. **M** tras cambios de contenido. **D** claves de caché del documento. **E** si también limpia la caché de sugerencias LLM no se verificó. *Por qué:* sigue a un cambio del texto OCR. **Integración:** Llamada interna. |

##### 9. Notificaciones y estado

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **`ProgressManager.send_progress` y `BaseStatusManager.send` (`group_send("status_updates")`)**<br>`src/documents/plugins/helpers.py:ProgressManager@119`, `send_progress@125`, `BaseStatusManager@75`, `send@107` (`group_send@116`); `ProgressUpdateData@30`, `StatusUpdatePayload@43`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | `send_progress` arma un mensaje `status_update` y `send` lo transmite con `group_send` (envío a todos los clientes del canal `status_updates`) para que los usuarios vean el avance. **M** cada hito o fallo del consumo. **D** archivo, `task_id`, progreso, estado, mensaje, `document_id`, `owner_id`, `users_can_view`, `groups_can_view`. **E** difusión a los clientes conectados. *Por qué:* comunica el estado del OCR por websocket sin que el OCR llame a la interfaz. **Integración:** Mensajería (Channels sobre Redis). |
| **2.** **Hitos de progreso del consumo: 0, 20, 70, 90, 95, 100**<br>`src/documents/consumer.py:ConsumerPlugin.run` envíos `@516`, `@537`, `@551`, `@588`, `@797`; `ConsumerPreflightPlugin@978` (`run@1065`, envío `@1066-1070`); `ConsumerStatusShortMessage@103-121`; `src/documents/plugins/helpers.py:ProgressStatusOptions@15`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Informa el avance: 0 inicio, 20 análisis, 70 miniatura, 90 fecha, 95 guardado y 100 fin con el id del documento. **M** etapas del consumo (`run` -> `ProgressManager`). **D** porcentajes indicados. **E** no se envía nada entre 20 % y 70 %. *Por qué:* comunica el avance sin llamada del OCR. **Integración:** Mensajería. |
| **3.** **`StatusConsumer` (websocket)**<br>`src/paperless/consumers.py:StatusConsumer@23` (`HEARTBEAT_INTERVAL@19`, `_can_view@30-41`, `connect@43`, `status_update@70`, `documents_deleted@76-80`, `document_updated@82-86`); `src/paperless/urls.py@427` (`ws/status/`)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Une al navegador al canal `status_updates`, cierra conexiones sin autenticar, reenvía `status_update` y `document_updated` solo si `_can_view` lo permite y mantiene la conexión con un latido cada 30 s. **M** conexión y cada mensaje del grupo. **D** `status_update` y `document_updated` filtrados; `documents_deleted` sin filtro (no pasa por `_can_view`). **E** cierra conexiones sin autenticar. *Por qué:* entrega el estado del OCR al navegador sin llamada del OCR. **Integración:** WebSocket. |
| **4.** **Un consumo fallido envía dos mensajes FAILED**<br>`src/documents/consumer.py:_send_progress@206` (permisos `@220-224`), `_fail@227` (envío `@234`, `raise ConsumerError@236`); `src/documents/tasks.py:consume_file@263-271` (envío `@265`, `raise@271`); `src/paperless/consumers.py:_can_view@30-41`<br>Interfaz: Implícita. Cobertura: Parcial. | Un primer FAILED con permisos desde `_fail` y un segundo, sin permisos, desde el bucle de plugins de `consume_file`, que relanza la excepción. **M** fallo del consumo. **D** dos mensajes FAILED; el segundo sin permisos. **E** `_fail` lanza `ConsumerError`; sin propietario ni listas, `_can_view` deja pasar solo a superusuarios. *Por qué:* comunica el fallo del OCR por mensajes. **Integración:** Mensajería. |
| **5.** **PDF cifrado o firmado no es error**<br>`src/paperless/parsers/tesseract.py:RasterisedDocumentParser.parse@611-617` (`except (DigitalSignatureError, EncryptedPdfError)@611`, aviso `@612-615`, texto conservado `@616-617`)<br>Interfaz: Implícita. Cobertura: Parcial. | Ante un PDF cifrado o firmado solo se registra un aviso y se conserva el texto original; no hay `ParseError` ni FAILED. **M** durante `parse`. **D** `DigitalSignatureError` o `EncryptedPdfError`. **E** queda solo en un log. *Por qué:* define qué resultado del OCR llega a los usuarios y cuál queda en un log. **Integración:** Llamada interna. |
| **6.** **Textos de fallo para el usuario vía `_fail`**<br>`src/documents/consumer.py:ConsumerStatusShortMessage@103-121`, `pre_check_file_exists@989` (`FILE_NOT_FOUND@998-1001`), `pre_check_duplicate@1003` (envío `@1047`), `run_pre_consume_script@290` (`PRE_CONSUME_SCRIPT_NOT_FOUND@300`, `PRE_CONSUME_SCRIPT_ERROR@326`), `run_post_consume_script@332` (`POST_CONSUME_SCRIPT_ERROR@395`), `UNSUPPORTED_TYPE@473`<br>Interfaz: Implícita. Cobertura: Parcial. | `_fail` envía mensajes legibles (archivo no encontrado, tipo no soportado, errores de scripts, duplicados y de número de serie ASN). **M** fallo concreto (`_fail` y `pre_check_*` -> progreso). **D** enumeración de mensajes de fallo. **E** el usuario ve la causa; la guarda de duplicados envía FAILED por sí misma. *Por qué:* comunica la causa del fallo al usuario. **Integración:** Mensajería. |
| **7.** **`send_websocket_document_updated`**<br>`src/documents/signals/handlers.py:send_websocket_document_updated@835` (`refresh_from_db@841`, `from_document@845`, envío `@848`, campos `@849-853`); `src/documents/plugins/helpers.py:DocumentsStatusManager@153`, `send_document_updated@163`; `src/documents/apps.py@34`; `src/documents/tasks.py@644`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Receptor de `document_updated` que refresca el documento y envía por websocket sus datos. **M** emisión de `document_updated` (en el consumo, solo nuevas versiones). **D** `document_id`, `modified`, `owner_id`, `users_can_view`, `groups_can_view`. **E** `refresh_from_db`; los workflows programados lo llaman directo porque no disparan la señal. *Por qué:* avisa a la interfaz por señal y websocket. **Integración:** Señal + mensajería (-> `DocumentsStatusManager`). |
| **8.** **Re-OCR no notifica nada**<br>`src/documents/tasks.py:update_document_content_maybe_archive_file@344-469`<br>Interfaz: Implícita. Cobertura: Sin cobertura. | La tarea no usa `ProgressManager`, ni envía `document_updated`, ni llama a websocket. **M** fin de Re-OCR. **D** sin mensaje. **E** la interfaz solo se entera por `PaperlessTask`. *Por qué:* describe la ausencia de aviso tras Re-OCR. **Integración:** Ninguna. |
| **9.** **`PaperlessTask` expuesta en solo lectura por la API (serializadores V9 o V10)**<br>`src/documents/views.py:TasksViewSet@4436` (`get_serializer_class@4486-4490`); `src/documents/serialisers.py:TaskSerializerV10@2617`, `TaskSerializerV9@2662`, `TaskSummarySerializer@2782`<br>Interfaz: Implícita. Cobertura: Parcial. | Expone las tareas para que los operadores vean su resultado; el serializador depende de la versión de la API (V9 si es menor que 10, V10 en otro caso). **M** petición HTTP (cliente -> `TasksViewSet`). **D** `PaperlessTask` serializada. **E** solo lectura. *Por qué:* comunica el estado de las tareas OCR por la API. **Integración:** HTTP entrante. |
| **10.** **La API expone el texto OCR**<br>`src/documents/serialisers.py:DocumentSerializer@1040`, `to_representation@1143-1154` (llamada `@1152`, truncado `@1154`)<br>Interfaz: Implícita. Cobertura: Parcial. | Pone en `content` el resultado de `get_effective_content()` y lo trunca a 550 caracteres cuando `truncate_content` está activo. **M** petición de documento (cliente -> `DocumentSerializer`). **D** `content` (texto OCR efectivo). **E** lectura. *Por qué:* entrega el texto OCR guardado sin llamada del OCR. **Integración:** HTTP entrante. |
| **11.** **Servicio websocket del frontend**<br>`src-ui/src/app/services/websocket-status.service.ts:WebsocketStatusType@10-15`, `canViewMessage@219` (`@224`, `@241`, `@286`)<br>Interfaz: Implícita. Cobertura: Sin cobertura. | Recibe en el navegador `status_update`, `documents_deleted`, `document_updated` y `heartbeat`. **M** llegada de mensajes. **D** los cuatro tipos de mensaje. **E** `canViewMessage` replica `_can_view` pero devuelve verdadero si `owner_id` está vacío (más laxo que el servidor). *Por qué:* recibe en el navegador los mensajes de estado del OCR. **Integración:** WebSocket. |

##### 10. Manejo de errores

| Punto de interacción | Detalle |
| --- | --- |
| **1.** **`ParseError`: fallo irrecuperable de OCR**<br>`src/documents/parsers.py:ParseError@201`; `src/paperless/parsers/tesseract.py@647`, `@650`; `src/documents/consumer.py:ConsumerPlugin.run@565`<br>Interfaz: Directa. Cobertura: Parcial. | Los parsers lo lanzan ante un fallo irrecuperable; `run` lo captura (igual que cualquier otra `Exception`) y llama a `_fail(...)`. **M** fallo en `parse`. **D** `ParseError`. **E** `_fail` envía FAILED por websocket y lanza `ConsumerError`; sin reintento. **Integración:** Excepción. |
| **2.** **`ConsumerError` y `ConsumeFileDuplicateError`**<br>`src/documents/consumer.py:ConsumerError@90`, `ConsumeFileDuplicateError@94`, `_fail@227` (`raise@236`); `src/documents/tasks.py:consume_file@256`, `@263`, `@271`<br>Interfaz: Directa. Cobertura: Sin cobertura. | `_fail` lanza `ConsumerError`; el bucle de `consume_file` captura primero `ConsumeFileDuplicateError` y luego cualquier `Exception`, que relanza. **M** fallo del consumo (`_fail` -> bucle de `consume_file`). **D** `ConsumerError` y `ConsumeFileDuplicateError` (subclase). **E** un duplicado devuelve `ConsumeFileDuplicateResult`; otro error se relanza y la tarea falla una sola vez. **Integración:** Excepción. |

#### Flujos técnicos considerados

##### Entrantes (cliente a monolito)

- **Subida y reprocesado:** la subida web, la subida de nueva versión y el reprocesado son vistas de Django que reciben la petición y encolan la tarea correspondiente.
- **Lectura de resultados:** `suggestions`, `preview`, `thumb`, `download`, las vistas de búsqueda, `TasksViewSet` (solo lectura) y `DocumentSerializer`, que expone el texto OCR en `content`, truncado a 550 caracteres cuando `truncate_content` está activo.

##### Salientes (monolito a servicios externos)

- **Azure Document Intelligence (HTTPS):** recibe el archivo completo, con autenticación solo por clave. Está inactivo por defecto y lo protege la guarda SSRF.
- **Tika y Gotenberg (HTTP):** usan `CELERY_TASK_TIME_LIMIT` como timeout; el `TikaClient` del parser de correo no tiene timeout.
- **Proveedor de IA y webhooks de workflows:** los webhooks no envían el texto OCR, pero pueden enviar el archivo original si la acción tiene `include_document`.

##### Tareas asíncronas (Celery)

- **Encolado:** `apply_async`, firmas `.s` dentro de un chord o grupo, tarea programada de correo y comando `document_consumer`.
- **Tareas del flujo OCR:** `consume_file`, Re-OCR, `index_document`, `remove_document_from_index`, `train_classifier`, `bulk_update_documents` y `update_document_in_llm_index`.
- **Tareas con reintentos propios:** `apply_ai_suggestions` y `send_webhook` quedan fuera del flujo OCR, pero se mencionan porque, junto con la indexación, son las únicas tareas con reintentos automáticos.
- **Seguimiento:** los eventos del ciclo de vida de Celery crean y actualizan `PaperlessTask`, y `worker_process_init` registra los parsers integrados.
- **Reintentos y plazos:** `consume_file` y Re-OCR no se reintentan; el único plazo es un límite duro de 1800 s; la concurrencia por defecto es 1; el chord de correo registra los fallos con un errback.

##### Señales de Django

- **Definidas:** `document_consumption_started` (sin receptor), `document_consumption_finished` y `document_updated`.
- **Emisores:** `ConsumerPlugin.run` emite `started` y `finished`; `updated` solo para nuevas versiones (apunta al documento raíz, con `skip_ai_index=True`). `bulk_update_documents` y las vistas también emiten. `finished` se emite dentro de `transaction.atomic()`, antes de copiar los archivos.
- **`document_consumption_finished`:** receptores fijos (etiqueta de bandeja, cuatro matchers, índice Tantivy, workflows de documento añadido e índice LLM) y uno condicional (handler de un solo uso de la acción de quitar contraseña).
- **`document_updated`:** workflows de actualización, refresco por websocket e índice LLM.
- **`post_save` sobre `Document`:** mueve archivos y refresca la caché de sugerencias LLM; solo se dispara con `save()`.
- **Re-OCR:** no emite ninguna señal, porque usa `.update()`.

##### Llamadas internas a funciones o métodos

- **Orquestación:** `consume_file` recorre la cadena de plugins y llama a `ConsumerPlugin.run`. El orden dentro de `run` es: detección MIME, recuperación con qpdf, `get_parser_for_file`, `configure`, `should_produce_archive`, `parse`, accesores, `_store`, señal `finished`, bloqueo y escritura de archivos, `document.save()` y script post-consumo.
- **Contrato del parser:** `parse` no devuelve nada; el resultado se lee con `get_text`, `get_date`, `get_archive_path`, `get_thumbnail` y `get_page_count`.
- **Plugin de fecha:** se usa cuando `get_date` devuelve `None`, lo que ocurre siempre con Tesseract y con el parser remoto.
- **Configuración:** `OcrConfig` y `RemoteOCRConfig` consultan la base de datos en cada instanciación.
- **Otras llamadas:** matchers hacia el clasificador e invalidación de caché con `clear_document_caches`.
- **Subprocesos:** `ocrmypdf` lanza Tesseract, Ghostscript, unpaper y qpdf; además qpdf directo, scripts pre y post consumo, `pdftotext`, `tesseract --list-langs` e ImageMagick.

##### Acceso al sistema de archivos

- **Entrada y staging:** subidas web y de versión, acciones masivas, códigos de barras y correo dejan el archivo en carpetas `mkdtemp` bajo `SCRATCH_DIR`. Estas carpetas nunca se eliminan y el verificador de integridad no escanea `SCRATCH_DIR`.
- **Carpeta de consumo:** vigilada por `document_consumer`.
- **Temporales de ejecución:** `TemporaryDirectory` en `consume_file` y en el consumo; cada parser crea su `mkdtemp` y lo borra con `rmtree` al salir.
- **Colocación final:** original, miniatura y archivo bajo `FileLock(MEDIA_LOCK)` con nombres únicos.
- **Salidas del OCR:** PDF de archivo (`get_archive_path`) y miniatura WebP (`get_thumbnail`).

##### Consultas ORM

- **Escrituras del consumo:** `Document.objects.create` en `_store`; `apply_overrides` con `save()`; bloque con `FileLock` y `save()`; `_create_version_from_root` para versiones.
- **Re-OCR:** `.update()` solo sobre `content`, `archive_checksum` y `archive_filename`, más un `LogEntry` de auditoría.
- **Restricciones:** `content_length` generado por la base de datos; `checksum` sin restricción única; `filename`, `archive_filename` y `archive_serial_number` únicos.
- **Estado y errores:** filas `PaperlessTask` y `ProcessedMail` (en el errback de correo).
- **Lecturas:** `ApplicationConfiguration` en cada instanciación y `Document.content` leído por matchers, índices, workflows e IA.

##### Mensajería y colas

- **Redis:** es el único mecanismo de mensajería del sistema. Sirve de broker y backend de resultados de Celery, y también de servidor de Channels. Los resultados expiran a la hora.
- **Channels y websocket:** `ProgressManager.send_progress` transmite con `group_send("status_updates")`; `StatusConsumer` atiende `ws/status/` con latido cada 30 s; los mensajes son `status_update`, `documents_deleted`, `document_updated` y `heartbeat`.
- **Fallos:** un consumo fallido envía dos mensajes FAILED y Re-OCR no notifica nada.

##### Observaciones transversales

- **Punto de convergencia:** todos los puntos de entrada convergen en `consume_file`, salvo Re-OCR, que es el único flujo que combina `.update()`, movimiento de archivos e índices manuales sin emitir señales.
- **Salida del texto OCR:** puede salir del monolito por OCR remoto (Azure) y por la IA. Los webhooks no lo envían, pero sí pueden enviar el archivo original si la acción tiene `include_document`.
- **Dependencia común:** Redis lo comparten Celery y Channels.  

#### Flujos de datos extremo a extremo

**Recorrido general:** cualquier entrada encola la tarea `consume_file` (Celery, con Redis como broker). Esta ejecuta `ConsumerPlugin.run`, que invoca al parser (OCR), guarda el resultado con `_store` y emite señales que activan los índices, la API y el websocket.

```text
Entrada -> consume_file (Celery + Redis) -> ConsumerPlugin.run -> Parser (OCR)
        -> _store (BD + disco) -> Señales -> Índices -> API y websocket
```

**Datos que viajan:** archivo original, texto OCR (`content`), PDF de archivo (copia PDF con texto buscable), miniatura WebP, número de páginas, metadatos y mensajes de estado.

##### Visión general por etapa

| Etapa | Dato que viaja | Estructura | Dónde queda o quién lo consume |
| --- | --- | --- | --- |
| Carga | Archivo y metadatos | `ConsumableDocument` (fuente, ruta del original, `root_document_id`, `mailrule_id`, MIME) y `DocumentMetadataOverrides` (incluye `remote_ocr`) | Carpeta temporal en `SCRATCH_DIR` o carpeta de consumo; tarea en Redis; fila `PaperlessTask` en PENDING |
| Preparación | Copia de trabajo | Archivo en `TemporaryDirectory`, MIME detectado, PDF reparado con qpdf si hace falta | Solo durante la tarea |
| OCR | Texto, fecha candidata, PDF de archivo, miniatura, número de páginas | Estado interno del parser, leído con accesores | Temporales del parser hasta que el consumidor los lee |
| Almacenamiento | Documento y archivos | Fila `Document` (ORM) y archivos bajo `FileLock(MEDIA_LOCK)` | Base de datos y carpeta de medios (original, archivo, miniatura) |
| Indexación | `content` | Índice Tantivy, índice LLM (por tarea), clasificador | Índices y modelo de clasificación |
| Visualización y búsqueda | Texto truncado, archivos, estados | Respuestas de la API y mensajes websocket | Cliente web |

##### 1. Carga

- **Entradas:** subida web y de nueva versión, carpeta de consumo, correo (adjuntos y `.eml`), acciones masivas (rotar, fusionar, dividir, borrar páginas, editar PDF, quitar contraseña) y división por código de barras. Todas encolan `consume_file`; Re-OCR usa su propia tarea.
- **Dónde queda el archivo:** la subida web, las acciones masivas, los códigos de barras y el correo lo dejan en una carpeta temporal propia (`mkdtemp`) bajo `SCRATCH_DIR`. Esas carpetas de entrada no se eliminan nunca; solo se borran los archivos de dentro. La carpeta de consumo es distinta: es la carpeta vigilada y el archivo se retira de ella al guardarse.
- **Encolado:** `consume_file(input_doc, overrides)` viaja por Redis y, al publicarse, se crea la fila `PaperlessTask` en PENDING.
- **OCR remoto:** lo decide quien encola, mediante `overrides.remote_ocr`.
- **Comprobaciones previas** (`ConsumerPreflightPlugin`): existencia del archivo y duplicados por checksum. Con `CONSUMER_DELETE_DUPLICATES` se borra el original, se envía FAILED y `consume_file` devuelve `ConsumeFileDuplicateResult`; sin esa opción solo se avisa y el consumo continúa. El primer progreso es 0 %.

##### 2. Preparación (ConsumerPlugin.run)

- **Copia de trabajo:** `consume_file` abre un `TemporaryDirectory` bajo `SCRATCH_DIR` (este sí se limpia solo) y `run` crea la copia de trabajo.
- **Tipo de archivo:** detecta el MIME con `magic.from_file`. Si es un PDF con MIME incorrecto, qpdf lo reescribe sobre la copia; si falla, se registra y se ignora.
- **Selección del parser:** calcula `allow_remote` con `overrides.remote_ocr` o `RemoteOCRConfig().remote_ocr_by_default` y `get_parser_for_file` elige el parser. Si el tipo no se soporta, falla con `UNSUPPORTED_TYPE`.
- **Señal y script previo:** emite `document_consumption_started` (sin receptores) y ejecuta el script de pre-consumo, cuyo fallo aborta el consumo.
- **Contexto:** llama a `configure(ParserContext(mailrule_id))`; ambos parsers lo ignoran.

##### 3. OCR

- **Configuración:** `OcrConfig` y `RemoteOCRConfig` leen la fila única de `ApplicationConfiguration` y luego los settings, en cada instanciación. Idioma, modo y tipo de salida no son argumentos de `parse()`.
- **PDF de archivo:** `should_produce_archive` decide si se genera, con comprobación de texto nativo mediante `pdftotext`.
- **Ejecución:** `parse(working_copy, mime_type, produce_archive)` devuelve `None` y guarda el resultado en el parser.
  - **Local (Tesseract):** `ocrmypdf.ocr` lanza Tesseract, Ghostscript, unpaper y qpdf.
  - **Remoto (Azure):** envía el archivo completo por HTTPS y escribe `archive.pdf` en un directorio temporal. Está inactivo salvo que haya credenciales configuradas.
- **Lectura del resultado:** miniatura WebP, texto (`get_text`), fecha, ruta del PDF de archivo, número de páginas y carga del clasificador. Ni Tesseract ni el parser remoto devuelven fecha, así que siempre corre el plugin de fecha sobre nombre y texto.
- **Progreso por websocket:** 20 % (análisis), 70 % (miniatura), 90 % (fecha) y 95 % (guardado). Entre 20 % y 70 % no se envía nada mientras corre `parse`.
- **Errores:**
  - PDF cifrado o firmado: solo un aviso, conserva el texto original, sin FAILED.
  - Sin texto encontrado: reintenta forzando OCR.
  - Otro fallo: `ParseError`, que `run` captura y pasa a `_fail(...)`, que envía FAILED y lanza `ConsumerError`. Ese fallo genera dos mensajes FAILED (ver sección 10).

##### 4. Almacenamiento

- **Registro del documento:** `_store` crea el `Document` con `title`, `content`, `mime_type`, `checksum`, `created`, `modified`, `page_count` y `original_filename`. Luego `apply_overrides` y `save()` escriben propietario, corresponsal, tipo, etiquetas, ruta de almacenamiento, ASN y etiqueta de versión, todo dentro de `transaction.atomic()`.
- **Señal de fin:** emite `document_consumption_finished`, aún dentro de la transacción y antes de copiar los archivos. Si la copia falla, se revierte la transacción.
- **Archivos:** bajo `FileLock(MEDIA_LOCK)` escribe original, miniatura y archivo con nombres únicos y fija `filename`, `archive_filename` y `archive_checksum`. Luego `document.save()` dispara `post_save`, que mueve archivos y refresca la caché de sugerencias LLM.
- **Nueva versión:** solo si el documento es una nueva versión (`root_document_id`) emite `document_updated` sobre el documento raíz, con `skip_ai_index=True`. En un documento nuevo no se emite.
- **Cierre:** borra el original y la copia de trabajo, ejecuta el script de post-consumo y envía el progreso 100 % con el id del documento. La base de datos calcula `content_length` (`GeneratedField`) y `PaperlessTask` recibe estado, fecha y resultado.

##### 5. Indexación y reacciones

- **Con `document_consumption_finished`:** etiqueta de bandeja, cuatro matchers (corresponsal, tipo, etiquetas, ruta de almacenamiento, vía `classifier.predict_*`), índice Tantivy, workflows de documento añadido, encolado del índice LLM y, si hay un workflow de quitar contraseña, un handler de un solo uso que se desconecta solo.
- **Con `document_updated`** (en el consumo, solo nuevas versiones): workflows de actualización y refresco por websocket; el índice LLM se omite por `skip_ai_index`.
- **Tareas diferidas:** `index_document` y `remove_document_from_index` se encolan con `countdown=60` cuando el bloqueo del índice se agota (`index_document` también desde `apply_ai_suggestions`); ambas reintentan hasta 5 veces por `SearchIndexLockError`. `train_classifier` entrena con el texto OCR.

##### 6. Visualización y búsqueda

- **API:** `preview`, `thumb`, `download` y `suggestions`. `preview` y `download` sirven el PDF de archivo si existe, salvo `?original=true`. `DocumentSerializer` pone en `content` el texto efectivo de la última versión, truncado a 550 caracteres si `truncate_content` está activo.
- **Estado de tareas:** `TasksViewSet` en solo lectura (serializadores V9 o V10).
- **Tiempo real:** el frontend recibe `status_update`, `documents_deleted`, `document_updated` y `heartbeat` (cada 30 s) por websocket. La configuración de OCR remoto se expone a la interfaz.
- **Búsqueda (lectura):** `search_ids`, `autocomplete` y `more_like_this_ids` sobre Tantivy, que devuelven ids de documentos permitidos al usuario.
- **Búsqueda (escritura fuera del consumo):** las vistas actualizan el índice al anotar, editar, borrar o versionar documentos, y `apply_ai_suggestions` usa `index_document.delay`.

##### 7. Variante: Re-OCR

- **Encolado:** la vista encola `update_document_content_maybe_archive_file(document_id, remote_ocr)`.
- **OCR:** elige el parser con `allow_remote`, llama a `configure(ParserContext())` vacío y ejecuta `parse` sobre el archivo existente.
- **Guardado:** en una transacción, `.update()` escribe solo `content`, `archive_checksum` y `archive_filename`, más un `LogEntry` de auditoría. Después, bajo `FileLock`, mueve archivo y miniatura.
- **Índices:** actualiza a mano Tantivy y el índice LLM (si está habilitado) y limpia cachés.
- **Resultado:** no emite señales ni notificaciones, y captura toda excepción, así que termina en SUCCESS aunque falle.

##### 8. Otras variantes de la carga

- **Nueva versión:** `_create_version_from_root` crea una fila enlazada al documento raíz, con su propietario y sin campos de archivo. Es el único caso en que el consumo emite `document_updated`.
- **Acciones masivas:** generan un PDF nuevo en un `mkdtemp` y lo consumen como documento nuevo, regenerando el texto.
- **Correo:** cada adjunto es un `consume_file` dentro de un chord (grupo de tareas con un callback final); `apply_mail_action` corre al terminar y, si falla una tarea del grupo, el errback registra un `ProcessedMail` en FAILED.
- **Código de barras:** cada pieza se consume por separado.

##### 9. Recorrido del texto OCR (content)

| Escribe | Lee |
|---|---|
| `_store` (consumo normal), `_create_version_from_root` (versiones), `.update()` en Re-OCR | Matchers (`suggestion_content`), Tantivy, workflows con IA, índice LLM, embeddings, clasificador de IA, `train_classifier` y el serializador de la API |

##### 10. Puntos de atención

- **Re-OCR falla en silencio:** termina en SUCCESS aunque falle y no avisa a la interfaz.
- **Re-OCR deja datos desalineados:** no vuelve a ejecutar etiquetas, corresponsal, workflows ni clasificador, y confirma en la base de datos antes de mover archivos; si falla en medio, `archive_filename` apunta a un archivo que no se movió.
- **Señal anticipada:** `document_consumption_finished` se emite dentro de la transacción, antes de copiar los archivos y de guardar `filename`, `archive_filename` y `archive_checksum`. Si la copia falla, se revierte la transacción.
- **`document_updated` es condicional:** no se emite al consumir un documento nuevo, solo una nueva versión; el índice LLM no se duplica gracias a `skip_ai_index`.
- **Doble mensaje de fallo:** un consumo fallido envía dos mensajes FAILED y el segundo no lleva permisos, así que solo los superusuarios lo ven.
- **Visibilidad en el navegador:** el filtro del frontend (`canViewMessage`) es más laxo que el del servidor (`_can_view`); manda el servidor.
- **Residuos en disco:** las carpetas de entrada en `SCRATCH_DIR` no se eliminan y el verificador de integridad no las revisa.
- **Sin reintentos ni timeouts:** `consume_file` y Re-OCR no se reintentan; el único plazo es el límite duro de 1800 s y ninguna llamada de OCR tiene timeout propio. Con concurrencia 1 por defecto, una llamada colgada ocupa el único espacio del worker.
- **Configuración sin copia fija:** se lee en cada instanciación, por lo que puede cambiar a mitad de un documento.
- **Credenciales:** la clave de Azure se guarda en texto plano en la base de datos.

#### Diagrama de secuencia del flujo OCR

```mermaid
sequenceDiagram
    autonumber
    participant Cola as Cola (Redis)
    participant W as Worker
    participant C as Consumidor
    participant O as Lector OCR
    participant BD as BD
    participant D as Disco
    participant S as Reacciones
    participant I as Índices
    participant WS as Avisos (WebSocket)

    rect rgba(48, 109, 223, 0.12)
        Note over Cola,W: 1. Recepción
        Cola->>W: Entrega el archivo (consume_file)
        W->>WS: Progreso 0%
        W->>C: Inicia el procesamiento (run)
    end

    rect rgba(73, 165, 103, 0.12)
        Note over C,O: 2. Preparación
        C->>BD: Lee la configuración OCR
        C->>O: Elige el parser Tesseract
        C->>S: Evento empezó (sin receptores)
        C->>O: Configura el lector
        C->>WS: Progreso 20%
        C->>O: Decide si crea PDF de archivo
    end

    rect rgba(224, 159, 61, 0.14)
        Note over C,O: 3. OCR
        C->>O: Lee el documento (parse)
        alt PDF con texto
            O->>D: pdftotext (~200 ms)
        else Imagen o escaneo
            O->>D: ocrmypdf + Tesseract (~6 s)
        end
        O-->>C: Resultado guardado en el lector
    end

    rect rgba(150, 57, 179, 0.12)
        Note over C,O: 4. Resultados
        C->>WS: Progreso 70%
        C->>O: Miniatura (1 a 3 s)
        C->>O: Texto y fecha (fecha = None)
        C->>WS: Progreso 90%
        C->>C: Plugin de fechas (inferido del log)
        C->>O: Ruta del PDF y páginas
        C->>D: Carga el clasificador (log)
        C->>WS: Progreso 95%
    end

    rect rgba(76, 129, 228, 0.12)
        Note over C,S: 5. Guardado y reacciones
        C->>BD: Guarda el documento (_store)
        C->>S: Evento terminó (finished)
        S->>BD: Etiquetas, corresponsal, tipo, ruta
        S->>I: Índice Tantivy (~95 ms)
        S->>BD: Workflows
        S->>I: Índice LLM (~3 ms)
        C->>C: Extensión del archivo x3 (file_type)
        C->>WS: Progreso 100%
    end
```

#### Actualización de la documentación oficial en Gitlab Wiki

**Enlace de la wiki**: <https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/system-analysis/OCR-interaction-point-inventory>

---

### 2. Tabla de fronteras y dependencias

**Alcance de las notas de extracción:** las referencias a ACL, jobs versionados e idempotencia describen la estrategia objetivo de migración; no son comportamiento actual del monolito.

| Artefacto | Módulo legado | Dependencia | Tipo de frontera | Impacto de extracción | Esfuerzo de desacoplamiento | Evidencia / nota de extracción |
| --- | --- | --- | --- | --- | --- | --- |
| Orquestación `consume_file`<br>`src/documents/tasks.py:consume_file@181-278` | Tareas de documentos | Tarea Celery, `ConsumableDocument`, `DocumentMetadataOverrides`, secuencia de plugins y estado de tarea | Mensajería / ejecución asíncrona | Alto | Alto | La tarea conserva preflight, orden, errores y limpieza. El servicio OCR no recibe objetos Django serializados: la ACL traduce a un job versionado e idempotente; la orquestación restante permanece en el monolito. |
| Pipeline extensible de consumo<br>`src/documents/tasks.py@198-212`<br>`src/documents/consumer.py:ConsumerPlugin.run@401` | Plugins de consumo | Preflight, ASN, collate, barcode, workflow, scripts pre/post-consume y selección de parser | Funcional / extensión | Alto | Medio | No se extrae el pipeline completo. La ACL reemplaza únicamente el paso OCR y devuelve texto/archivo/resultados; los demás plugins y reglas permanecen en el monolito. |
| Archivos de entrada, trabajo y salida<br>`src/documents/consumer.py:run@409-415,683-752` | Consumo y almacenamiento | `SCRATCH_DIR`, original, miniatura, PDF de archivo, `ORIGINALS_DIR`, `ARCHIVE_DIR`, `FileLock` | Sistema de archivos | Alto | Alto | Decisión objetivo: MinIO como almacenamiento de objetos S3 compatible. La ACL crea claves por job (`jobs/{jobId}/input` y `jobs/{jobId}/output`); el evento lleva `objectKey`, checksum, MIME y tamaño, nunca una ruta local ni una URL firmada. El monolito conserva la ubicación final, bloqueo y limpieza. |
| Selección de parser y motor OCR local<br>`src/paperless/parsers/registry.py:get_parser_for_file@332-407`<br>`src/paperless/parsers/tesseract.py:RasterisedDocumentParser@66` | Registro de parsers | `ParserProtocol`, MIME, archivo, `allow_remote`, OCRmyPDF/Tesseract y opciones OCR | Funcional / configuración | Alto | Alto | El servicio OCR asume únicamente el procesamiento rasterizado con OCRmyPDF/Tesseract para PDFs e imágenes escaneadas. La ACL autoriza el job y traduce opciones permitidas; Tika, Gotenberg y formatos Office permanecen en el monolito. |
| Persistencia transaccional del documento<br>`src/documents/consumer.py:run@594-680` | Modelos Django | `Document`, versiones, `transaction.atomic()`, señales `document_consumption_finished` y auditoría | Datos / persistencia | Alto | Alto | El servicio OCR no escribe la base de datos Django. El monolito/ACL aplica un resultado versionado e idempotente dentro de su transacción y conserva permisos, metadatos y señales. |
| Servicios externos de parsing/renderizado (Tika y Gotenberg)<br>`src/paperless/parsers/tika.py:TikaDocumentParser@168-276,398-455` | Parser Tika | Clientes HTTP, `TIKA_ENDPOINT`, `TIKA_GOTENBERG_ENDPOINT`, timeout y PDF de salida | Infraestructura / HTTP | Medio | Medio | Permanecen en el monolito porque convierten y extraen contenido de Office, una responsabilidad distinta de OCR rasterizado. La ACL no los invoca ni los expone al servicio OCR. |
| Estado de tarea y progreso visible<br>`src/documents/tasks.py:consume_file@215-274`<br>`src/documents/consumer.py:run@515-592` | Estado del consumo | `ProgressManager`, estados de tarea, mensajes de progreso y fallos | Estado de tarea / observabilidad | Medio | Medio | El servicio puede emitir estados de job; la ACL los traduce al modelo de progreso legado. La interfaz y la autorización de visualización permanecen en el monolito. |

### 3. Plan inicial de migración - Strangler Fig

#### 1. Alcance y estrategia de migración

La extracción del módulo OCR de Paperless-ngx seguirá el patrón **Strangler Fig**, reemplazando progresivamente la ejecución interna del OCR por un microservicio independiente, sin interrumpir el pipeline actual de consumo de documentos.

La estrategia contempla introducir una **Anti-Corruption Layer (ACL)** dentro del monolito, mediante el adaptador `OcrAcl`, que permitirá mantener los contratos y comportamientos esperados por Paperless-ngx mientras se incorpora el nuevo servicio.

La separación de responsabilidades será la siguiente:

- **Microservicio OCR:** procesamiento de documentos escaneados mediante OCRmyPDF/Tesseract, extracción y normalización de texto, generación opcional del PDF de archivo y gestión de errores y tiempos de ejecución.
- **ACL:** traducción de solicitudes y resultados, validación de contratos, configuración por trabajo, coordinación con el broker y aplicación de políticas de enrutamiento, reintentos y fallback.
- **Monolito Paperless-ngx:** conservación del pipeline de consumo, metadatos, permisos, persistencia, detección de duplicados, miniaturas, clasificación, workflows, indexación y almacenamiento final.
- **Infraestructura compartida:** transporte de eventos, intercambio de archivos, autenticación mediante Keycloak y observabilidad mediante OpenTelemetry.

Inicialmente, la migración solo incluirá la conversión por OCR de imágenes escaneadas y PDFs no editables. Los componentes Tika, Gotenberg y el procesamiento de documentos Office permanecerán dentro de la arquitectura existente. Esta delimitación reduce el riesgo de modificar simultáneamente la ingestión, el procesamiento, la persistencia y la búsqueda de documentos.

#### 2. Priorización y orden de extracción

La migración seguirá las cinco etapas definidas en el roadmap incremental del equipo, priorizando la validación de contratos y la compatibilidad con el sistema legado antes de trasladar tráfico real.

| Etapa | Objetivo principal | Justificación |
| --- | --- | --- |
| **0. Caracterización** | Establecer una línea base de resultados, errores y rendimiento del OCR legado. | Permite comparar objetivamente el comportamiento del microservicio. |
| **1. Preparación** | Incorporar `OcrAcl`, contratos versionados y un microservicio mock, manteniendo desactivado el nuevo flujo. | Valida la integración sin modificar el procesamiento existente. |
| **2. Ejecución en sombra** | Ejecutar el OCR externo sobre documentos de prueba sin aplicar sus resultados al monolito. | Permite detectar diferencias sin comprometer los datos almacenados. |
| **3. Migración gradual** | Redirigir progresivamente documentos elegibles al microservicio real. | Limita el impacto de fallos y permite revertir el cambio. |
| **4. Consolidación** | Ampliar la cobertura y retirar el OCR rasterizado legado cuando se cumplan los criterios de estabilidad. | Completa la extracción sin eliminar anticipadamente la ruta de respaldo. |

**Prioridad funcional:**

1. Validar la comunicación entre ACL y mock mediante `DocumentReceived` y `OcrCompleted`.
2. Integrar OCRmyPDF/Tesseract como primer motor real, conservando su comportamiento principal.
3. Habilitar progresivamente PDFs e imágenes escaneadas compatibles.
4. Incorporar escenarios de mayor complejidad, como Re-OCR, operaciones masivas y procesamiento de correos con Celery chords.
5. Evaluar posteriormente la integración de Azure Document Intelligence como motor remoto opcional.

Tesseract se prioriza porque ya es el motor principal de Paperless-ngx, funciona localmente y permite producir PDF/A buscables sin depender de servicios externos. Azure se mantiene como capacidad posterior debido a sus dependencias de red, credenciales y costos operativos.

#### 3. ACL y mecanismo de redirección gradual

La ACL actuará como punto de transición entre el procesamiento legado y el nuevo microservicio, evitando que Paperless-ngx dependa directamente de los protocolos y estructuras internas del servicio OCR.

**Flujo objetivo:**

1. El worker de Paperless-ngx alcanza el paso de procesamiento OCR.
2. Una feature flag determina si corresponde utilizar el motor legado o delegar el trabajo.
3. Cuando se selecciona el nuevo flujo, `OcrAcl` prepara la configuración del trabajo y publica `DocumentReceived`.
4. El microservicio consume el evento, procesa el documento y publica `OcrCompleted`.
5. La ACL valida el resultado y lo adapta al contrato esperado por el pipeline legado.
6. Paperless-ngx continúa administrando la persistencia, las señales, los metadatos y las operaciones posteriores al OCR.

Los mensajes utilizarán contratos versionados e identificadores como `jobId`, `eventId` y `correlationId`, permitiendo correlacionar operaciones y detectar resultados duplicados.

**Intercambio de archivos.** Se propone utilizar el patrón 'Claim Check', evitando transportar documentos completos dentro de los eventos. La alternativa preferida para la implementación es **MinIO**, mediante almacenamiento de objetos y referencias `objectKey` asociadas a cada trabajo.

También se considera **Shared Volume** como una alternativa relevante, especialmente por su menor complejidad inicial y compatibilidad con el procesamiento basado en rutas de archivos. Sin embargo, compartir volúmenes introduce mayor dependencia de la infraestructura y de las rutas accesibles por ambos componentes. MinIO ofrece una frontera de almacenamiento más independiente y facilita definir permisos específicos por trabajo.

La elección de MinIO se considera **provisional**. El transporte definitivo y su contrato deberán reconciliarse con la documentación de interfaces antes de implementar la integración.

**Estrategia de enrutamiento híbrido.** La redirección combinará elegibilidad funcional y habilitación porcentual:

- Inicialmente, únicamente documentos de prueba y formatos OCR rasterizados soportados podrán utilizar el nuevo servicio.
- Durante la ejecución en sombra, los resultados externos se compararán con los del legado sin reemplazarlos.
- Una vez validada la compatibilidad, se habilitará un porcentaje reducido de trabajos elegibles.
- El porcentaje aumentará progresivamente según las métricas observadas.
- Los casos no habilitados o incompatibles continuarán utilizando el procesamiento legado.

La feature flag deberá evaluarse por trabajo, de manera que cada ejecución quede asociada a una ruta determinada y pueda identificarse posteriormente.

**Decisión pendiente: integración Celery–Eventos.**

El mecanismo exacto para conectar las tareas Celery existentes con el resultado asíncrono `OcrCompleted` todavía no está definido. Se consideran dos alternativas:

- **Espera acotada:** el worker conserva la ejecución de la tarea y espera el resultado del microservicio hasta un timeout configurado. Simplifica la continuidad del pipeline, pero puede bloquear workers durante operaciones prolongadas.
- **Reanudación asíncrona:** el worker publica el trabajo y libera recursos; posteriormente se reanuda el pipeline al recibir el resultado. Favorece la escalabilidad, pero requiere administrar estados persistentes y adaptar el comportamiento de las tareas existentes.

La selección deberá realizarse después de validar ambas alternativas frente a `consume_file`, Re-OCR y los Celery chords utilizados en el procesamiento de correos. **No se considera una decisión arquitectónica cerrada en esta etapa.**

#### 4. Riesgos, mitigaciones y estrategia de rollback

La migración conservará temporalmente la ruta de OCR legado para permitir una reversión controlada ante problemas de integración, rendimiento o consistencia.

| Riesgo | Impacto | Mitigación propuesta |
| --- | --- | --- |
| Pérdida, duplicación o entrega tardía de eventos | Alto | Contratos versionados, correlación mediante `jobId`, procesamiento idempotente y control de resultados tardíos. |
| Indisponibilidad del broker o microservicio | Alto | Timeouts, reintentos acotados y suspensión automática o manual del nuevo enrutamiento. |
| Diferencias entre los resultados del OCR legado y externo | Alto | Corpus de caracterización y comparación de texto, errores, PDF/A y metadatos relevantes antes del despliegue gradual. |
| Bloqueo de workers Celery | Alto | Validar la estrategia de espera o reanudación, su consumo de recursos y la compatibilidad con los chords. |
| Inconsistencia entre archivos y base de datos | Alto | Mantener la persistencia final en Paperless-ngx, verificar checksums y evitar aplicar resultados incompletos o duplicados. |
| Acceso no autorizado o exposición de documentos | Alto | Credenciales separadas, permisos mínimos de almacenamiento, validación de contratos y autenticación mediante Keycloak cuando corresponda. |

**Procedimiento de rollback controlado:**

1. **Detener nuevas redirecciones:** desactivar la feature flag para que los nuevos trabajos elegibles regresen al OCR legado.
2. **Identificar trabajos en curso:** consultar los trabajos pendientes, sus identificadores y el estado de procesamiento.
3. **Controlar resultados tardíos:** impedir que respuestas de trabajos cancelados, reemplazados o ya aplicados sobrescriban resultados válidos.
4. **Recuperar trabajos afectados:** reintentar o reprocesar mediante el legado únicamente aquellos trabajos cuyo resultado no se haya aplicado correctamente.
5. **Verificar consistencia:** comprobar texto, archivos, registros de base de datos e índices afectados.
6. **Restablecer la migración:** reactivar progresivamente el nuevo flujo después de corregir el problema y completar las pruebas correspondientes.

El rollback no debe limitarse a apagar la feature flag: los trabajos ya publicados pueden continuar ejecutándose y emitir resultados posteriormente. Por ello, será necesario conservar su trazabilidad y definir checkpoints de reversión. Cabe aclarar que los mecanismos concretos de cancelación, compensación y recuperación permanecen sujetos al diseño definitivo de integración con Celery.

#### 5. Métricas iniciales y criterios de validación

La validación utilizará una línea base obtenida del OCR legado y mediciones progresivas durante la PoC, la ejecución en sombra y el enrutamiento gradual.

| Métrica | Qué se evaluará | Criterio preliminar |
| --- | --- | --- |
| **OCR success rate** | Proporción de trabajos completados correctamente. | No inferior a la línea base del legado para el mismo conjunto de documentos. |
| **Latencia OCR** | Tiempo de procesamiento por documento, considerando tamaño y número de páginas. | P95 no superior al 120 % de la línea base comparable, como objetivo inicial sujeto a calibración. |
| **Contract error rate** | Mensajes rechazados por incumplir el contrato. | 0 errores en las pruebas de contrato y en el tráfico habilitado. |
| **Result consistency** | Compatibilidad del texto, PDF de archivo y resultados relevantes. | Sin diferencias críticas; tolerancias de texto definidas mediante el corpus de caracterización. |
| **Fallback / rollback rate** | Trabajos que requieren volver al procesamiento legado. | Tendencia decreciente; cualquier incremento sostenido activa revisión. |
| **Pending job age** | Tiempo que permanece un trabajo sin resultado terminal. | Ningún trabajo debe superar su deadline sin registrar un fallo o activar recuperación. |
| **Duplicate application rate** | Resultados aplicados más de una vez al estado legado. | 0 aplicaciones duplicadas. |

Los umbrales anteriores constituyen objetivos de diseño preliminares, no resultados medidos. Deberán ajustarse utilizando el corpus de referencia y los resultados de las pruebas de integración.

**Validación progresiva:**

- **Preparación:** verificar contratos, autenticación, traducción de resultados y comportamiento del mock.
- **Ejecución en sombra:** comparar resultados del legado y del microservicio sin modificar los documentos existentes.
- **Migración gradual:** monitorear errores, latencia, resultados inconsistentes y trabajos pendientes durante cada incremento de tráfico.
- **Consolidación:** confirmar que los escenarios soportados mantienen el comportamiento esperado y que el mecanismo de rollback ha sido probado.

El monitoreo utilizará métricas, logs estructurados y trazas correlacionadas mediante `jobId`, `correlationId` y `traceparent`, siguiendo la arquitectura de observabilidad propuesta. La ampliación del tráfico requerirá evidencia satisfactoria de la etapa anterior y aprobación del equipo. Se detendrá el incremento ante errores críticos de contrato, pérdida de trabajos, aplicación duplicada de resultados, inconsistencias de persistencia o degradaciones sostenidas que superen los umbrales acordados.

Este enfoque permite evaluar la migración de forma incremental y reversible, conservando la continuidad funcional de Paperless-ngx mientras se extrae progresivamente el procesamiento OCR.

**Referencias internas:** Spike US-008 (OCR Microservice Extraction Analysis), ADR US-009 (revisión 2), inventario de integraciones OCR, tabla de fronteras y dependencias, diagramas C4 Nivel 2 y roadmap incremental de la Actividad 3.

---

## Actividad #2 - Prueba de Concepto (PoC) – Anti-Corruption Layer (ACL)

### 1. Formalizar el Diseño de la ACL

#### Diagrama C4 nivel 2

##### Phase 1 (To-Be - OCR Extraction)  

![phase1](images/lab03/containers_phase1.png)

##### Phase 2 (To-Be - Search Extraction)  

![phase 2](images/lab03/containers_phase2.png)

#### Ajustes realizados

##### El monolito

Se mantuvo el monolito Paperless-ngx para la gestión de documentos, metadatos, usuarios y permisos por documento. Sus contenedores (Web UI, API REST, Task Worker, Folder Consumer, Message Broker, base de datos e índice de texto completo) se mantienen como en el estado As-Is, de modo que el flujo actual no se rompe en ninguna fase (Strangler Fig). Solo cambian dos puntos de contacto: el worker delega el paso de OCR a la ACL (Fase 1) y la API delega las búsquedas a la ACL (Fase 2). Los cambios dentro del monolito se limitan a la ACL y a los hooks que la invocan.

##### La capa ACL

El diagrama representa un **módulo ACL dentro del monolito**, pero separado internamente en los adaptadores `OcrAcl` y `SearchAcl`. Cada adaptador conoce únicamente el modelo legado y el contrato de su servicio; así los microservicios nunca dependen de modelos internos del monolito y la ACL no se convierte en un componente genérico difícil de mantener. Sus responsabilidades son:

- **Fase 1 (OCR):** reemplazar el paso de OCR en proceso del worker; traducir un documento legado en una solicitud OCR, publicar `DocumentReceived`, recibir `OcrCompleted`, mapear el resultado al modelo legado y guardar el texto en la base de datos.
- **Fase 2 (Search):** reemplazar las llamadas al índice en disco, enviar la consulta con el contexto de usuario al servicio de búsqueda, recibir los identificadores candidatos y aplicar el filtro final de permisos antes de responder a la API.

##### El microservicio OCR (mock)

Se representa como un servicio independiente y contenerizado (C#, ASP.NET Core). Su única responsabilidad es el OCR rasterizado de PDFs e imágenes escaneadas con OCRmyPDF/Tesseract; Tika, Gotenberg y el procesamiento de documentos Office permanecen en el monolito. El monolito también conserva documentos, metadatos y permisos. El servicio recibe trabajos mediante eventos, publica `OcrCompleted` con el texto y la referencia al PDF de archivo, y nunca inicia llamadas hacia el monolito. Expone REST únicamente para consultar estado y diagnóstico, no como segundo canal de resultados. Lee el original desde MinIO mediante la clave de entrada del job y escribe el PDF de archivo con una clave de salida del job. Envía métricas, logs y trazas a la pila de observabilidad.

##### Los flujos de datos y autenticación

*Flujos de datos (Fase 1):*

1. El worker entrega el documento a la ACL mediante una llamada Python.
2. La ACL publica `DocumentReceived` en el Event Broker (tecnología por definir).
3. El broker entrega el trabajo al microservicio OCR, que procesa el documento.
4. El microservicio publica `OcrCompleted` y el broker lo entrega a la ACL.
5. La ACL guarda el texto en la base de datos con el modelo legado.
6. De forma síncrona, la ACL puede consultar el estado del trabajo por REST.

*Flujos de datos (Fase 2):* la API delega la consulta a la ACL, que la envía por REST al servicio de búsqueda; este devuelve ids candidatos y la ACL aplica el filtro de permisos en la base de datos. La indexación se dispara con el evento `IndexRequested`, derivado de `OcrCompleted`.

*Autenticación:*

- El frontend autentica al usuario con Keycloak (OIDC) y recibe un JWT de usuario. El sistema central valida ese token con las claves públicas (JWKS) de Keycloak en cada petición.
- La ACL obtiene de Keycloak un token de corta duración con `aud=ocr-service` y `scope=ocr.process` (OAuth2 client credentials).
- El microservicio OCR valida ese JWT (emisor, audiencia y firma) mediante JWKS; las solicitudes sin token válido se rechazan.
- En Fase 2, la ACL intercambia el token del usuario por uno con `aud=search-service` (OAuth2 token exchange).
- Los tokens solo llevan identidad básica; los permisos por documento no viajan en ellos y siguen decidiéndose en el monolito (Django Guardian).
- Toda solicitud y evento lleva `correlationId` y `traceparent` (W3C), y los servicios emiten métricas, logs y trazas por OpenTelemetry.

#### Actualización de la documentación oficial en Gitlab Wiki

**Enlace de la wiki**: <https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/architecture/c4-containers>

---

### 2. Evidencia, pruebas y hallazgos de la PoC

**Estado:** PoC ejecutada exitosamente con 5 pruebas automatizadas xUnit en .NET 10 pasando en verde. Salidas reproducibles registradas en [`pocs/lab03/evidence/test-execution.log`](../pocs/lab03/evidence/test-execution.log).

| Caso de prueba | Comando / entrada | Resultado esperado | Resultado real | Enlace de evidencia | Hallazgo / seguimiento |
| --- | --- | --- | --- | --- | --- |
| Camino feliz: el documento llega a OCR y retorna un resultado traducido | `dotnet test --filter "FullyQualifiedName~HappyPathTests"`<br>Entrada: `LegacyConsumableDocument` (id 1024, mode: `skip_noarchive`) | La ACL normaliza opciones (`skip_noarchive` -> `auto`), asigna `jobId`, despacha `DocumentReceived` v1, Mock responde `OcrCompleted` v1, y la ACL entrega `LegacyDocumentResult`. | **Passed** (36 ms). `IsSuccess: true`, `TaskStatus: "SUCCESS"`, texto extraído y metadatos de PDF/A mapeados correctamente. | [`test-execution.log`](../pocs/lab03/evidence/test-execution.log#L21) | La ACL traduce limpiamente entre modelos sin que el worker conozca los contratos del microservicio. Se confirmó la normalización de opciones legadas. |
| Servicio OCR no disponible o timeout | `dotnet test --filter "FullyQualifiedName~FailureAndTimeoutTests"`<br>Entrada: Mock con retardo de 800ms (timeout ACL de 150ms) y Mock con error 503 | La ACL aplica reintentos acotados y devuelve un fallo controlado (`TIMEOUT` o `SERVICE_UNAVAILABLE`) sin lanzar excepciones no controladas. | **Passed** (481 ms y 1 ms). `IsSuccess: false`, `ErrorCode: "TIMEOUT"` tras 3 intentos (1 inicial + 2 reintentos). | [`test-execution.log`](../pocs/lab03/evidence/test-execution.log#L22-L23) | Resiliencia comprobada: el worker recibe un error tipado y recuperable; el `JobStore` actualiza el estado a `TimedOut` / `Failed`. |
| Evento de finalización inválido o duplicado | `dotnet test --filter "FullyQualifiedName~IdempotencyAndDuplicationTests"`<br>Entrada: Re-entrega de `OcrCompleted` con el mismo `JobId` pero payload alterado | La ACL detecta que el trabajo ya fue completado y rechaza la reaplicación (`DUPLICATE_EVENT`), preservando el resultado original. | **Passed** (22 ms). `IsSuccess: false`, `ErrorCode: "DUPLICATE_EVENT"`, estado en `JobStore` preservado en `Completed`. | [`test-execution.log`](../pocs/lab03/evidence/test-execution.log#L20) | Se previene la corrupción de datos ante reentregas del Event Broker. La idempotencia por `jobId` es efectiva. |

---

### 3. Registro de decisiones técnicas, riesgos y limitaciones de la PoC

#### 1. Decisiones técnicas

Las siguientes decisiones proceden del ADR-OCR, los contratos de integración y el diseño C4, ahora contrastadas contra la ejecución de la PoC:

| ID | Decisión o criterio de diseño | Justificación | Estado de validación |
| --- | --- | --- | --- |
| D-01 | Mantener `OcrAcl` dentro del monolito como adaptador de integración. | Evita que el microservicio dependa de modelos internos de Paperless-ngx. | **Validado en PoC** (aislamiento completo entre `LegacyConsumableDocument` y `DocumentReceived`) |
| D-02 | Utilizar los eventos `DocumentReceived` y `OcrCompleted` como mecanismo principal de integración. | Mantiene la arquitectura asíncrona definida en el ADR; REST queda reservado para estado y salud. | **Validado en PoC** (contratos v1 verificados en el mock) |
| D-03 | Utilizar contratos versionados y `jobId` como identificador de idempotencia. | Facilita la validación de mensajes y evita aplicar resultados duplicados. | **Validado en pruebas** (`DUPLICATE_EVENT` probado exitosamente) |
| D-04 | Mantener la persistencia, los permisos y las reglas de negocio en Paperless-ngx. | Conserva al monolito como fuente de verdad durante la extracción. | **Confirmado en diseño** (la ACL solo mapea y no escribe directamente en BD ajenas) |
| D-05 | Emplear inicialmente un mock del servicio OCR en C# (.NET 10). | Permite evaluar la comunicación y traducción de resultados antes de integrar motores OCR reales. | **Validado en implementación** (`MockOcrService` simula latencia y fallos) |
| D-06 | Solución modular única para OCR y Search ACL. | Recomendación docente: permite albergar `PaperlessAcl.Ocr` y `PaperlessAcl.Search` en el mismo proyecto reutilizando abstracciones comunes. | **Validado en PoC** (`PaperlessAcl.Search` coexistiendo en la solución) |

**Decisiones resueltas tras la PoC:**

| ID | Aspecto por resolver | Alternativas o criterio de evaluación | Decisión final |
| --- | --- | --- | --- |
| PD-01 | Integración Celery–Eventos | Espera acotada con timeout o reanudación asíncrona. | Se verificó que la espera acotada con timeout tipado en la ACL protege al worker sin bloquearlo indefinidamente. |
| PD-02 | Recuperación ante fallos | Timeout, reintentos e idempotencia. | Política de 2 reintentos con descarte de duplicados mediante `IJobStore`. |
| PD-03 | Estructura de proyectos ACL | Separar por microservicio o unificar. | Se unifica en la solución `PaperlessAcl.sln` con namespaces `PaperlessAcl.Ocr` y `PaperlessAcl.Search`. |

#### 2. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación propuesta | Verificación |
| --- | --- | --- | --- |
| Servicio OCR no disponible o sin respuesta. | Alto | Timeout explícito, fallo controlado y política de reintentos acotada. | **Verificado:** prueba `FailureAndTimeoutTests` demostró retorno limpio tras reintentos. |
| Eventos duplicados o resultados tardíos. | Alto | Deduplicación mediante `jobId` y validación del estado del trabajo. | **Verificado:** prueba `IdempotencyAndDuplicationTests` rechazó la segunda aplicación sin tocar el estado previo. |
| Resultados incompatibles con el modelo legado. | Alto | Validación de contratos y pruebas de traducción en la ACL. | **Verificado:** prueba `HappyPathTests` confirmó mapeo a `LegacyDocumentResult`. |
| Bloqueo o finalización incorrecta de tareas Celery. | Alto | Timeout acotado en la llamada a la ACL y devolución de fallo tipado. | **Verificado:** el worker no se congela ante demoras del mock. |
| Pérdida de trazabilidad entre solicitudes y resultados. | Medio | Uso de `jobId`, `correlationId` y `traceparent` (W3C). | **Verificado:** envelope de evento transporta identificadores de correlación completos. |

#### 3. Hallazgos y limitaciones de la PoC

| Caso evaluado | Hallazgo observado | Limitación o impacto | Evidencia |
| --- | --- | --- | --- |
| Flujo exitoso ACL -> OCR mock -> ACL | La ACL normaliza automáticamente discrepancias del legado (ej. modo `skip_noarchive` a `auto`) antes de enviar al broker. | Requiere que el microservicio devuelva `objectKey` de S3 válido para el PDF de archivo. | [`HappyPathTests.cs`](../pocs/lab03/ocr-acl/tests/PaperlessAcl.Tests/HappyPathTests.cs) |
| Servicio no disponible o timeout | Los reintentos controlados con timeout acotado permiten detectar fallos tempranos sin degradar la memoria del worker. | En producción debe complementarse con un circuit breaker si el broker cae por tiempo prolongado. | [`FailureAndTimeoutTests.cs`](../pocs/lab03/ocr-acl/tests/PaperlessAcl.Tests/FailureAndTimeoutTests.cs) |
| Mensaje inválido o duplicado | El `JobStore` previene eficazmente que eventos duplicados sobreescriban documentos ya procesados. | En producción el `IJobStore` debe estar respaldado por Redis o base de datos compartida en lugar de memoria volátil. | [`IdempotencyAndDuplicationTests.cs`](../pocs/lab03/ocr-acl/tests/PaperlessAcl.Tests/IdempotencyAndDuplicationTests.cs) |

**Limitaciones conocidas del alcance inicial:**

- El mock no demuestra la precisión ni el rendimiento de OCRmyPDF/Tesseract sobre documentos reales escaneados (eso corresponde a la Fase 1 del Capstone).
- El almacenamiento de idempotencia actual opera en memoria (`InMemoryJobStore`), adecuado para la PoC pero a sustituir por Redis/PostgreSQL en producción.
- La comunicación se probó en memoria a través de interfaces desacopladas; la conexión con RabbitMQ o Kafka se integrará en la siguiente etapa.

#### 4. Ajustes arquitectónicos derivados de las pruebas

| Hallazgo o problema detectado | Ajuste propuesto | Justificación | Estado |
| --- | --- | --- | --- |
| Necesidad de compartir infraestructura de ACL entre OCR y Search | Crear la solución modular `PaperlessAcl.sln` con proyectos `PaperlessAcl.Ocr` y `PaperlessAcl.Search` | Cumple con la directiva docente y evita duplicar la lógica de idempotencia, tracing y reintentos en la Fase 2. | **Implementado y verificado en PoC** |
| Errores transitorios de red hacia el microservicio | Implementar reintentos con conteo de intentos en el resultado (`attempts`) | Permite a los operadores monitorear cuántos reintentos requirió un trabajo antes de considerarse exitoso o fallido. | **Implementado en `AclResult<T>`** |

#### 5. Próximos pasos

1. Formalizar las especificaciones OpenAPI y AsyncAPI definitivas.
2. Avanzar a la Fase 1 del Capstone integrando el contenedor real con OCRmyPDF/Tesseract y MinIO.

**Referencias:** ADR-OCR (US-009), Spike US-008, diagramas C4 Nivel 2, contratos de integración OCR y evidencias de la PoC en `pocs/lab03/evidence/test-execution.log`.

---

## Actividad #3 - Planificación de Migración Segura e Incremental

### 1. Definición de Interfaces

#### Identificación y documentación de las interfaces necesarias para la implementación del microservicio OCR, incluyendo los endpoints de consumo, eventos, triggers y flujos de autenticación

##### 1. Interfaces y endpoints de gestión del entorno

| # | Interfaz | Dirección | Estilo | Relación en el C4 |
| --- | ---------- | ----------- | -------- | ------------------- |
| I-1 | `DocumentReceived` | ACL -> Event Broker -> OCR | Evento asíncrono | "Publishes DocumentReceived" / "Delivers OCR job" |
| I-2 | `OcrCompleted` | OCR -> Event Broker -> ACL | Evento asíncrono | "Publishes OcrCompletes" / "Delivers OCR result" |
| I-3 | `GET /ocr/jobs/{jobId}` | ACL -> OCR | REST síncrono, solo lectura | "Queries job status (sync)" |
| I-4 | `GET /health/live`, `GET /health/ready` | Plataforma -> OCR | REST síncrono | Operativa |
| I-5 | Token de servicio | ACL -> Keycloak | OAuth2 client credentials | "Obtains a short-lived OCR service token" |
| I-6 | Validación de JWT | OCR -> Keycloak | OAuth2 / JWKS | "Validates audience-constrained service JWTs" |
| I-7 | Intercambio de archivos | ACL / OCR <-> MinIO | Claim check con `objectKey` S3 | "Reads OCR input, writes archive PDF" |
| I-8 | Telemetría | OCR -> Observability | OpenTelemetry | "Emits metrics, logs and traces" |
| I-9 | Delegación del paso de OCR | Worker -> ACL | Llamada al ACL | "Delegates the OCR step" |

Notas:

1. **El servicio nunca llama al monolito.** Las comunicaciones principales con el sistema central pasan por el ACL. Otras interfaces (Keycloak, File Storage y Observability) se comunican directamente, según el método de comunicación establecido para cada una.
2. **El monolito es dueño por el momento** de documentos, metadatos, permisos, propiedad, Tika y Gotenberg. El servicio se enfoca exclusivamente en OCR rasterizado.

##### 2. Triggers

- *2.1 Triggers que viajan a través del ACL*

| Trigger | Origen legacy | `trigger` en el evento | Comportamiento |
| --------- | --------------- | ------------------------ | ---------------- |
| Subida web y nueva versión | `PostDocumentView.post`, `update_version` | `CONSUME` | Sin cambios hasta el OCR, el ACL comunica `DocumentReceived` (con `versionId` si es nueva versión) |
| Carpeta consume | `document_consumer._consume_file` | `CONSUME` | Sin cambios hasta el OCR, el ACL comunica |
| Adjunto de correo y `.eml` | `paperless_mail/mail.py` (chord) | `CONSUME` | En el nuevo enfoque, el ACL gestiona el chord y su errback en la comunicación con el microservicio (planteamiento actual, aún por decidir) |
| Bulk rotate, merge, split, delete_pages, edit_pdf, remove_password | `bulk_edit.py` | `CONSUME` | Sin cambios hasta el OCR, el ACL comunica |
| División por código de barras | `BarcodePlugin` | `CONSUME` | Sin cambios hasta el OCR, el ACL comunica |
| Re-OCR (reprocess) | `ReprocessDocumentsView` hacia `update_document_content_maybe_archive_file` | `REPROCESS` | El ACL publica `DocumentReceived` con `documentId` obligatorio |

- *2.2 Triggers dentro del microservicio*  

| Trigger | Quién lo dispara | Condición | Efecto |
| --------- | ------------------ | ----------- | -------- |
| Llega `DocumentReceived` | Event Broker | Esquema válido, versión mayor soportada | El servicio crea el job (se activa a `RUNNING`) |
| Verificación de entrada | Servicio | Dependiendo del tipo de documento | `CORRUPT` o `UNSUPPORTED` si no pasa |
| Decisión de motor y de OCR | Servicio | `mode = <type>` que decide qué OCR usar. `mode = auto` define el OCR default. | Se ejecuta el motor correspondiente al tipo configurado |
| Motor remoto Azure | Fuera del alcance inicial del servicio | Eventual soporte sujeto a decisión posterior | El servicio inicial usa OCRmyPDF/Tesseract para OCR rasterizado |
| Reintento forzado | Servicio | El motor local no encontró texto | Un reintento si sigue vacío, `EMPTY_TEXT` |
| Deadline vencido | Servicio | Se excede `deadlineSeconds` | `TIMEOUT` |
| Llega `OcrCompleted` | Event Broker | Esquema válido, `jobId` aún no aplicado | El ACL aplica el resultado y gestiona mensajes de estado |
| Sin respuesta | ACL | No llega `OcrCompleted` antes del timeout del ACL | FAILURE con motivo `NO_RESPONSE` |
| Reintento | ACL | `retryable = true` (`TIMEOUT`, `UNAVAILABLE`) | Reintenta con backoff y luego falla |  

##### 3. Eventos (contratos AsyncAPI previstos)

- *3.1 Canales provistos*

| Canal | Productor | Consumidor | Mensaje |
|-------|-----------|------------|---------|
| `ocr.document-received.v1` | ACL | Servicio OCR | `DocumentReceived` |
| `ocr.completed.v1` | Servicio OCR | ACL | `OcrCompleted` |

*Estructura base acordada del evento*

Los campos siguientes, los canales y la referencia de archivo con `objectKey`, checksum, MIME y tamaño son la base acordada para iniciar el desarrollo. Los esquemas completos de los payloads, la codificación, el algoritmo del checksum, el broker y su configuración siguen pendientes.

| Campo | Tipo | Requerido | Descripción |
| ------- | ------ | ----------- | ------------- |
| `eventId` | UUID | sí | Único por mensaje |
| `eventType` | string | sí | `ocr.document-received` u `ocr.completed` |
| `schemaVersion` | string | sí | Versión semántica del payload (`1.0`) |
| `jobId` | UUID | sí | Clave de idempotencia |
| `correlationId` | UUID | sí | Identificador de correlación que acompaña a toda solicitud y evento del job |
| `traceparent` | string | sí | Contexto de traza W3C para OpenTelemetry |
| `occurredAt` | UTC | sí | Momento de producción |

##### 4. Autenticación y autorización con Keycloak

Keycloak es la autoridad de tokens (ADR de IAM, US-007). Ese ADR define a Keycloak como emisor de JWT firmados que cada servicio valida de forma independiente con JWKS, audiencia, expiración y scopes.

- *Flujo de autenticación provisto*  

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant KC as IAM (Keycloak)
    participant SC as Sistema central
    participant ACL as ACL
    participant OCR as Servicio OCR

    FE->>KC: Inicia sesion (OIDC)
    KC-->>FE: Token del usuario (JWT)
    FE->>SC: Consulta estado del OCR (Bearer)
    SC->>KC: Valida el token del usuario (JWKS)
    KC-->>SC: Claves publicas
    SC->>ACL: Delega la consulta
    ACL->>KC: Pide token de servicio (client_credentials, scope=ocr.process, audience=ocr-service)
    KC-->>ACL: Token de servicio (JWT, vida corta)
    ACL->>OCR: GET /ocr/jobs/{jobId} (Bearer)
    OCR->>KC: Obtiene claves publicas (JWKS, con cache)
    KC-->>OCR: Claves publicas
    OCR->>OCR: Valida firma, iss, aud, exp, scope, azp
    OCR-->>ACL: 200 OcrJob
    ACL-->>SC: Estado del job
    SC-->>FE: Respuesta
```

- *Canales que se resguardan*

| Canal | Mecanismo |
| ------- | ----------- |
| Frontend y sistema central | Inicio de sesión del usuario con Keycloak (OIDC); el sistema central valida el JWT del usuario con JWKS |
| REST del servicio (I-3) | JWT de servicio de Keycloak validado con JWKS |
| Eventos (I-1, I-2) | Credenciales propias contra el broker (usuario/clave por servicio o mTLS) con mínimo privilegio: el ACL solo publica en `ocr.document-received.v1` y consume `ocr.completed.v1`; el servicio tiene los permisos requeridos. El mecanismo concreto depende de la tecnología de broker que se elija |
| Archivos (I-7) | Permisos del almacenamiento y verificación en ambos lados |

#### Descripción de los contratos de integración requeridos

##### 1. Contratos  

| Artefacto | Qué define | Lo usan |
| ----------- | ------------ | --------- |
| **Contrato de eventos** | Canales `ocr.document-received.v1` y `ocr.completed.v1`, envelope y payloads | ACL y servicio OCR |
| **Esquemas de datos** | Esquemas de `options`, referencia de archivo, `metadata`, `acl` y envelope | ACL (valida antes de publicar) y servicio OCR (valida al consumir) |
| **Contrato REST de OCR** | `GET /ocr/jobs/{jobId}` y health, con autenticación Bearer | ACL y plataforma |
| **Flujo de autenticación** | Flujo `client_credentials` y requisitos de los tokens | ACL, servicio OCR y Keycloak |
| **Modelo de errores** | Outcomes y errores (RFC 9457 en REST) | ACL y servicio OCR |

##### 2. Qué valida

| Dónde | Validación |
| ------- | ------------ |
| ACL, antes de publicar | Esquema de `DocumentReceived`; `userArgs` válidos, archivo existente y `sizeBytes`, regla única de `remoteOcr`, `produceArchive` resuelto |
| Servicio, al consumir | Esquema y versión mayor, `sizeBytes`, `mimeType` soportado, `objectKey` dentro del prefijo permitido del job, paquetes de config, `deadlineSeconds` con tope de tiempos |
| ACL, al recibir | Esquema de `OcrCompleted`, deduplicar por `jobId`; verificar el archivo, mapear `outcome` a estado |

##### 3. Configuración de integración

- *Sistema central*
  - Su worker delega el paso de OCR al ACL.
  - Su configuración (`ApplicationConfiguration`) es la fuente de la que el ACL toma los datos de cada job. El servicio no lee su BD.
  - Conserva qpdf, detección de MIME, duplicados, scripts pre/post-consume, miniaturas, permisos y la colocación final de archivos bajo `FileLock`.
- *ACL*
  - Recibe el paso de OCR que le delega el worker del sistema central.
  - Arma el snapshot `options` de cada job a partir de la configuración del sistema central.
  - Centraliza la regla `allow_remote` (`remoteOcr`), resuelve `produceArchive`, remapea `skip` y `skip_noarchive` a `auto` y valida `userArgs` antes de publicar.
  - Guarda las credenciales de su cliente en Keycloak, obtiene el token, lo cachea hasta poco antes de que expire y lo renueva. Es el único cliente del servicio.
  - Define su propio timeout para registrar `NO_RESPONSE` y la política de reintentos según `retryable`.
- *Keycloak (IAM)*
  - Corre self-hosted en Docker. Su configuración de realm, clientes y rotación de claves de firma se documenta en un runbook antes de producción (ADR de IAM).
  - Autentica a los usuarios del frontend (OIDC), cuyo token valida el sistema central.
  - Se registra un cliente de servicio para el ACL con `client_credentials`, audiencia `ocr-service` y scope `ocr.process`.
- *Microservicio OCR (C#, ASP.NET Core)*
  - Se empaqueta en una imagen de contenedor con OCRmyPDF y Tesseract, con versiones fijas y reconstrucción controlada. Los procesos externos arrancan con timeouts explícitos.
  - Valida el JWT con `AddJwtBearer` (`Authority` = Keycloak, `Audience = "ocr-service"`) y una policy que exige el scope `ocr.process`. También valida emisor.
  - Recibe toda su configuración de cada job en el evento.
  - Si algún día usa Azure, la clave vive en su propio almacén de secretos. Nunca viaja en eventos ni se registra en logs.
- *Event Broker*
  - Tecnología por decidir (TBD en el C4). Define los canales `ocr.document-received.v1` y `ocr.completed.v1`.
  - Cada servicio se autentica con credenciales propias (usuario y clave, o mTLS) con mínimo privilegio. El mecanismo depende del broker elegido.
  - Los mensajes que fallan la validación de esquema van a un destino dead-letter, también dependiente del broker.
- *File Storage (MinIO)*
  - MinIO es el almacenamiento S3 compatible del laboratorio y del Capstone. La ACL escribe la entrada en `jobs/{jobId}/input` y el servicio OCR escribe el PDF de archivo en `jobs/{jobId}/output`.
  - El evento referencia el archivo con `objectKey`, `checksum`, MIME y tamaño; no expone rutas locales ni URLs firmadas. Cada identidad solo puede acceder al prefijo que le corresponde.
  - El servicio limpia sus directorios temporales; la ACL borra entrada y salida del job después de aplicar el resultado.
- *Observabilidad*
  - `correlationId` y `traceparent` (W3C) viajan en cada evento y llamada REST. Los logs son estructurados con `jobId` y `correlationId`, y nunca incluyen el texto del documento.
  - Exportación con OpenTelemetry.
- *Contratos y CI*
  - La ubicación definitiva de los artefactos de contrato se consolidará en el repositorio; no se asume el directorio eliminado `docs/interfaces/ocr/`. La versión mayor va en el nombre del canal y `schemaVersion` en el payload.
  - Se prevé validar en CI los ejemplos contra los JSON Schemas y los archivos OpenAPI y AsyncAPI (Spectral y AsyncAPI CLI); los artefactos y validaciones completos están pendientes de implementación.

### 2. Roadmap incremental de migración

#### Decisiones que gobiernan el roadmap

- **Alcance del servicio:** será exclusivamente un servicio OCR rasterizado. Procesa PDFs e imágenes escaneadas con OCRmyPDF/Tesseract. Tika, Gotenberg, la conversión Office, documentos nativamente digitales y sus metadatos permanecen en el monolito.
- **Intercambio de archivos:** se usará MinIO como almacenamiento S3 compatible en el laboratorio y el Capstone. La referencia de archivo del evento contiene `objectKey`, `checksum`, MIME y tamaño; el resto del evento conserva sus datos de job y trazabilidad. La ACL y el servicio tienen credenciales distintas: la primera escribe entrada/lee salida y el segundo lee entrada/escribe salida dentro del prefijo de su `jobId`.
- **ACL:** habrá un módulo ACL dentro del monolito, pero con adaptadores independientes `OcrAcl` y `SearchAcl`. Cada uno conoce únicamente su contrato, políticas de reintento y traducción de errores.
- **Alineación resuelta:** la interfaz I-7 usa MinIO y el contrato de claves de objeto; alineado con el diseño formal de interfaces.

| Fase | Incremento | Dependencia | Criterio de éxito | Condición de rollback / detención | Estado |
| --- | --- | --- | --- | --- | --- |
| 0 | Caracterizar entradas y resultados base de PDFs e imágenes escaneadas | Inventario de integraciones y tabla de fronteras | El corpus fija texto OCR, PDF de archivo, errores y latencia del legado | No se puede reproducir la línea base | Por planificar |
| 1 | Preparar el contrato `objectKey` y almacenamiento S3 compatible; desplegar la ACL y un mock con flag apagada | Revisión de interfaz I-7 y PoC de ACL | La ruta existente no cambia con la flag apagada; cada job solo accede a su prefijo de objetos | Cualquier cambio en la ruta legado o acceso fuera del prefijo del job | Por planificar |
| 2 | Implementar OCR en sombra sin aplicar resultados al legado | Servicio observable y corpus de pruebas | Se comparan texto OCR, PDF de archivo, errores y latencia contra la línea base | La diferencia supera el umbral acordado o los objetos no se limpian | Por planificar |
| 3 | Enrutamiento gradual al servicio OCR | Evidencia verde de PoC, monitoreo y switch de rollback | Un grupo limitado de PDFs e imágenes escaneadas completa sin elevar errores ni timeouts | Se excede umbral de error/timeout; apagar la flag y conservar la ruta legado | Por planificar |
| 4 | Ampliar el enrutamiento y retirar el OCR rasterizado legado | Evidencia estable y aprobación del equipo | Se cubren documentos escaneados, reintentos, recuperación y limpieza de objetos acordados | Reactivar ruta legado hasta corregir el defecto | Por planificar |

#### Plan de éxito, monitoreo y validación de la migración

##### Objetivo y criterios generales de éxito

El propósito de este plan es establecer cómo se evaluará y supervisará la extracción incremental del OCR de Paperless-ngx, siguiendo las fases 0–4 definidas en el roadmap del equipo.

La migración se considerará exitosa cuando el microservicio OCR pueda sustituir progresivamente el procesamiento rasterizado del monolito sin comprometer la continuidad del servicio, la integridad de los documentos ni las funcionalidades que dependen del texto extraído.

Para ello, se establecen los siguientes criterios generales:

- **Continuidad funcional:** los documentos no habilitados para la migración deben seguir procesándose mediante el OCR legado.
- **Compatibilidad:** los resultados del microservicio deben mantener el comportamiento esperado por Paperless-ngx, incluyendo texto, archivos de salida y estados de procesamiento.
- **Integridad:** ningún resultado debe aplicarse dos veces, sobrescribir una versión incorrecta o dejar inconsistencias entre archivos y base de datos.
- **Confiabilidad:** los errores, timeouts y trabajos sin respuesta deben detectarse y gestionarse sin perder su trazabilidad.
- **Reversibilidad:** durante la migración gradual debe ser posible detener nuevas redirecciones y recuperar los trabajos afectados mediante el flujo legado.
- **Observabilidad:** cada trabajo debe poder rastrearse desde su delegación a la ACL hasta su finalización o fallo.

Estos criterios complementan las condiciones de éxito del roadmap y servirán como referencia para autorizar el avance entre fases.

##### Métricas, umbrales y alertas

El monitoreo se basará en una línea base obtenida del OCR legado durante la fase 0. Las métricas se compararán utilizando documentos de características equivalentes, considerando formato, tamaño y número de páginas.

| Métrica | Método de seguimiento | Criterio preliminar | Condición de alerta |
| --- | --- | --- | --- |
| **Tasa de éxito OCR** | Relación entre trabajos completados correctamente y trabajos procesados, distinguiendo resultados válidos de errores técnicos. | No inferior a la línea base del legado para documentos comparables. | Incremento sostenido de fallos respecto a la línea base. |
| **Latencia P95** | Medición del tiempo transcurrido desde la delegación del trabajo hasta la recepción del resultado terminal. | P95 ≤ 120 % de la línea base comparable. | Superación sostenida del objetivo de latencia. |
| **Errores de contrato** | Conteo de mensajes rechazados por esquemas inválidos o versiones incompatibles. | 0 errores durante las pruebas de contrato y el tráfico habilitado. | Cualquier incompatibilidad detectada. |
| **Aplicación duplicada de resultados** | Registro de intentos de aplicación y estado final por `jobId`. | 0 resultados aplicados más de una vez. | Cualquier aplicación duplicada confirmada. |
| **Trabajos sin respuesta** | Seguimiento de trabajos pendientes y tiempo transcurrido respecto a su deadline. | Todo trabajo vencido debe registrar un resultado de fallo o activar recuperación. | Trabajos que superen su deadline sin gestión. |
| **Consistencia de archivos y resultados** | Validación de referencias, checksums, texto y PDF de archivo cuando corresponda. | 0 inconsistencias críticas de persistencia. | Archivo faltante, checksum inválido o resultado aplicado al documento equivocado. |
| **Uso de fallback / rollback** | Conteo de trabajos redirigidos nuevamente al procesamiento legado por fallos del nuevo flujo. | Mantener una tendencia estable o decreciente durante cada incremento. | Incremento sostenido de recuperaciones por error. |
| **Limpieza de objetos temporales** | Verificación de objetos de entrada y salida asociados a trabajos finalizados. | Sin objetos huérfanos fuera del período de retención definido. | Acumulación de objetos que debieron eliminarse. |

Los umbrales son objetivos preliminares, no mediciones realizadas. El valor propuesto para P95 y las tolerancias de comparación deben calibrarse con el corpus y la línea base de la fase 0, antes de utilizarse como condiciones definitivas de aceptación.

Se distinguirán dos niveles de alerta:

- **Crítica:** pérdida de trabajos, aplicación duplicada, incumplimiento de contratos, corrupción de archivos o inconsistencias de persistencia. Requiere detener la ampliación del tráfico y evaluar rollback.
- **De degradación:** aumento sostenido de latencia, errores técnicos, trabajos pendientes o acumulación de objetos temporales. Requiere investigación y puede detener el avance si supera los umbrales acordados.

##### Mecanismos de monitoreo y observabilidad

La observabilidad utilizará la interfaz I-8 del diseño propuesto, basada en OpenTelemetry, junto con los eventos y endpoints ya definidos en los contratos de integración.

##### Logs estructurados

La ACL y el microservicio registrarán los principales cambios de estado de cada trabajo: delegación, recepción del evento, inicio de procesamiento, finalización, error, reintento y aplicación del resultado.

Cada registro deberá incluir `jobId`, `correlationId`, tipo de evento, estado y marca temporal. No se almacenará el contenido OCR ni información sensible del documento en los logs.

##### Métricas operativas

Se recopilarán contadores de trabajos procesados, completados, fallidos, reintentados y pendientes, además de distribuciones de latencia.

También se supervisarán la disponibilidad del servicio mediante `/health/live` y `/health/ready`, los errores de validación y el crecimiento de objetos temporales en MinIO.

##### Trazabilidad distribuida

Los identificadores `correlationId` y `traceparent` permitirán seguir una operación a través del worker, la ACL, el Event Broker y el microservicio OCR.

La correlación deberá permitir identificar dónde ocurrió una demora o fallo, incluso cuando el procesamiento se realice mediante eventos asíncronos.

##### Seguimiento de trabajos

El endpoint `GET /ocr/jobs/{jobId}` permitirá consultar el estado del procesamiento cuando sea necesario realizar un diagnóstico. Esta consulta es complementaria al flujo de eventos y no sustituye `OcrCompleted` como canal de entrega de resultados.

La configuración específica de dashboards, herramientas de alertamiento y almacenamiento de métricas se definirá durante la implementación. Este plan establece qué información debe estar disponible, sin asumir que la infraestructura de monitoreo ya se encuentra desplegada.

##### Checkpoints de avance y rollback

Los checkpoints complementan el roadmap existente y se aplicarán antes de avanzar a la siguiente fase. No modifican sus incrementos ni sus dependencias.

| Fase del roadmap | Checkpoint de control | Acción ante incumplimiento |
| --- | --- | --- |
| **0. Caracterización** | Corpus reproducible y línea base documentada para texto, archivos, errores y latencia. | No iniciar comparaciones ni habilitar tráfico hasta completar la referencia. |
| **1. Preparación** | Contratos válidos, aislamiento de objetos por `jobId`, mock verificable y ruta legado sin cambios con la flag apagada. | Mantener la flag desactivada y corregir la integración. |
| **2. Ejecución en sombra** | Resultados comparables con el legado, diferencias revisadas, trazabilidad completa y limpieza de objetos verificada. | Suspender la ejecución en sombra y conservar exclusivamente los resultados del legado. |
| **3. Enrutamiento gradual** | Métricas dentro de los límites acordados, sin inconsistencias críticas y con recuperación verificada. | Detener nuevas redirecciones y ejecutar rollback controlado de los trabajos afectados. |
| **4. Consolidación** | Cobertura funcional validada, estabilidad sostenida y aprobación del equipo antes de retirar el OCR legado. | Mantener la implementación legado disponible; posponer su retirada o restaurarla si aún es recuperable. |

##### Procedimiento general de rollback controlado

Durante las fases en las que exista tráfico real hacia el microservicio:

1. **Suspender nuevas redirecciones:** desactivar la feature flag para que los nuevos trabajos vuelvan a utilizar el OCR legado.
2. **Identificar trabajos afectados:** localizar los `jobId` pendientes, fallidos o todavía en ejecución.
3. **Controlar resultados tardíos:** impedir que eventos recibidos después del rollback sobrescriban resultados ya aplicados o correspondientes a otra versión del documento.
4. **Recuperar trabajos incompletos:** determinar cuáles requieren reintento o reprocesamiento mediante el motor legado, evitando duplicaciones.
5. **Verificar la consistencia:** revisar texto, referencias de archivos, checksums y estado final de los trabajos recuperados.
6. **Registrar el incidente:** documentar la causa, los trabajos afectados, la acción aplicada y las condiciones necesarias para reanudar la migración.

La desactivación de la feature flag no cancela automáticamente los trabajos previamente publicados. Por ello, el control de resultados tardíos y la idempotencia son requisitos para una recuperación segura.

El mecanismo concreto de espera o reanudación entre Celery y `OcrCompleted`, así como la cancelación de trabajos en curso, permanece como **decisión técnica pendiente**. Su resolución deberá validarse antes de habilitar tráfico real en la fase 3. Asimismo, la retirada definitiva del OCR legado en la fase 4 solo deberá aprobarse cuando exista suficiente evidencia de estabilidad y se haya definido la estrategia de recuperación posterior a su eliminación.

##### Estrategia de validación y aceptación

La validación se realizará progresivamente y estará vinculada a los checkpoints del roadmap, reutilizando las evidencias documentadas en la PoC sin duplicar la matriz de pruebas.

###### Validación de integración

Durante la preparación se verificarán la publicación y recepción de `DocumentReceived` y `OcrCompleted`, la traducción de resultados mediante `OcrAcl`, la compatibilidad de esquemas, la correlación por `jobId` y el control de acceso a los objetos de cada trabajo.

También deberán probarse los escenarios mínimos de la PoC: flujo exitoso, servicio no disponible o timeout, y recepción de un resultado inválido o duplicado.

###### Validación funcional

En la ejecución en sombra se utilizará un corpus representativo de PDFs e imágenes escaneadas para comparar el texto extraído, la generación de archivos de salida, los errores y el comportamiento frente a documentos problemáticos.

Las diferencias se clasificarán según su impacto. No se exigirá necesariamente igualdad exacta entre textos OCR cuando existan variaciones aceptables, pero las diferencias que afecten la integridad del documento o su procesamiento posterior deberán resolverse antes de avanzar.

###### Validación operativa

Durante el enrutamiento gradual se revisarán las métricas de éxito, latencia, contratos, trazabilidad, trabajos pendientes y consistencia de archivos.

Antes de incrementar el tráfico se comprobará que las alertas funcionan y que la recuperación de trabajos afectados puede ejecutarse sin aplicar resultados duplicados.

###### Aceptación y cierre

Cada fase se considerará aceptada cuando:

- Sus criterios de éxito y checkpoints estén satisfechos.
- No existan incidentes críticos de integridad o compatibilidad sin resolver.
- Las métricas cumplan los umbrales acordados o las desviaciones estén justificadas.
- Las evidencias correspondientes estén documentadas y sean reproducibles.
- El equipo autorice expresamente el avance a la siguiente fase.

**Referencias internas:** roadmap incremental de migración, contratos OCR (interfaces I-1 a I-9), ADR-OCR US-009, Spike US-008, plan inicial Strangler Fig y evidencias de la PoC en `pocs/lab03/evidence/test-execution.log`.

#### Actualización de la documentación oficial en Gitlab Wiki

**Enlace de la wiki**: <https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/architecture/OCR-Interfaces-and-Contracts>
