# Software Development 6 — Laboratory 4

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Aplicación de 12 Factor App y arquitectura C3 de Paperless-ng  
**Fecha:** 21 de octubre, 2026

## Objetivos del laboratorio

- Diagnosticar el estado de Paperless-ngx frente a los doce factores, con énfasis en OCR y Search.
- Priorizar la adopción de los factores durante la extracción progresiva de microservicios.
- Revisar C1 y C2, si los cambios arquitectónicos lo requieren, y diseñar diagramas C3 de los contenedores principales.
- Integrar los hallazgos, decisiones y diagramas en la documentación del Capstone.

---

## Actividad 1 - Aplicando 12 Factor App a Paperless-ngx

### 1.1. Diagnóstico del sistema legado

#### Cómo funciona hoy Paperless-ngx

**Alcance de la revisión.** Se analizó Paperless-ngx 3.2.1 (`src/paperless/version.py:3`) ejecutándose junto a una base de datos PostgreSQL 18 y un broker de mensajes Valkey 9. No se usaron los servicios opcionales Tika ni Gotenberg. Los hallazgos salen de leer el código fuente, revisar la configuración del contenedor evaluado y realizar comprobaciones puntuales (versiones de herramientas, conteo de dependencias entre módulos, tiempo de arranque y una observación manual de la subida de varios documentos, sin medición de tiempos). El diagnóstico se orienta a evaluar la extracción futura de OCR y Search como servicios independientes, comunicados con el monolito mediante una capa anticorrupción (ACL), con la extensibilidad y la disponibilidad como criterios de esa evolución.

**Visión general.** Paperless-ngx es una aplicación Django con un único repositorio y una única imagen Docker (`Dockerfile`). Dentro de un mismo contenedor corren cinco procesos:

- **Servidor web:** atiende la interfaz y la API.
- **Worker:** ejecuta las tareas en segundo plano, entre ellas el OCR y el indexado.
- **Consumer:** vigila la carpeta de entrada y encola los documentos nuevos.
- **Scheduler:** lanza las tareas programadas.
- **Flower:** panel de monitoreo de tareas.

OCR y Search no son servicios independientes: son código que corre dentro de este monolito, por lo que su extracción como servicios propios es una evolución posible, no una característica existente. Solo la base de datos (PostgreSQL) y el broker de mensajes (Valkey) corren en contenedores separados, como servicios de apoyo del mismo despliegue.

El worker no separa colas: existe una sola cola (`celery`) y un solo tipo de worker. Por lo tanto, **OCR, indexado y correo comparten la misma cola y el mismo worker**, y una carga pesada de uno puede retrasar a los otros. En una observación manual subiendo varios documentos, cada uno comenzó a procesarse recién cuando terminó el anterior, lo que es coherente con un solo worker y una sola cola (no se midieron tiempos).

**Unidad de despliegue única.** Como todo el sistema se construye y se ejecuta como una sola imagen y un solo contenedor, la aplicación se despliega, se reinicia y se detiene como una unidad. Un cambio en OCR o en Search obliga a reconstruir y redesplegar toda la aplicación, y detener o perder el contenedor interrumpe a la vez la interfaz, la API, el OCR y el indexado. Además, todos los procesos comparten los recursos de ese contenedor, por lo que el OCR compite por CPU y memoria con el resto de los componentes. Cada funcionalidad nueva debe convivir con el acoplamiento medido entre módulos (ver factor I), de modo que el costo de extender el sistema crece con cada adición.

**OCR (reconocimiento de texto).** Cuando entra un documento, la tarea `consume_file` (`src/documents/tasks.py:182`) lo procesa con `ConsumerPlugin.run` (`src/documents/consumer.py:401`), que llama al parser de Tesseract (`src/paperless/parsers/tesseract.py`). El OCR corre dentro del mismo proceso del worker, usando la librería `ocrmypdf` con varios hilos (`tesseract.py:280-281`).

- **Fallo en un documento nuevo:** el sistema lo marca como fallido y lo informa (`consumer.py:227-236`, `:565-577`). El fallo es visible.
- **Fallo al reprocesar (re-OCR):** el error se captura y solo se escribe en el log, sin avisar (`tasks.py:466-469`).
- **Si el worker muere a mitad de un OCR:** la tarea no se reencola y el documento puede quedar sin procesar en la carpeta de entrada (factor IX).
- **OCR remoto (opcional):** `src/paperless/parsers/remote.py` permite enviar documentos a un servicio externo. Si se configura, el modo por defecto (`always`) envía **todos** los documentos compatibles a ese tercero (`settings/__init__.py:1197-1204`). En el despliegue evaluado no está configurado.
- **Configuración:** las opciones de OCR se leen primero de la base de datos y, si no hay valor, de variables de entorno (`src/paperless/config.py:48`). Un cambio en la base de datos se aplica al siguiente documento, sin redesplegar.
- **Herramientas instaladas:** tesseract 5.5.0, ocrmypdf 17.12.1, ghostscript 10.05.1 y qpdf 12.2.0; idiomas deu, eng, fra, ita, spa y osd.

**Search (búsqueda).** Es un índice Tantivy guardado en una carpeta local del contenedor (`INDEX_DIR`, `settings/__init__.py:86`), gestionado por `src/documents/search/_backend.py`.

- **Control de escrituras:** se usa un archivo de bloqueo (`.tantivy.lock`) para que dos procesos no escriban a la vez, con espera de 10 s por intento y 4 intentos (`_backend.py:57-60`, `:202-222`).
- **Escrituras individuales:** si el bloqueo falla, la tarea se reprograma hasta 5 veces (`_backend.py:696-734`, `tasks.py:91-130`). Hay recuperación.
- **Escrituras masivas:** `bulk_update_documents` no captura ese error ni se reintenta (`tasks.py:310-334`). No hay recuperación.
- **Permisos:** el índice guarda propietario y visibilidad de cada documento, y filtra los resultados en el propio backend (`_schema.py:179-189`, `_backend.py:329`).
- **Segundo índice:** existe otro índice independiente para funciones de IA/LLM (`settings/__init__.py:107-112`).

**Flujo de un documento: del OCR al índice de búsqueda.** Al terminar el OCR, la señal `document_consumption_finished` se emite dentro de la tarea `consume_file` y uno de sus handlers actualiza el índice directamente (`consumer.py:673`, `signals/handlers.py:795-803`), por lo que la escritura ocurre en el worker. El re-OCR también actualiza el índice (`tasks.py:458-462`). Además del worker, escriben en el índice el servidor web (`views.py`), la administración (`admin.py`), las ediciones masivas (`bulk_edit.py`) y el comando `document_index`. En total, **hay cinco orígenes de escritura sobre un mismo índice en disco local**.

#### Tabla de diagnóstico del estado

*Nivel de limitación observado:* **Adecuado** (sin limitaciones relevantes), **Mejorable** (limitación que condiciona la extracción o la operación) y **Deficiente** (limitación que puede causar pérdida de trabajo o bloquea la extracción).

