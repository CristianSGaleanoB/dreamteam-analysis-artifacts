# Software Development 6 - Laboratory 6

**Equipo:** Dream Team, P1: Cristian Galeano, P2: Cato
**Materia:** Software Development 6
**Documento:** Database per Service and Semantic Search PoC
**Estado:** Organización inicial
**Fecha:** 8 de noviembre de 2026

Este documento organiza el trabajo del laboratorio. No contiene una decisión tecnológica final, un contrato API definitivo ni implementación: esos resultados se agregan únicamente cuando cada responsable complete su parte.

## 1. División de responsabilidades

| Actividad del laboratorio | Responsable principal | Apoyo o revisión | Resultado esperado |
| --- | --- | --- | --- |
| PoC con Elasticsearch | Cristian | Cato revisa evidencia | PoC independiente con indexación y consultas requeridas. |
| Investigación y selección de la segunda tecnología | Cato | Cristian revisa la recomendación | Tecnología alternativa justificada para el segundo PoC. |
| PoC con la segunda tecnología | Cato | Cristian revisa evidencia | PoC independiente con el mismo alcance funcional. |
| API preliminar: `/search` y `/suggest` | Cristian | Cato revisa | Una sola definición API first para ambos PoCs. |
| Modelado, indexación, consistencia eventual y CAP | Cato | Cristian revisa | Propuesta preliminar única y trazable. |
| Tabla comparativa y recomendación tecnológica | Ambos | Ambos | Decisión basada en la evidencia de los dos PoCs. |
| PDF y entrega final | Ambos | Ambos | Documento autocontenido con enlaces a los PoCs. |

## 2. Forma de trabajo

- Cristian puede iniciar Elasticsearch y la API preliminar sin esperar a Cato.
- Cato puede investigar la segunda tecnología y preparar su PoC sin esperar a Cristian.
- Cada PoC se desarrolla en su propio directorio dentro de `search-service`; no se modifica el PoC del otro.
- Las secciones compartidas se editan solo por su responsable y se revisan antes de consolidarlas.
- La selección final se realiza cuando ambos PoCs tengan evidencia comparable.

## 3. Secciones de la entrega

### 3.1 Evaluación tecnológica

**Responsables:** Cristian, Elasticsearch; Cato, segunda tecnología.

| Tecnología | Responsable | Ventajas | Desventajas | CAP y ajuste al Capstone | Estado |
| --- | --- | --- | --- | --- | --- |
| Elasticsearch | Cristian | Un solo motor cubre full-text, frase, filtros, highlights, suggest (completion) y búsqueda vectorial kNN con `dense_vector`; búsqueda híbrida con una sola consulta `bool`; paginación y orden nativos; API HTTP sencilla de consumir desde C#. | Operación pesada para un servicio pequeño (JVM, memoria, volumen de datos); `totalHits` en semantic e hybrid queda acotado por `k`; sin umbral de similitud, siempre devuelve vecinos; la búsqueda es casi en tiempo real (el documento es visible tras el refresh); `/suggest` no puede filtrarse por permisos porque no lleva ids; requiere un proveedor de embeddings aparte (Ollama en el PoC). | Es un índice derivado del monolito, no la fuente de verdad: con consistencia eventual y reindexación se tolera, y ante particiones favorece disponibilidad de lectura. El PoC no probó clústeres ni particiones (un solo nodo, índice en estado `yellow`). Encaja con el Capstone si la ACL filtra candidatos y se acepta reindexar desde el monolito. | Evidenciado en PoC local (borrador a revisar) |
| Segunda tecnología | Cato | Pendiente | Pendiente | Pendiente | Pendiente |

### 3.2 PoC Elasticsearch

**Responsable:** Cristian

- [x] Preparar entorno aislado.
- [x] Indexar entre 50 y 100 registros.
- [x] Probar full-text y filtros básicos.
- [x] Probar búsqueda semántica si aplica.
- [x] Registrar comandos, resultados y limitaciones.

**Evidencia y resultados:**

- Código y documentación: repositorio [`search-service`](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service), rama `feature/lab06-elasticsearch-poc`, commit [`bc8f726`](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service/-/commit/bc8f72639cab4fbcb04abc25a73950a2669e8160). Guía de ejecución, mapeo, consultas enviadas a Elasticsearch y limitaciones en `docs/lab06-elasticsearch-poc.md`.
- Entorno: Docker Compose con Elasticsearch 8.19.0 y Ollama 0.40.12 (versiones fijas), modelo de embeddings `all-minilm` (384 dimensiones, digest `1b226e2802db`).
- Datos: 80 documentos deterministas en 8 categorías, indexados con su embedding real mediante `--seed-elasticsearch`.
- Resultado: el script `scripts/lab06-elasticsearch-evidence.sh` ejecutó 33 comprobaciones contra los servicios reales, 33 correctas. Informe y respuestas crudas en `docs/lab06-evidence/`; capturas en la subsección Evidencia visual.

| Capacidad | Comprobación observada |
| --- | --- |
| Full-text y highlights | `expense report` devuelve los 10 documentos de la categoría financiera con `<em>` en título y contenido. |
| Frase | `expense report` como frase devuelve 10; `report expense` como frase devuelve 0; como full-text devuelve 10. |
| Filtros | Por tag, correspondent y document type, combinados con AND (finance + Globex devuelve 0), varios tags con OR y rango de fechas (ids 41 a 32). |
| Paginación | Páginas de 10 con orden por fecha: ids 80 a 71, 70 a 61, `rank` 1 a 20 y página 9 vacía con `totalHits` 80. |
| Suggest | `exp` (title), `fin` (tag), `acm` (correspondent), insensible a mayúsculas, sin coincidencias devuelve `[]`. |
| Semántica | `reimburse my doctor visit` devuelve 0 por full-text y los 5 primeros son documentos médicos con semantic y con hybrid. Igual para electricidad (servicios) y contratos (legal). |
| Degradación | Con Ollama detenido, semantic y hybrid responden 503 `embedding_provider_unavailable`; full-text y suggest siguen en 200. Con Elasticsearch detenido, `/search` y `/suggest` responden 503 `search_engine_unavailable`, `/health` sigue en 200 y al reiniciar los 80 documentos siguen disponibles. |

**Defectos encontrados al ejecutar contra los servicios reales y corregidos:** `ordering=createdDescending` respondía 500 (`_score` nulo); semantic con filtro devolvía 0 resultados porque el filtro se aplicaba después del top k del kNN; `page*pageSize` mayor que `num_candidates` respondía 500; el seed no esperaba al refresh del índice; los errores 400 no seguían el cuerpo `{code, message}` del contrato; y, detectado por la revisión de Gentle AI, una caída de Elasticsearch producía un 500 sin estructura en lugar de un 503 con el cuerpo del contrato.

**Cambios al contrato OpenAPI (aditivos):** parámetro `documentType`, `tag` repetible (un solo valor sigue siendo válido), límite `page * pageSize <= 10000`, respuesta `503`. Cato debe conocerlos antes de alinear su PoC.

**Limitaciones:** `totalHits` en semantic e hybrid queda acotado por `k` (con `pageSize=5` informa 10); semantic siempre devuelve los vecinos más cercanos, sin umbral de similitud y sin highlights porque no hay coincidencia léxica; `/suggest` no puede filtrarse por permisos porque no devuelve ids de documento; sin seguridad en Elasticsearch ni clúster, es un PoC local.

#### Evidencia visual

Capturas tomadas contra los servicios reales (Elasticsearch 8.19.0, Ollama 0.40.12 y la API en `localhost:8080`). En las respuestas JSON, la barra superior muestra la URL y el estado HTTP reales; el cuerpo se formatea solo para que sea legible. Las capturas de terminal muestran la salida real de cada comando en una ventana de texto. Los ids de documento se asocian a su categoría con `id % 8`: 1 finanzas, 2 legal, 3 propiedad, 4 salud, 5 impuestos, 6 proyectos, 7 seguros, 0 servicios.