| Factor 12FA | ¿Cómo se maneja HOY en Paperless-ngx? | Problema actual o limitación | Oportunidad de mejora |
| --- | --- | --- | --- |
| I. Codebase (Código base) | Un repositorio y una imagen para todos los procesos. OCR vive en `src/paperless/parsers/` y Search en `src/documents/search/`, mezclados con web y API. OCR es usado por 7 archivos externos (`celery.py`, `checks.py`, `document_thumbnails.py`, `tasks.py`, `consumer.py`, `documents/parsers.py`, `views.py`) y Search por 9 módulos (`tasks.py`, `views.py`, `bulk_edit.py`, `admin.py`, `handlers.py`, `document_index.py`, `paperless/views.py`, `ai_classifier.py`, `settings`). | **Nivel: Mejorable.** Un código base con varios procesos es lo que describe el factor, pero el acoplamiento dificulta separar OCR y Search: en OCR la dependencia es de ida y vuelta (`documents/parsers.py:17`) y en Search es **circular** (`tasks.py:59` y `_backend.py` se importan entre sí). Cortar estos acoplamientos es prerrequisito para extraerlos detrás de una capa ACL, y mientras existan, cada funcionalidad nueva en OCR o Search debe tocar o convivir con esos módulos dependientes, lo que encarece extender el sistema. | Servicios nuevos en repositorio propio. Los contratos compartidos van en bibliotecas versionadas, no en código copiado. |
| II. Dependencies (Dependencias) | Las librerías Python están declaradas y bloqueadas (`pyproject.toml`, `uv.lock`). Las herramientas de sistema (tesseract, ghostscript, qpdf) se instalan al construir la imagen (`Dockerfile`). | **Nivel: Adecuado.** Única excepción: si se define `PAPERLESS_OCR_LANGUAGES`, al arrancar se instalan idiomas con `apt-get`, y si falla el arranque se detiene. | Imagen del servicio nuevo con todas las dependencias, idiomas incluidos, fijadas en el build. No se instala nada al arrancar. |
| III. Config (Configuración) | OCR lee primero la base de datos y luego variables de entorno (`config.py:48`). Tika y correo leen solo el entorno. En Search, la ruta del índice se deriva de `DATA_DIR` y no tiene variable propia (`settings/__init__.py:86`). | **Nivel: Mejorable.** Hay dos fuentes de configuración. La de base de datos aplica sin redesplegar, pero queda fuera del entorno y del control de versiones. Además, leer la configuración puede escribir en la base de datos (`_get_config_instance`). | Servicio nuevo con toda su configuración por variables de entorno, incluidas las direcciones de otros servicios y el flag de delegación que usará la capa ACL para decidir si una operación va al monolito o al servicio nuevo. El mecanismo del flag es una decisión abierta (`specs/overview.md`). |
| IV. Backing Services (Servicios de apoyo) | Base de datos, broker, OCR remoto, Tika y Gotenberg se alcanzan por dirección configurable (`settings/custom.py:223-229`, `settings/__init__.py:248`). Tika solo se activa con `PAPERLESS_TIKA_ENABLED`. | **Nivel: Mejorable.** Los servicios de apoyo están bien desacoplados, pero el índice de Search, el índice LLM y las carpetas `media`, `consume`, `data` y `scratch` son directorios locales, no servicios adjuntos. | El servicio nuevo alcanza todo por URL. El monolito se comunica con los nuevos servicios de OCR y Search solo a través de una capa anticorrupción (ACL), nunca por disco ni base de datos compartidos. Cómo se comparten los archivos con el servicio de OCR es una decisión abierta. |
| V. Build, Release, Run (Compilación, publicación y ejecución) | La imagen se construye por etapas (`Dockerfile`). En cada arranque se ejecutan migraciones, reindexado, migración del índice LLM e idiomas, y ningún proceso inicia hasta que terminan. Los compose usan la etiqueta `:latest`. | **Nivel: Mejorable.** Esos pasos retrasan cada arranque (aprox. 30 s en una medición). `:latest` no identifica la versión desplegada y `docs/` no describe cómo volver a una versión anterior. Al ser una sola imagen, cualquier cambio en OCR o Search obliga a reconstruir y redesplegar toda la aplicación, y OCR y Search no pueden publicarse ni revertirse por separado. | Imagen inmutable por build. Una release es imagen más configuración con un ID, y el rollback consiste en elegir una release anterior. Con servicios separados, OCR y Search tendrían ciclos de publicación y rollback propios. |
| VI. Processes (Procesos) | El estado persistente está en disco local: índice, `media`, `scratch`, agenda de tareas y archivos de bloqueo. Una tarea (`update_document_in_llm_index`) envía el objeto `Document` completo, mientras que `index_document` envía solo el identificador (`tasks.py:99,756`). | **Nivel: Deficiente.** El estado vive en disco local y no en un servicio adjunto. La coordinación de escrituras al índice es solo un archivo de bloqueo: varias instancias se coordinan únicamente si comparten esa carpeta. Enviar el modelo completo acopla productor y consumidor. Mientras el estado siga en disco local, OCR y Search no pueden moverse a otra instancia sin externalizarlo primero. | Servicio nuevo sin estado local entre tareas. Archivos e índice en un almacén adjunto (dónde: decisión abierta). Mensajes con identificadores, no con objetos del modelo, que es el tipo de contrato que cruzará la capa ACL entre el monolito y los servicios nuevos. |
| VII. Port Binding (Asignación de puertos) | El servidor web escucha en un puerto configurable (por defecto 8000). OCR corre como tarea del worker y Search se usa dentro del mismo proceso. | **Nivel: Adecuado.** La aplicación se expone por puerto. OCR y Search no tienen puerto propio, lo cual es correcto porque son código dentro de otros procesos. | Servicios nuevos con puerto configurable. Un endpoint de salud es una práctica del proyecto, no parte del factor original (`specs/twelve-factor.md`). |
| VIII. Concurrency (Concurrencia) | Cada tipo de proceso (web, worker, consumer, scheduler) se lanza por separado, con 1 worker por defecto. No hay colas separadas: OCR, indexado y correo comparten una sola. Search coordina sus 5 orígenes de escritura con un archivo de bloqueo. En una observación manual subiendo varios documentos, cada uno comenzó a procesarse cuando terminó el anterior (sin medición de tiempos). | **Nivel: Deficiente.** Una ráfaga de documentos para OCR puede retrasar el indexado y viceversa, y los documentos se procesan en serie. Escalar Search con réplicas solo funciona si comparten la misma carpeta. Con una sola cola y un solo tipo de worker, OCR y Search no pueden escalar de forma independiente: aumentar la capacidad implica aumentar los recursos del contenedor completo, no solo del componente que lo necesita. | Servicios nuevos que escalan añadiendo instancias, con colas separadas por tipo de carga (por ejemplo, OCR por un lado e indexado por otro). |
| IX. Disposability (Desechabilidad) | El worker confirma cada tarea al empezarla: no hay `acks_late` ni `reject_on_worker_lost` en `src/paperless/` ni en `tasks.py`, así que rige el valor por defecto de Celery. `consume_file` no tiene reintentos (`tasks.py:181`). Solo `index_document`, `remove_document_from_index` y una tarea LLM reintentan. No hay tiempo de apagado configurado: sin `STOPSIGNAL` ni `stop_grace_period`, rigen los valores por defecto de Docker (SIGTERM, 10 s). s6-overlay (`Dockerfile:251`) corre sin `S6_KILL_GRACETIME` y los servicios `svc-*` no tienen scripts `finish`. | **Nivel: Deficiente.** La tarea se confirma al empezar y no se reintenta: si el worker muere a mitad de un OCR, no se reencola y el documento puede quedar sin procesar. Sin tiempo de gracia propio, un apagado con OCR largo en curso puede terminar de forma forzada. Como todo corre en un solo contenedor, detenerlo o perderlo interrumpe a la vez la interfaz, la API, el OCR y el indexado, y la recuperación implica un arranque completo. Alcance: análisis de código y configuración de un contenedor. | Servicios nuevos con arranque rápido, parada limpia, tareas idempotentes y trabajos devueltos a la cola si el proceso muere. Con servicios separados, la caída de OCR o de Search no tendría por qué detener el resto del sistema. |
| X. Dev/Prod Parity (Paridad desarrollo/producción) | Sin base de datos configurada se usa SQLite; hay variantes con SQLite, PostgreSQL y MariaDB. Los compose usan `paperless-ngx:latest` y los paquetes de sistema de la imagen no tienen versión fijada (`Dockerfile`). | **Nivel: Mejorable.** Con `:latest` y paquetes sin fijar, dos builds pueden traer versiones distintas de tesseract, ghostscript o qpdf. | Los mismos servicios de apoyo en desarrollo y producción mediante un compose de desarrollo, e imagen con versión fija. |
| XI. Logs (Registros) | Los logs salen por consola y además se guardan en tres archivos rotativos propios (`settings/__init__.py:616-671`). Durante `consume_file` cada línea lleva el ID de la tarea. | **Nivel: Mejorable.** La aplicación gestiona sus propios archivos de log, algo que el factor delega al entorno. El ID de correlación existe solo en `consume_file`: no está en el re-OCR ni en el indexado, así que no se puede seguir un documento de OCR a índice solo con los logs. | Servicios nuevos que emiten eventos estructurados solo a consola, con un ID de correlación en cada petición y evento (requisito del proyecto, `specs/overview.md`). El ID debe viajar también a través de la capa ACL para poder seguir un documento entre el monolito y los servicios nuevos. |
| XII. Admin Processes (Procesos administrativos) | Las tareas administrativas son comandos de una sola ejecución (`src/documents/management/commands/`): reindexar, regenerar OCR, exportar, importar, etc. Se ejecutan con el mismo código y la misma imagen que la aplicación. | **Nivel: Adecuado.** Son procesos efímeros con el mismo código y configuración. Detalle: algunos comandos de arranque (reindexado, migración del índice LLM) se ejecutan en cada inicio. | Servicios nuevos con sus propias tareas administrativas (reindexado de Search, regeneración de OCR) como procesos efímeros en la misma imagen y entorno. |