**Qué requisito del laboratorio demuestra cada captura**

| Requisito | Capturas |
| --- | --- |
| Entorno aislado y versiones fijas | 18, 19, 13, 15 |
| Indexar entre 50 y 100 registros (80) | 24, 14 |
| Full-text | 03, 25 |
| Filtros básicos (tag, correspondent, documentType, fechas) | 04, 26 |
| Paginación | 05 |
| Resaltado | 03, 25 |
| Búsqueda semántica y híbrida | 06, 07, 08 |
| `/suggest` | 09, 10, 11 |
| API first, OpenAPI actualizado | 01, 02 |
| Manejo de errores y degradación | 12, 16, 17 |
| Pruebas y verificaciones | 20, 21, 22 |
| Pipeline idempotente | 23 |

La tabla comparativa con la segunda tecnología, la decisión tecnológica y el PDF son entregables de texto y no tienen captura propia.

**Contrato OpenAPI** (Swagger UI v5.33.0 sirviendo `lab06-search-api.openapi.yaml`)

![Contrato OpenAPI: endpoints /search y /suggest](images/lab06/01-openapi-swagger-overview.png)

![Contrato OpenAPI: parámetros de /search (mode, page, pageSize, ordering, tag, correspondent, documentType, createdAfter, createdBefore, highlight) y respuestas 200, 400, 501 y 503](images/lab06/02-openapi-search-endpoint.png)

**Entorno aislado y versiones fijas**

![docker compose ps: Elasticsearch y Ollama sanos, y compose config válido](images/lab06/18-terminal-docker-compose-ps-and-config.png)

![Versiones: Elasticsearch 8.19.0, Ollama 0.40.12 y modelo all-minilm](images/lab06/19-terminal-versions-elasticsearch-ollama-model.png)

![Estado del clúster de Elasticsearch (un nodo, yellow porque la réplica no tiene otro nodo donde asignarse)](images/lab06/13-elasticsearch-cluster-health.png)

![Ollama con el modelo de embeddings all-minilm](images/lab06/15-ollama-embedding-model.png)

**Mapping real del índice**

![Mapping: text, keyword, date, completion y dense_vector de 384 dimensiones con similitud coseno](images/lab06/14-elasticsearch-index-mapping.png)

**Indexación de 80 registros con embeddings reales**

![Carga con --seed-elasticsearch: recrea el índice, pide los embeddings a Ollama y hace un bulk; el índice queda con 80 documentos, 10 por tipo, y cada uno con un embedding de 384 valores](images/lab06/24-terminal-seed-80-documents-indexed.png)

**Full-text, resaltado, filtros, paginación y suggest**

![Full-text con highlights en el título](images/lab06/03-search-fulltext-highlights.png)

![Highlights en el título y en el contenido (`highlights.title` y `highlights.content`)](images/lab06/25-search-highlights-title-and-content.png)

![Filtros combinados por tag, correspondent y documentType](images/lab06/04-search-filters-tag-correspondent-type.png)

![Filtro por rango de fechas (createdAfter y createdBefore) con orden por fecha descendente: 10 resultados, ids 41, 40 y 39](images/lab06/26-search-filter-created-date-range.png)

![Paginación: página 2 con tamaño 5 y orden por fecha descendente (ids 75 a 71, rank 6 a 10)](images/lab06/05-search-pagination-page2.png)

![Suggest por título](images/lab06/09-suggest-title.png)

![Suggest por tag](images/lab06/10-suggest-tag.png)

![Suggest por correspondent](images/lab06/11-suggest-correspondent.png)

**Búsqueda semántica con embeddings reales: la misma consulta en tres modos**

La consulta `reimburse my doctor visit` no comparte palabras con los documentos de reembolso médico (`medical reimbursement`).

![Full-text: 0 resultados, no hay coincidencia léxica](images/lab06/06-search-fulltext-misses-paraphrase.png)

![Semantic: los documentos 20, 28 y 60 son de la categoría salud (id % 8 = 4)](images/lab06/07-search-semantic-finds-paraphrase.png)