**Síntesis del diagnóstico:** Paperless-ngx 3.2.1 cumple en lo esencial los factores I, II, VII y XII; los hallazgos relevantes para OCR y Search se concentran en cinco puntos. Primero, el **estado local**: el índice de Search, el índice LLM y los archivos residen en disco local y el índice recibe escrituras de cinco orígenes coordinadas solo por un archivo de bloqueo, por lo que hoy Search no puede moverse a otra máquina ni escalar con réplicas, y su dependencia circular con otros módulos obliga a cortar acoplamientos antes de extraerlo. Segundo, los **fallos silenciosos o sin recuperación**: el re-OCR no avisa cuando falla, el OCR de documentos nuevos no se reintenta y, como la tarea se confirma al empezar, un OCR en curso se perdería si el worker muere, dejando documentos sin procesar o fuera del índice sin que nadie lo note. Tercero, el **modelo de procesos y arranque**: OCR, indexado y correo comparten una sola cola y un solo worker, por lo que los documentos se procesan en serie, el arranque tarda aprox. 30 s porque ejecuta migraciones y reindexado antes de atender, y el ID de correlación solo cubre `consume_file`. Cuarto, la **unidad de despliegue única**: todo se construye, se despliega y se detiene como una sola imagen y un solo contenedor, de modo que un cambio en OCR o Search obliga a redesplegar toda la aplicación, la caída del contenedor interrumpe todos los componentes a la vez, y cada funcionalidad nueva debe convivir con el acoplamiento entre módulos, lo que encarece extender el sistema. Quinto, la **reproducibilidad**: `:latest` y paquetes de OCR sin versión fija permiten que dos builds traigan herramientas distintas, y con OCR remoto configurado el modo `always` enviaría todos los documentos a un tercero. En conjunto, estas limitaciones muestran que una sola instancia del monolito no es una base óptima para OCR y Search si el objetivo es extender el sistema con facilidad y mantenerlo disponible. Algunas mejoras (colas separadas, confirmación tardía de tareas, logs con ID de correlación, versiones fijas y tiempo de gracia de apagado) pueden hacerse dentro del monolito y son prerrequisitos de bajo costo, pero no eliminan la unidad de despliegue única ni el acoplamiento que limitan el crecimiento. Por eso se justifica evaluar la extracción futura de OCR y Search como servicios independientes detrás de una capa anticorrupción (ACL), como opción de evolución y no como estado actual. Los hallazgos se basan en lectura de código, configuración y comprobaciones puntuales de una sola ejecución en un solo contenedor.

**Evidencias consultadas:**

- **[CODE]** `src/documents/`: `tasks.py`, `consumer.py`, `signals/handlers.py`, `search/_backend.py`, `search/_schema.py`, `views.py`, `admin.py`, `bulk_edit.py`, `parsers.py` y `management/commands/`.
- **[CODE]** `src/paperless/`: `settings/__init__.py`, `settings/custom.py`, `config.py`, `logging.py`, `version.py` y `parsers/` (`tesseract.py`, `remote.py`, `tika.py`, `mail.py`, `registry.py`).
- **[CODE]** Infraestructura: `Dockerfile`, `pyproject.toml`, `uv.lock`, `docker/compose/*.yml`, `docker/rootfs/` (scripts de arranque y comandos) y `docker/init-flow.drawio.png` (flujo de arranque).
- **[CODE]** Contenedor evaluado `paperless-webserver-1`, con etiqueta de imagen `version=3.2.1`, junto a `paperless-db-1` y `paperless-broker-1`.
- **[DOCS]** `docs/` (sin mecanismo de rollback documentado), `specs/twelve-factor.md`, `specs/overview.md`, `AGENTS.md`.

### 1.2. Plan de adopción y priorización de los doce factores

**Criterio de priorización:**