![Hybrid: combina coincidencia léxica y vectorial](images/lab06/08-search-hybrid-highlights.png)

**Errores y degradación**

![Error 400 con el cuerpo code y message del contrato](images/lab06/12-error-400-problem-body.png)

![Ollama detenido: semantic responde 503 embedding_provider_unavailable](images/lab06/16-degraded-semantic-ollama-down-503.png)

![Elasticsearch detenido: /search responde 503 search_engine_unavailable](images/lab06/17-degraded-elasticsearch-down-503.png)

**Verificaciones automáticas y comprobaciones contra contenedores**

![dotnet format sin diferencias](images/lab06/20-terminal-dotnet-format.png)

![dotnet test: 18 pruebas de contrato y 34 pruebas de la API en verde](images/lab06/21-terminal-dotnet-test.png)

![33 comprobaciones contra Elasticsearch y Ollama reales, todas correctas](images/lab06/22-terminal-evidence-33-checks.png)

#### Modelado de índices e indexación (Elasticsearch)

**Mapping** (`dynamic: false`, un shard, una réplica):

| Campo | Tipo | Uso |
| --- | --- | --- |
| `documentId` | `keyword` | Identidad del documento; también es el `_id` en Elasticsearch. |
| `title`, `content` | `text` (analizador estándar) | Relevancia full-text y frase; `title` pesa 3 veces más que `content`; highlights. |
| `tags` | `keyword` (arreglo) | Filtro exacto; varios tags se combinan con OR. |
| `correspondent`, `documentType` | `keyword` | Filtros exactos. |
| `createdAt` | `date` | Filtro por rango y orden por fecha. |
| `titleSuggest`, `tagSuggest`, `correspondentSuggest` | `completion` (analizador simple) | `/suggest` por prefijo, insensible a mayúsculas. |
| `embedding` | `dense_vector`, 384 dimensiones, coseno | Búsqueda semántica con kNN; Elasticsearch 8.19 lo indexa por defecto como `int8_hnsw` (HNSW cuantizado, `m` 16, `ef_construction` 100). |

Decisiones: `keyword` para lo que se filtra de forma exacta y `text` para lo que se rankea; `dynamic: false` para rechazar campos no previstos; los campos de sugerencia son separados para no mezclar el análisis de texto con el de prefijo. El mapping del PoC no incluye todavía `modifiedAt` ni `archiveSerialNumber` del contrato de evento; `documentVersion` no necesita campo porque viaja como versión de la operación.

**Pipeline de indexación.** Los eventos `search.projection-upsert` y `search.projection-delete` ya están definidos como contratos v1 (con `idempotencyKey` y `documentVersion`) y validados por las pruebas de contrato. El flujo propuesto y el estado de cada paso:

| Paso | Qué hace | Estado |
| --- | --- | --- |
| 1 | El monolito publica upsert o delete tras un cambio de documento u OCR. | Contrato definido y validado; productor no implementado. |
| 2 | El consumidor valida el evento contra el esquema v1. | Conceptual. |
| 3 | Construye el texto `title` + `content` y obtiene su embedding con Ollama (`all-minilm`). | Implementado para la carga inicial (`--seed-elasticsearch`). |
| 4 | Indexa con `_id = documentId` y versionado externo (`version = documentVersion`, `version_type = external`). | Mecanismo probado contra Elasticsearch real (abajo). El PoC en C# indexa por `_id` en la carga inicial, sin enviar versión. |
| 5 | Si Elasticsearch responde 409 (duplicado u obsoleto), el evento se da por procesado. | Conceptual. |
| 6 | Un delete se aplica con su `documentVersion`. | Mecanismo probado contra Elasticsearch real. |
| 7 | Ante fallos transitorios (Ollama o Elasticsearch caídos) se reintenta con espera creciente y los eventos que fallan van a una cola de errores para reprocesarlos. | Conceptual; la API ya distingue ambos fallos con 503. |

**Idempotencia demostrada** con `scripts/lab06-elasticsearch-idempotency.sh` (índices desechables, no toca el índice del laboratorio):

| Caso | Resultado observado |
| --- | --- |
| Primer upsert del documento 42, versión 7 | `created`, versión 7 |
| Mismo evento reentregado (versión 7) | 409 `version_conflict_engine_exception`, sin cambios |
| Evento obsoleto que llega tarde (versión 6) | 409, rechazado |
| Evento más nuevo (versión 8) | `updated`, versión 8 |
| Delete con versión 9 | `deleted`, versión 9 |
| Upsert obsoleto (versión 8) después del delete | 409, el documento no resucita |
| Bulk de los mismos 80 ids dos veces | Primera ejecución: 201 en todos; segunda: 409 en todos; 80 documentos, sin duplicados |

![Idempotencia y versionado externo sobre Elasticsearch real](images/lab06/23-terminal-idempotency-versioning.png)

Límite conocido: Elasticsearch conserva la versión de un documento borrado durante `index.gc_deletes` (60 s por defecto). Pasado ese tiempo, un upsert obsoleto podría reintroducirlo; la reconciliación periódica (abajo) cubre ese caso. No se probó en el PoC.

#### Consistencia eventual y reconciliación (aporte de Elasticsearch)

- **Fuente de verdad:** el monolito Paperless. El índice de Elasticsearch es una proyección derivada que puede reconstruirse.
- **Ventanas de inconsistencia observadas o esperadas:** (1) entre el cambio en el monolito y el evento procesado; (2) entre la indexación y el refresh del índice, que es casi en tiempo real (`refresh_interval` de 1 s por defecto): antes de corregir el seed, `_count` dio 0 justo después del bulk y 80 poco después; el seed ahora usa `refresh=wait_for`.
- **Efecto en las lecturas:** el servicio puede devolver candidatos obsoletos o ya borrados. Por contrato, el monolito y la ACL filtran los ids inexistentes o sin permiso antes de responder.
- **Reconciliación (diseño conceptual, no implementado en el PoC):** (1) un proceso periódico compara los pares `documentId` y `documentVersion` del monolito con los del índice, reemite el upsert de los que faltan o están desactualizados y el delete de los huérfanos; (2) para cambios de mapping o del modelo de embeddings, reindexación completa en un índice nuevo y cambio de alias sin interrupción; (3) reproceso de la cola de errores.
- **Decisión de CAP (propuesta):** para las lecturas de búsqueda se prioriza disponibilidad con consistencia eventual respecto del monolito, que conserva la consistencia fuerte de escritura y permisos. En el PoC hay un solo nodo, por lo que no se evaluó el comportamiento ante particiones de red.

### 3.3 PoC segunda tecnología

**Responsable:** Cato

- [ ] Seleccionar y justificar la tecnología alternativa.
- [ ] Preparar entorno aislado.
- [ ] Indexar entre 50 y 100 registros.
- [ ] Probar full-text y filtros básicos.
- [ ] Probar búsqueda semántica si aplica.
- [ ] Registrar comandos, resultados y limitaciones.

**Evidencia y resultados:** Pendiente.

### 3.4 Tabla comparativa y decisión

**Responsables:** Cristian y Cato