El plan de adopción de Twelve-Factor App se elaboró a partir del diagnóstico del sistema legado, análisis de Paperless-ngx y la revisión de los repositorios de OCR Service y Search Service. Para estos, se consideraron cuatro criterios:

1. Impacto en la extracción, escalabilidad y disponibilidad de OCR/Search
2. Dependencias arquitectónicas que condicionan la implementación de otros componentes
3. Riesgo operativo asociado a pérdida de trabajos, inconsistencias o fallos.
4. Esfuerzo de adopción, considerando la madurez actual de los servicios.

#### Estado de referencia actual

Paperless-ngx mantiene OCR y Search dentro del monolito. Los microservicios OCR y Search cuentan con estructuras iniciales en .NET, configuración básica, contenedorización y pipelines CI, pero todavía no ejecutan sus funcionalidades de negocio de extremo a extremo. La ACL de OCR se encuentra en desarrollo y la de Search corresponde a una etapa posterior.

| Factor 12FA | Fase de adopción (inicio / desarrollo / despliegue / futuro) | Acción concreta | Justificación | Prioridad (Alta / Media / Baja) |
| --- | --- | --- | --- | --- |
| I. Codebase | Inicio | Establecer interfaces y contratos versionados para OCR y Search, desacoplando las llamadas directas del monolito mediante sus respectivas ACL. Mantener los microservicios como unidades de código y despliegue independientes. | El diagnóstico identificó dependencias entre OCR/Search y otros módulos, incluida una dependencia circular en Search. Definir fronteras explícitas permite sustituir progresivamente las implementaciones locales sin trasladar modelos internos de Django a los nuevos servicios. | Alta |
| II. Dependencies | Despliegue | Mantener dependencias declaradas y versiones controladas en cada servicio, incorporar las bibliotecas necesarias para OCR/OpenSearch y fijar versiones reproducibles de SDK, paquetes y herramientas de sistema dentro de las imágenes. Evitar instalaciones de dependencias durante el arranque. | Paperless ya utiliza uv.lock y los servicios .NET centralizan versiones NuGet, por lo que existe una base adecuada. Sin embargo, imágenes y herramientas con versiones variables pueden producir diferencias entre compilaciones, especialmente en el procesamiento OCR. La prioridad se concentra en asegurar reproducibilidad antes del despliegue independiente. | Media |
| III. Config | Inicio | Definir configuración externa y validada para endpoints de servicios, credenciales, timeouts, parámetros OCR, conexión con OpenSearch y mecanismos de delegación/fallback de las ACL. Utilizar variables de entorno y gestionar secretos fuera del código. | Paperless combina configuración de entorno y base de datos, mientras que los servicios nuevos todavía carecen de configuración funcional completa. Externalizar y validar estos parámetros permite modificar destinos y activar o desactivar la delegación sin reconstruir imágenes, requisito importante para la migración incremental y su reversibilidad. | Alta |
| IV. Backing Services | Desarrollo | Integrar OpenSearch como almacenamiento del índice de búsqueda y definir un mecanismo externo de transferencia de documentos para OCR, evitando dependencias entre servicios mediante rutas locales compartidas. Incorporar broker y almacenamiento de objetos conforme al contrato de integración aprobado, con conexiones configurables. | Actualmente Search depende de un índice Tantivy en disco local y OCR utiliza archivos dentro del entorno del worker. Estas dependencias impiden una extracción limpia. Para OCR, el mecanismo de transferencia y la infraestructura de mensajería requieren validación antes de considerarse operativos. | Alta |
| V. Build, Release, Run | Despliegue | Separar construcción, publicación y ejecución mediante imágenes versionadas e inmutables para OCR y Search. Publicarlas mediante CI/CD, mantener la configuración por entorno y ejecutar migraciones o inicializaciones como operaciones controladas, independientes del arranque normal. | El monolito ejecuta migraciones y comprobaciones de índices al iniciar, mientras que los nuevos servicios aún no cuentan con un proceso completo de publicación y promoción de releases. Separar estas etapas permite desplegar y revertir OCR/Search individualmente, reduciendo el impacto de cambios y fallos sobre Paperless-ngx. | Alta |
| VI. Processes | Desarrollo | Mantener los procesos de servicio sin estado persistente local, externalizar archivos, índices y estados duraderos de trabajos. Definir contratos que intercambien identificadores y referencias de recursos en lugar de objetos Django o rutas internas del monolito. | La persistencia local de archivos e índices y el acoplamiento de las tareas Celery dificultan reinicios y escalamiento independiente. La extracción exige que cada instancia pueda procesar solicitudes sin depender de información persistente exclusiva de su proceso. Paperless conservará la propiedad de los documentos y su persistencia final. | Alta |
| VII. Port Binding | Inicio | Mantener los puertos HTTP configurables en las APIs de OCR y Search, documentar sus direcciones de acceso y habilitar las conexiones correspondientes desde las ACL. Conservar endpoints básicos de salud y ampliarlos según las dependencias reales. | Paperless ya expone su aplicación mediante un puerto configurable y ambos proyectos .NET cuentan con una base HTTP. No existe una limitación arquitectónica importante en este factor, ya que los ajustes pendientes son principalmente de configuración y documentación de integración. | Baja |
| VIII. Concurrency | Desarrollo | Separar las cargas de OCR, indexación y tareas generales mediante rutas de procesamiento diferenciadas. Definir límites de concurrencia, control de saturación y capacidad de escalar workers o instancias de servicio según su carga específica. | Actualmente OCR, indexado y correo comparten la queue Celery predeterminada, mientras que las escrituras de Search utilizan bloqueo sobre un índice local. Esta organización provoca competencia por recursos y limita el escalamiento. La separación permitirá asignar capacidad según la naturaleza intensiva en CPU de OCR y las necesidades de consulta e indexación de Search. | Alta |
| IX. Disposability | Desarrollo | Incorporar procesamiento idempotente, identificadores de operación, timeouts, cancelación y apagado controlado. Definir confirmación de trabajos, reentrega, reintentos acotados y recuperación ante fallos, conservando temporalmente las rutas legadas como mecanismo de respaldo durante la migración. | El diagnóstico muestra que 'consume_file' utiliza confirmación temprana y no dispone de reintentos automáticos, por lo que la pérdida de un worker puede dejar trabajos incompletos. La ejecución OCR también carece de un protocolo específico de cancelación. Garantizar recuperación y evitar resultados duplicados es indispensable antes de trasladar procesamiento a servicios externos. | Alta |
| X. Dev/Prod Parity | Despliegue | Preparar entornos reproducibles mediante Docker Compose y CI con versiones compatibles de OCR, OpenSearch y las dependencias de integración seleccionadas. Utilizar las mismas imágenes de aplicación, variando únicamente la configuración y secretos por entorno. | Paperless admite varias configuraciones de base de datos y utiliza componentes con versiones variables. Reducir estas diferencias permitirá detectar incompatibilidades de contratos, procesamiento e infraestructura antes de desplegar la migración. | Media |
| XI. Logs | Desarrollo | Estandarizar registros estructurados enviados a 'stdout/stderr' y propagar identificadores de correlación entre Paperless, Celery, ACL y microservicios. Registrar estados y fallos de OCR, consultas, indexación y reintentos, e incorporar posteriormente métricas y trazas distribuidas. | El monolito combina salida de consola con archivos rotativos, y la correlación actual está limitada principalmente al consumo de documentos. Al introducir comunicación entre servicios, resulta necesario identificar el recorrido completo de cada operación para diagnosticar fallos y verificar la consistencia entre OCR y Search. | Alta |
| XII. Admin Processes | Futuro | Incorporar comandos administrativos independientes para reconstrucción de índices, reprocesamiento controlado y reconciliación de trabajos, ejecutados como procesos efímeros con la misma imagen y configuración de cada servicio. | Paperless ya utiliza comandos administrativos de una sola ejecución, por lo que existe una base adecuada. Los nuevos servicios necesitarán operaciones propias cuando incorporen persistencia e indexación reales, especialmente la reconstrucción de OpenSearch desde los datos autoritativos del monolito. | Media |