| Criterio | Elasticsearch | Segunda tecnología | Conclusión |
| --- | --- | --- | --- |
| Full-text y filtros | Full-text, frase, resaltado, filtros por tag, correspondent, documentType y fechas, paginación y orden por fecha. 33 comprobaciones contra el servicio real, todas correctas. | Pendiente (Cato) | Elasticsearch cumple lo que pide el laboratorio. |
| Búsqueda semántica | `dense_vector` de 384 dimensiones con kNN; modos semantic e hybrid con embeddings reales (Ollama, `all-minilm`). Para `reimburse my doctor visit`, full-text devuelve 0 y semantic devuelve documentos de la categoría correcta. Requiere un proveedor de embeddings aparte; `totalHits` queda acotado por `k` y no hay umbral de similitud. | Pendiente (Cato) | Elasticsearch cumple, con el costo de operar el proveedor de embeddings. |
| Modelado e indexación | Mapping explícito (`dynamic: false`) con `keyword`, `text`, `completion` y `dense_vector`; `_id = documentId`; versionado externo con `documentVersion` probado: los duplicados y los eventos obsoletos responden 409 y un delete con versión no se deshace. | Pendiente (Cato) | Elasticsearch cumple; el consumidor de eventos aún no está implementado. |
| Operación y complejidad | Tiene un costo operativo considerable: JVM (heap fijado en 512 MB), un segundo servicio para los embeddings (imagen de Ollama de unos 3,4 GB en Docker Hub), clúster de un nodo en estado `yellow` y seguridad deshabilitada. Con versiones fijas y Docker Compose el entorno es reproducible. | Pendiente (Cato) | Costo aceptado para el PoC; en producción requiere seguridad, réplicas y dimensionamiento. |
| Consistencia y reconciliación | Consistencia eventual: el índice es casi en tiempo real (refresh de 1 s; `_count` dio 0 justo después del bulk, por eso el seed usa `refresh=wait_for`). Idempotencia por versionado externo; reconciliación conceptual con comparación de versiones y reindexación con cambio de alias. No se probó en un clúster. | Pendiente (Cato) | Elasticsearch cumple en un nodo; el comportamiento ante particiones queda sin evaluar. |
| Ajuste al Capstone | El Search Service devuelve candidatos y la ACL aplica los permisos; la API HTTP ya está definida en OpenAPI y se consume desde C#. El índice se puede reconstruir desde el monolito. Riesgo abierto: `/suggest` no puede filtrarse por permisos porque no devuelve ids de documento. | Pendiente (Cato) | Elasticsearch encaja, con el riesgo de `/suggest` por resolver. |

**Decisión tecnológica:** Elasticsearch.

Justificación:

1. En un solo motor cubre todo lo que pide el laboratorio: full-text, filtros, paginación, resaltado, `/suggest` y búsqueda semántica e híbrida, demostrado con 33 comprobaciones contra servicios reales.
2. La búsqueda semántica con embeddings reales encontró documentos que la búsqueda léxica no encontró, y el modo híbrido conserva las coincidencias exactas.
3. Su modelo de indexación permite un pipeline idempotente y reconciliable: el versionado externo con `documentVersion` ya encaja con los contratos v1 de eventos.
4. Respeta el límite de responsabilidades del proyecto: el Search Service devuelve candidatos y los permisos se aplican fuera de él.

Costos aceptados: complejidad operativa considerable, un proveedor de embeddings aparte, `/suggest` sin filtrado por permisos y `totalHits` acotado en semantic e hybrid.

**Pendiente de Cato:** la columna "Segunda tecnología" de la tabla.

### 3.5 API preliminar, API first

**Responsable:** Cristian

- [x] Definir `/search`.
- [x] Definir `/suggest`.
- [x] Agregar paginación y filtros básicos.
- [x] Publicar una única especificación OpenAPI cuando esté lista.

**Enlace a la especificación:** [`lab06-search-api.openapi.yaml`](lab06-search-api.openapi.yaml).

La especificación es neutral a Elasticsearch y a la segunda tecnología. Define consultas, filtros, paginación, resaltado y respuesta; no define la sintaxis interna del motor ni reemplaza la autorización que permanece en el límite del monolito y su ACL.

### 3.6 Modelado, indexación y consistencia

**Responsable:** Cato

- [ ] Proponer mappings o esquema preliminar.
- [ ] Describir pipeline de indexación.
- [ ] Describir consistencia eventual.
- [ ] Documentar trade-offs CAP.
- [ ] Proponer reconciliación conceptual.

**Propuesta y evidencias:** Pendiente.

### 3.7 Consolidación y entrega

**Responsables:** Cristian y Cato

- [ ] Verificar que ambos PoCs usen evidencia comparable.
- [ ] Completar la tabla comparativa.
- [ ] Acordar la recomendación tecnológica.
- [ ] Preparar el PDF único autocontenido.
- [ ] Enlazar el repositorio y commit de los PoCs.