### 1.3. Estrategia de adopción por fases

La adopción de Twelve-Factor App se plantea de manera incremental, alineada con la estrategia Strangler Fig definida para el Capstone. Las fases representan una secuencia lógica de adopción y no necesariamente sprints independientes. Algunas actividades podrán desarrollarse en paralelo, siempre que se respeten sus dependencias técnicas y se valide su funcionamiento antes de avanzar a la siguiente etapa.

#### Inicio - Definición de fronteras y preparación de la integración

Esta fase busca establecer las condiciones necesarias para conectar el monolito con los servicios extraídos. Se prioriza la definición de contratos e interfaces de OCR y Search, identificando las responsabilidades que permanecerán en Paperless-ngx y aquellas que serán delegadas mediante las respectivas ACL.

Las interfaces deberán evitar dependencias directas de modelos Django, estructuras internas de Tantivy o rutas locales del sistema de archivos. Asimismo, se definirán los parámetros de configuración para endpoints, credenciales, timeouts y mecanismos de delegación, permitiendo controlar la transición entre las implementaciones legadas y los nuevos servicios.

El resultado esperado son fronteras arquitectónicas y contratos acordados, configuración externa definida y puntos de integración preparados para introducir los nuevos servicios sin sustituir inmediatamente el procesamiento legado.

#### Desarrollo - Extracción progresiva y procesamiento confiable

Esta fase concentra las mejoras de mayor impacto operativo. Para OCR, se implementará la comunicación con el motor de procesamiento externo, definiendo cómo transferir documentos y resultados sin depender de archivos locales compartidos entre contenedores. Por otro lado, Paperless-ngx conservará inicialmente la persistencia final de documentos, sus metadatos y permisos.

Para Search, se incorporará OpenSearch como servicio de almacenamiento y consulta, junto con contratos que permitan enviar operaciones de indexación y ejecutar búsquedas. La actualización del índice deberá desacoplarse de las transacciones principales del monolito, incorporando mecanismos de entrega confiable y reconciliación cuando corresponda.

En ambos casos se establecerán identificadores de operación, procesamiento idempotente, reintentos controlados, timeouts y recuperación ante fallos. También se buscará separar las cargas de OCR, indexación y tareas generales, evitando que compartan indefinidamente los mismos recursos de ejecución. Finalmente, se incorporarán registros estructurados e identificadores de correlación que permitan seguir una operación desde Paperless-ngx hasta la ACL y el microservicio correspondiente.

Los resultados esperados son flujos funcionales de OCR y Search ejecutados mediante sus nuevas interfaces, con manejo de errores, trazabilidad y pruebas de integración. La sustitución del legado se realizará progresivamente, conservando mecanismos de retorno mientras no se demuestre la estabilidad de cada flujo.

#### Despliegue - Reproducibilidad y operación independiente

Una vez establecidos los flujos principales, se consolidará el empaquetado y despliegue independiente de los servicios OCR y Search. Cada servicio utilizará imágenes Docker versionadas, dependencias controladas y configuración específica del entorno. Los pipelines CI/CD deberán construir y validar los artefactos, permitiendo utilizar una misma imagen inmutable en los diferentes entornos sin reconstruirla para cada despliegue.

Se prepararán entornos de integración representativos mediante contenedores y servicios de apoyo compatibles con la arquitectura objetivo. También se verificarán los endpoints de salud y disponibilidad, los tiempos de inicio, el apagado controlado y la recuperación de trabajos interrumpidos. Las migraciones, inicializaciones de índices y otras operaciones administrativas necesarias deberán ejecutarse de forma controlada, evitando que todas las instancias repitan estas tareas durante su arranque.

Como resultado esperado se tienen servicios desplegables y reversibles de forma independiente, con configuraciones reproducibles y pruebas que validen su comportamiento frente a las dependencias reales.

#### Futuro - Consolidación y optimización operativa

Una vez estabilizados los servicios extraídos, se ampliarán las capacidades de mantenimiento y recuperación. En Search se contempla automatizar operaciones de reconstrucción y reconciliación del índice a partir de los datos autoritativos de Paperless-ngx. Para OCR podrán incorporarse herramientas de reprocesamiento, recuperación de trabajos pendientes y diagnóstico de resultados inconsistentes.

También se podrán mejorar las métricas operativas, el seguimiento distribuido de solicitudes y el ajuste de recursos según la carga observada. Estas optimizaciones deberán basarse en evidencia obtenida durante las fases anteriores, evitando introducir complejidad que todavía no aporte beneficios verificables.

El resultado esperado de esta etapa es una arquitectura más fácil de mantener, monitorear y evolucionar, con procedimientos de recuperación y administración que permitan continuar la modernización sin depender del procesamiento legado.

**Dependencias, riesgos y criterios de seguimiento:**

La estrategia depende principalmente de la estabilidad de los contratos entre componentes, la definición del transporte de documentos y eventos, y la preservación de las responsabilidades del monolito durante la migración.

Los riesgos más relevantes son la pérdida o duplicación de trabajos OCR, las inconsistencias entre documentos e índices de búsqueda, los fallos de comunicación entre servicios y las diferencias de comportamiento respecto al sistema original.

Para controlar estos riesgos, el equipo verificará el avance mediante los siguientes criterios:

1. Compatibilidad funcional: las operaciones migradas deberán conservar los resultados esperados del legado, utilizando pruebas de caracterización, contrato e integración.
2. Confiabilidad: los trabajos interrumpidos deberán poder recuperarse sin aplicar resultados duplicados ni generar inconsistencias en documentos o índices.
3. Independencia operativa: OCR y Search deberán poder configurarse, reiniciarse y desplegarse sin requerir el reinicio completo de Paperless-ngx.
4. Trazabilidad: las operaciones deberán contar con identificadores que permitan relacionar solicitudes, procesamiento, resultados y errores entre componentes.
5. Reversibilidad: la delegación a los servicios nuevos deberá permitir retornar temporalmente a las rutas legadas mientras permanezcan disponibles y compatibles.

### 1.4. Documentación en el repositorio

- [twelve-factor-adoption](https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/architecture/twelve-factor-adoption)

---

## Actividad 2 - Arquitectura de componentes (C3)

### 2.1. Revisión de C1 y C2

**¿Se requieren actualizaciones?** Sí.

**Justificación:** La modernización ya decidió MinIO para el intercambio de archivos de OCR y aclaró que la ACL es lógica e interna al monolito. Los diagramas se actualizaron en la fuente LikeC4 para reflejar esas decisiones sin presentar la PoC como un despliegue final.

| Diagrama | Estado | Cambio realizado o justificación de no cambio | Evidencia / referencia |
| ----------------- | --------------------------- | --------------------------------------------- | ---------------------- |
| C1 - Contexto | Actualizado | Distingue el almacenamiento legado de MinIO como almacenamiento objetivo de OCR. | [`context_view`](../architecture/model.c4), [`images/context_view.png`](../architecture/images/context_view.png) |
| C2 - Contenedores | Actualizado | Reemplaza el volumen compartido por MinIO. `OcrAcl` pertenece al worker y `SearchAcl` a la API; su empaquetado físico sigue TBD. | [`containers_phase1`](../architecture/model.c4), [`images/containers_phase1.png`](../architecture/images/containers_phase1.png) |

**Referencia al modelo arquitectónico compartido:** [`../architecture/model.c4`](../architecture/model.c4).

### 2.2. C3 - Backend de Paperless-ngx

#### Alcance y límites del Backend

El alcance de este C3 es **el contenedor Backend / Worker de Paperless-ngx** en la Fase 1 de modernización. Se enfoca en el pipeline de ingesta (`consume_file`), el punto de intercepción para la extracción de OCR y la persistencia autoritativa del monolito.

El Backend de Paperless-ngx conserva:

- La propiedad de los modelos de dominio Django (`Document`, `Tag`, `Correspondent`, etc.), metadatos y almacenamiento definitivo en PostgreSQL.
- La gestión de usuarios, grupos y permisos de acceso por objeto mediante Django Guardian.
- El monitoreo de carpetas de consumo (`Folder Consumer`) y los endpoints REST consumidos por la SPA Angular.
- La ejecución de tareas en segundo plano con Celery y el mantenimiento del índice local Tantivy (en Fase 1).

El Backend delega:

- El procesamiento rasterizado de OCR a través de la interfaz de la Anti-Corruption Layer (`OcrAcl`), desacoplándose de OCRmyPDF y Tesseract cuando la bandera de delegación está activa.

**Diagrama C3:**

![C4 Level 3 - Backend Paperless-ngx Components](../architecture/images/backend_components.png)

La vista LikeC4 [`backend_components`](../architecture/model.c4) es la fuente de verdad del C3.

**Componentes y responsabilidades principales:**

| Componente | Responsabilidad arquitectónica | Límite relevante |
| --- | --- | --- |
| Task Coordinator (`consume_file`) | Orquesta los pasos del pipeline de ingesta en Celery: desencriptado, selección de parser, extracción, clasificación y persistencia. | No ejecuta OCR directamente si la delegación está activa; no interpreta eventos externos. |
| Parser Dispatcher (Strangler Fig) | Fábrica de parsers (`src/paperless/parsers/`). Intercepta la solicitud OCR aplicando el patrón **Strangler Fig**: desvía hacia `OcrAclAdapter` o ejecuta el fallback local de Tesseract. | No maneja mensajería externa ni almacenamiento de objetos S3. |
| Document Classifier | Módulo de clasificación (`scikit-learn`) que infiere etiquetas, corresponsales y tipos documentales a partir del texto extraído. | Solo consume texto plano normalizado; no interactúa con la ACL ni con microservicios. |
| Document Domain Service | Capa de servicio y ORM Django (`src/documents/models.py`). Persiste el documento final, contenido textual, metadatos y relaciones en PostgreSQL. | Es el único componente autorizado a modificar la base de datos relacional de Paperless. |
| Search Index Notifier | Handler de señales Django (`document_consumption_finished`). Notifica la finalización para actualizar el índice local Tantivy. | En Fase 1 escribe en disco local; en Fase 2 será interceptado por `SearchAcl`. |
| Anti-Corruption Layer (`OcrAcl`) | Fachada lógica interna al worker que aísla la comunicación con el microservicio OCR objetivo. | No expone detalles del broker de eventos ni de MinIO al resto del worker. |

**Patrones y decisiones arquitectónicas:**

- **Strangler Fig (Intercepción en el Dispatcher):** En lugar de refactorizar todo el framework de tareas de Celery, la bifurcación ocurre limpiamente en el selector de parsers de Paperless. Si el flag de delegación está encendido, el parser delega el trabajo al adaptador ACL; si falla o está apagado, el monolito retiene la capacidad de ejecutar la ruta legacy sin interrumpir el servicio.
- **Single Source of Truth (Persistencia Autoritativa):** Ningún microservicio externo escribe directamente en la base de datos de Paperless-ngx. El resultado del OCR (texto extraído y referencia al archivo procesado) es devuelto a través de la ACL y aplicado exclusivamente por el `Document Domain Service` bajo las reglas de negocio y permisos del monolito.
- **Event-Driven Interno por Señales:** El monolito coordina los efectos secundarios posteriores a la ingesta (indexación, clasificación, notificaciones WebSocket) mediante el sistema de señales desacopladas de Django (`signals/handlers.py`), manteniendo el worker extensible y desacoplado.

**Dependencias y comunicaciones:**

| Desde | Hacia | Comunicación | Propósito |
| --- | --- | --- | --- |
| `broker` (Valkey) | `taskCoordinator` (`consume_file`) | Protocolo Celery / Redis | Despachar la tarea de ingesta de un nuevo documento. |
| `consumer` (Folder Consumer) | `broker` (Valkey) | Protocolo Redis | Encolar la tarea tras detectar un archivo en `consume/`. |
| `taskCoordinator` | `parserDispatcher` | Llamada interna de proceso | Solicitar extracción de texto y generación de PDF de archivo. |
| `parserDispatcher` | `OcrAclAdapter` (`OcrAcl`) | Llamada interna a interfaz ACL | Delegar el paso OCR al subsistema moderno (Strangler Fig). |
| `OcrAclAdapter` (`OcrAcl`) | `parserDispatcher` | Resultado tipado en proceso | Devolver texto extraído y metadatos de archivo procesado. |
| `taskCoordinator` | `documentClassifier` | Llamada interna de proceso | Ejecutar clasificación automática con scikit-learn. |
| `taskCoordinator` | `documentService` | Llamada a ORM Django | Guardar registro `Document` y asociar metadatos. |
| `documentService` | `db` (PostgreSQL) | SQL | Persistir metadatos, permisos y texto en base de datos. |
| `taskCoordinator` | `indexNotifier` | Señal Django en memoria | Emitir `document_consumption_finished`. |
| `indexNotifier` | `searchIndex` (Tantivy) | File I/O local | Actualizar el índice de búsqueda en disco (Fase 1). |

### 2.3. C3 - Anti-Corruption Layer (ACL)

#### Alcance y límites de la ACL

El alcance de este C3 es **el subsistema interno de Anti-Corruption Layer (ACL)**, enfocado en el adaptador `OcrAcl` para la Fase 1.

La ACL actúa como frontera bidireccional entre el modelo de dominio legado de Paperless-ngx (Django, ORM, rutas de disco local) y la arquitectura distribuida moderna (mensajería asíncrona, MinIO y microservicio OCR).

- **Límites:** La ACL se despliega lógicamente dentro del mismo contenedor del worker de Paperless-ngx para minimizar la latencia y complejidad operativa en la Fase 1. Sin embargo, su diseño interno es completamente agnóstico al runtime de Django: aísla los esquemas, gestiona la idempotencia, orquesta la resiliencia y encapsula los protocolos externos.

**Diagrama C3:**

![C4 Level 3 - Anti-Corruption Layer Architecture](../architecture/images/acl_components.png)

La vista LikeC4 [`acl_components`](../architecture/model.c4) es la fuente de verdad del C3.

**Componentes y responsabilidades principales:**

| Componente | Responsabilidad arquitectónica | Límite relevante |
| --- | --- | --- |
| `OcrAclAdapter` | Fachada de aplicación que implementa la interfaz invocada por el worker de Paperless (`IOcrAclAdapter`). Coordina el flujo completo de traducción, transporte y reintentos. | No contiene lógica de negocio de Django ni procesa imágenes OCR. |
| `Contract & Data Mapper` | Mapeador bidireccional de contratos. Traduce la entidad `Document` de Django al contrato externo `DocumentReceived v1` y transforma `OcrCompleted v1` en la estructura legacy esperada. | No interactúa con la red ni con bases de datos externas. |
| `Job State & Idempotency Store` | Almacén de estado (`IJobStore`). Registra `jobId`, correlationId, timestamps y previene la duplicación de eventos de finalización (`DUPLICATE_EVENT`). | Es exclusivo de la ACL; no almacena texto ni documentos completos. |
| `Claim Check Storage Client` | Cliente de almacenamiento compatible con S3 (MinIO). Carga el archivo original en `jobs/{jobId}/input` y recupera el PDF de archivo desde `jobs/{jobId}/output`. | Solo opera sobre los prefijos restringidos al `jobId`; no accede a carpetas locales de Paperless. |
| `Inbound Event Publisher` | Productor de mensajería. Empaqueta el sobre canónico `EventEnvelope<T>` y publica `DocumentReceived v1` en el broker de eventos. | No gestiona la recepción ni confirma tareas Celery. |
| `Completion Event Consumer` | Consumidor de mensajería. Escucha `OcrCompleted v1` desde el broker y notifica al coordinador para reanudar el procesamiento. | No modifica la base de datos de Paperless. |
| `OCR Status & Health Client` | Cliente REST HTTP con soporte para tokens Keycloak. Consulta endpoints `/health/ready` y `/jobs/{jobId}/status` para diagnóstico operativo. | No se utiliza como canal principal de entrega de resultados OCR. |

**Patrones y decisiones arquitectónicas:**

- **Anti-Corruption Layer (Domain-Driven Design):** Protege el dominio legado de Paperless de cambios en los contratos de los microservicios y asegura que el nuevo microservicio OCR nunca dependa de modelos internos de Django ni de rutas de archivos del servidor.
- **Ports and Adapters (Arquitectura Hexagonal):** El núcleo de la ACL (`OcrAclAdapter`) depende exclusivamente de abstracciones e interfaces (`IJobStore`, `IOcrServiceClient`, cliente de almacenamiento). Esto permitió validar el comportamiento completo mediante una PoC en C# .NET 10 (`pocs/lab03/ocr-acl/`) con mocks y componentes en memoria antes de conectar la infraestructura real.
- **Claim Check Pattern:** Para evitar la saturación del broker de eventos con archivos binarios pesados (PDFs de cientos de MB), el evento solo viaja con metadata ligera (`jobId`, `objectKey`, `checksum`, `mimeType`, `sizeBytes`), delegando el intercambio de archivos a MinIO.
- **Idempotencia y Resiliencia Defensiva:** Cada operación está identificada unívocamente por un `jobId`. Si un evento `OcrCompleted` llega duplicado o fuera de orden, `IJobStore` rechaza la reaplicación conservando el estado válido anterior (`IsSuccess: false`, error `DUPLICATE_EVENT`), evitando la corrupción de datos en el monolito.

**Dependencias y comunicaciones:**

| Desde | Hacia | Comunicación | Propósito |
| --- | --- | --- | --- |
| `parserDispatcher` (Worker) | `OcrAclAdapter` | Llamada interna a interfaz en memoria | Solicitar procesamiento de OCR con aislamiento de contrato. |
| `OcrAclAdapter` | `contractMapper` | Llamada a método puro | Mapear modelo legacy a `DocumentReceived v1`. |
| `OcrAclAdapter` | `jobStore` | Acceso a interfaz de almacén | Registrar job inicial y validar unicidad de correlación. |
| `OcrAclAdapter` | `s3Client` (MinIO) | S3 API / HTTPS | Cargar archivo original a `jobs/{jobId}/input`. |
| `OcrAclAdapter` | `eventPublisher` | Llamada de despacho | Despachar sobre `EventEnvelope<DocumentReceived>`. |
| `eventPublisher` | `eventBus` (Broker) | AMQP / Redis Streams | Publicar evento asíncrono `ocr.document-received.v1`. |
| `eventBus` (Broker) | `eventConsumer` | Entrega asíncrona | Recibir evento `ocr.completed.v1`. |
| `eventConsumer` | `jobStore` | Validación de estado | Comprobar idempotencia y actualizar estado a `Completed`. |
| `eventConsumer` | `s3Client` (MinIO) | S3 API / HTTPS | Obtener referencia y metadatos del PDF procesado en `jobs/{jobId}/output`. |
| `eventConsumer` | `contractMapper` | Mapeo inverso | Traducir `OcrCompleted` a resultado estructurado para Paperless. |
| `OcrAclAdapter` | `statusClient` | HTTP REST | Consultar diagnóstico de job en caso de timeout del broker. |
| `statusClient` | `idp` (Keycloak) | OAuth2 / Client Credentials | Obtener token de servicio JWT para autenticar peticiones REST. |

### 2.4. C3 - Microservicio OCR e integración

#### Alcance y límites del Microservicio OCR

El alcance de este C3 es **un único contenedor C4: el microservicio OCR objetivo**. Procesa únicamente PDFs escaneados e imágenes con OCRmyPDF/Tesseract; obtiene la entrada y deja la salida mediante referencias de objetos en MinIO. No es responsable de crear documentos, aplicar permisos, ejecutar plugins de consumo, convertir documentos Office, usar Tika/Gotenberg, ni persistir datos en Django. Esas responsabilidades permanecen en Paperless-ngx.

La ACL aparece fuera del borde de este diagrama porque el zoom está puesto sobre OCR. Eso **no la convierte en un servicio externo al monolito**: en la arquitectura objetivo es un componente interno de Paperless-ngx, en particular un adaptador `OcrAcl` que traduce entre el modelo legado y el contrato OCR. Solo debería representarse como un contenedor independiente si en el futuro se despliega como una aplicación o proceso autónomo; la PoC en C# es una prueba aislada, no evidencia de tal despliegue.

**Diagrama C3:**

![C4 Level 3 - OCR Microservice Components](../architecture/images/ocr_components.png)

La vista LikeC4 [`ocr_components`](../architecture/model.c4) es la fuente de verdad del C3.

`Job State and Idempotency Port` pertenece al microservicio OCR. Registra únicamente `jobId`, correlación, estado, intentos y deduplicación; no almacena texto, documentos ni permisos de Paperless. La implementación real puede usar un datastore propio —por ejemplo, una base o esquema separado con identidad propia—, sin seleccionar todavía una tecnología.

**Componentes y responsabilidades principales:**

| Componente | Responsabilidad arquitectónica | Límite relevante |
| --- | --- | --- |
| Inbound event consumer | Recibe `DocumentReceived`, valida envelope, versión y datos de entrada permitidos. | No interpreta objetos Django ni rutas locales de Paperless. |
| OCR job coordinator | Orquesta el ciclo del job, aplica timeout y política de reintento, y decide si publica éxito o fallo. | No conoce la persistencia ni los permisos del monolito. |
| Job state and idempotency port | Registra `jobId`, correlación, estado, intentos y deduplicación. | Es propio de OCR; no usa ni almacena documentos, texto o permisos de Paperless. La implementación durable sigue TBD. |
| Object storage adapter | Lee `jobs/{jobId}/input` y escribe `jobs/{jobId}/output` mediante `objectKey`, checksum, MIME y tamaño. | No comparte rutas, volúmenes ni credenciales del monolito. |
| OCR engine adapter | Aísla la ejecución de OCRmyPDF/Tesseract y los timeouts de proceso. | El alcance inicial excluye Azure, Tika, Gotenberg y conversión Office. |
| Completion event publisher | Construye y publica `OcrCompleted` con resultado, referencia de salida y trazabilidad. | No actualiza la base de datos Django. |
| Health and job-status API | Expone salud y consulta de diagnóstico para la ACL y plataforma. | Es una interfaz objetivo; no reemplaza el canal asíncrono de resultados. |
| Observability adapter | Emite logs, métricas y trazas con `jobId` y `correlationId`. | Nunca registra texto ni contenido del documento. |

**Patrones y decisiones arquitectónicas:**

- **Ports and adapters:** el coordinador depende de puertos para almacenamiento, motor OCR, estado de job, publicación y telemetría; los adaptadores contienen los detalles de S3, OCRmyPDF/Tesseract y broker.
- **Procesamiento asíncrono y claim check:** el broker transporta eventos pequeños; el archivo se intercambia por `objectKey` en MinIO, no como adjunto, ruta local ni URL firmada.
- **Idempotencia y resiliencia:** el `jobId` identifica el procesamiento; reintentos y timeouts pertenecen al coordinador y la aplicación del resultado en Paperless sigue siendo responsabilidad de la ACL.
- **Seguridad por límites:** el servicio recibe solo el snapshot de opciones necesario y acceso restringido al prefijo del job. Para REST, valida JWT de servicio mediante JWKS; para eventos, usa las credenciales de mínimo privilegio que defina el broker.

**Estado de evidencia:** la PoC de Lab 03 implementa `OcrAclAdapter`, contratos versionados, un `InMemoryJobStore`, reintentos, timeout e idempotencia contra `MockOcrService`. Invoca el mock de forma directa y síncrona; no implementa un broker, MinIO, Keycloak, una API ASP.NET desplegada ni OCRmyPDF/Tesseract real. Por tanto, esos componentes se muestran como **arquitectura objetivo**, no como funcionalidades ya entregadas.

**Dependencias y comunicaciones:**

| Desde | Hacia | Comunicación | Propósito |
| --- | --- | --- | --- |
| `OcrAcl` interno del monolito | Event broker | `DocumentReceived v1` asíncrono | Solicitar un job OCR sin transferir el modelo Django. |
| Event broker | Inbound event consumer | Entrega asíncrona | Aislar el ciclo de vida de OCR del worker legado. |
| Object storage adapter | MinIO | S3 API | Intercambiar entrada y archivo de salida por claves de objeto restringidas al job. |
| OCR job coordinator | OCR engine adapter | Llamada local de proceso | Ejecutar OCR rasterizado con límite de tiempo. |
| Completion event publisher | Event broker | `OcrCompleted v1` asíncrono | Devolver resultado y referencia de salida a la ACL. |
| ACL | Health and job-status API | REST con JWT de servicio | Consultar diagnóstico; no es el canal de resultados OCR. |

La aplicación final del texto, metadatos, señales y permisos ocurre del lado de Paperless-ngx cuando la ACL recibe `OcrCompleted`.

### 2.5. Coherencia entre diagramas

El C3 de OCR es consistente con la migración Strangler Fig: el worker de Paperless delega el paso OCR a `OcrAcl`; la ACL traduce el modelo legado, publica `DocumentReceived` y aplica `OcrCompleted` a la transacción y permisos que siguen dentro del monolito. OCR procesa solo contenido rasterizado y Search continúa fuera de este alcance. La PoC confirma la traducción de contratos, los fallos y la idempotencia de la ACL, pero el broker, MinIO, Keycloak y el motor OCR real siguen siendo trabajo de implementación.

**C1/C2 actualizados en LikeC4:** MinIO representa el almacenamiento objetivo de la Fase 1 y sustituye el volumen compartido. `OcrAcl` y `SearchAcl` se representan como componentes internos del worker y la API; su empaquetado físico sigue por confirmar. La PoC C#/.NET 10 es evidencia de diseño, no del runtime final.

El C3 define la arquitectura objetivo del microservicio OCR: recibe trabajos mediante un contrato desacoplado, procesa únicamente documentos rasterizados, usa MinIO mediante referencias de objetos y devuelve el resultado sin acceder a modelos, permisos ni persistencia interna de Django. La ACL conserva en Paperless-ngx la traducción entre el legado y el contrato del servicio. Para llevar este diseño a ejecución, se deberán concretar el broker de eventos, el almacenamiento durable del estado e idempotencia del trabajo y la integración real con MinIO, IAM y el motor OCR.

## Referencias

- [Modelo LikeC4 del Capstone](../architecture/model.c4)
- [C3 exportado del microservicio OCR](../architecture/images/ocr_components.png)
- [PoC de ACL del Laboratorio 3](../pocs/lab03/ocr-acl/README.md)
- [The Twelve-Factor App](https://12factor.net/)
- [C4 Model: Component Diagram](https://c4model.com/diagrams/component)
