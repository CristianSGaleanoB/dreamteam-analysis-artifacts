# Software Development 6 - Laboratory 6

**Equipo:** Dream Team, P1: Cristian Galeano, P2: Cato
**Materia:** Software Development 6
**Documento:** Database per Service and Semantic Search PoC
**Fecha:** 8 de noviembre de 2026

## 1. Contexto y alcance

El Search Service es el servicio del Capstone que indexa los documentos de Paperless-ngx y responde búsquedas sobre ellos. Siguiendo el patrón *database per service*, tiene su propia base de datos de búsqueda, separada de la base del monolito, que sigue siendo la fuente de verdad. El servicio solo devuelve candidatos (identificadores, puntaje y fragmentos resaltados): los permisos de cada usuario se aplican fuera de él, en la ACL y en el monolito.

El laboratorio pide evaluar dos tecnologías de búsqueda con una prueba de concepto, definir una API preliminar con el enfoque API first, modelar los índices y su indexación, analizar los compromisos de consistencia (teorema CAP) y justificar una decisión tecnológica. Este documento reúne ese trabajo.

## 2. Resumen

Se construyó una prueba de concepto del Search Service sobre Elasticsearch 8.19.0, con embeddings reales generados por Ollama. El PoC indexa 80 documentos de prueba y responde las consultas `/search` y `/suggest` definidas en la especificación OpenAPI: búsqueda por texto, por frase, semántica e híbrida, con filtros, paginación, orden y resaltado. Las 33 comprobaciones ejecutadas contra los servicios reales pasaron, igual que las 52 pruebas automáticas del proyecto. La tecnología seleccionada es **Elasticsearch** (sección 3.4) y la API se publicó como una única especificación OpenAPI (sección 3.5).

## 3. Desarrollo

### 3.1 Evaluación tecnológica

| Tecnología | Ventajas | Desventajas | CAP y ajuste al Capstone |
| --- | --- | --- | --- |
| Elasticsearch | Resuelve en un solo motor todo lo que pide el laboratorio: búsqueda por texto y por frase, filtros, paginación, resaltado, sugerencias por prefijo y búsqueda vectorial (kNN) para la parte semántica, y permite combinar texto y vectores en una sola consulta. Se consume por HTTP, por lo que integrarlo desde C# es sencillo. | Es un servicio pesado de operar para un servicio pequeño (máquina virtual de Java, memoria y almacenamiento). La búsqueda semántica necesita además un proveedor de embeddings aparte, que en el PoC es Ollama. Los resultados vectoriales no tienen umbral de similitud, siempre devuelven los vecinos más cercanos, y su total queda limitado por el parámetro `k`. Un documento tarda un instante en ser visible tras indexarse, y las sugerencias no pueden filtrarse por permisos porque no incluyen el identificador del documento. | El índice es una copia derivada del monolito y no la fuente de verdad, así que se acepta consistencia eventual y se puede reconstruir reindexando. Ante una partición de red se prefiere seguir respondiendo lecturas (disponibilidad). Es un criterio de diseño: el PoC usó un solo nodo y no se probó el comportamiento ante particiones. Encaja con el Capstone porque el servicio solo devuelve candidatos y la ACL aplica los permisos, siempre que se acepte reindexar desde el monolito. |
| Segunda tecnología | Pendiente | Pendiente | Pendiente |

### 3.2 Prueba de concepto con Elasticsearch

El PoC es el propio Search Service, escrito en C# con tres capas: la API HTTP, los contratos de la aplicación y los adaptadores hacia Elasticsearch y Ollama. El código, los scripts de verificación y la guía técnica están en el repositorio [search-service](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service), en la rama de prueba de concepto [feature/lab06-elasticsearch-poc](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service/-/tree/feature/lab06-elasticsearch-poc), commit [bc8f726](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service/-/commit/bc8f72639cab4fbcb04abc25a73950a2669e8160), en las carpetas `src`, `tests`, `scripts` y `docs`.

El PoC se mantiene en esa rama aparte y no se integra a la rama de desarrollo del servicio (`sprint-1`), porque es un experimento: modifica el arranque del servicio (`Program.cs`), su configuración y el proyecto de pruebas para conectar Elasticsearch y Ollama, y compite con la prueba de la segunda tecnología. Quien quiera reproducirlo solo necesita clonar el repositorio y situarse en esa rama.

Todo se ejecuta en un entorno aislado con Docker Compose y versiones fijas: Elasticsearch 8.19.0 y Ollama 0.40.12, con el modelo de embeddings `all-minilm`, que produce vectores de 384 dimensiones.

Cada figura de esta sección lleva un pie que indica qué requisito del laboratorio demuestra y qué debe observarse en ella. Las respuestas JSON de la API se muestran formateadas para que sean legibles, y la barra superior de cada captura indica la URL consultada y el código HTTP real. Las capturas de terminal reproducen la salida real de cada comando. Para interpretar los resultados conviene saber que los datos de prueba son 80 documentos repartidos en 8 categorías de 10, y que el identificador numérico indica la categoría con `id % 8`: 1 finanzas, 2 legal, 3 propiedad, 4 salud, 5 impuestos, 6 proyectos, 7 seguros y 0 servicios.

#### Entorno aislado

Docker Compose levanta Elasticsearch y Ollama con una sola orden, y el modelo de embeddings se descarga una vez en un volumen. Las imágenes tienen versión explícita, sin usar `latest`, y una prueba automática lo verifica.

![Figura 1](images/lab06/18-terminal-docker-compose-ps-and-config.png)

*Figura 1. Contenedores de Elasticsearch y Ollama en ejecución. Evidencia: entorno aislado y reproducible. Debe observarse que ambos servicios figuran como saludables (`healthy`) y que `docker compose config` termina con código 0.*

![Figura 2](images/lab06/19-terminal-versions-elasticsearch-ollama-model.png)

*Figura 2. Versiones de los componentes. Evidencia: versiones fijas. Debe observarse Elasticsearch 8.19.0, Ollama 0.40.12 y el modelo `all-minilm` instalado.*

![Figura 3](images/lab06/13-elasticsearch-cluster-health.png)

*Figura 3. Estado del clúster de Elasticsearch. Evidencia: el motor de búsqueda está operativo. Debe observarse un único nodo en estado `yellow`, que es lo normal con un solo nodo y una réplica configurada.*

![Figura 4](images/lab06/15-ollama-embedding-model.png)

*Figura 4. Modelo de embeddings disponible en Ollama. Evidencia: los embeddings se generan con un modelo real. Debe observarse `all-minilm:latest`, en formato gguf y de la familia bert.*

#### Indexación de los 80 documentos

La carga inicial se ejecuta con `--seed-elasticsearch`. Recrea el índice, pide a Ollama el embedding de cada documento (a partir de su título y su contenido) y los indexa todos en una sola operación bulk. Cada documento guarda sus datos de negocio, los campos de sugerencia y su vector de 384 valores.

![Figura 5](images/lab06/24-terminal-seed-80-documents-indexed.png)

*Figura 5. Ejecución real de la carga y verificación del conteo. Evidencia: indexar entre 50 y 100 registros. Debe observarse la secuencia DELETE, PUT, llamada a Ollama y bulk, todas con respuesta 200, el conteo `count: 80`, 10 documentos por cada tipo y un documento de ejemplo cuyo vector tiene 384 valores.*

El mapping define cómo se almacena y se consulta cada campo. Se usa `dynamic: false` para rechazar campos no previstos, y los campos de sugerencia son independientes de los de texto para no mezclar el análisis por prefijo con el análisis de relevancia.

| Campo | Tipo | Uso |
| --- | --- | --- |
| `documentId` | `keyword` | Identidad del documento; también es el `_id` en Elasticsearch. |
| `title`, `content` | `text` (analizador estándar) | Relevancia por texto y por frase; el título pesa tres veces más que el contenido; resaltado. |
| `tags` | `keyword` (arreglo) | Filtro exacto; varios tags se combinan con OR. |
| `correspondent`, `documentType` | `keyword` | Filtros exactos. |
| `createdAt` | `date` | Filtro por rango y orden por fecha. |
| `titleSuggest`, `tagSuggest`, `correspondentSuggest` | `completion` (analizador simple) | Sugerencias por prefijo, sin distinguir mayúsculas. |
| `embedding` | `dense_vector`, 384 dimensiones, coseno | Búsqueda semántica con kNN. Elasticsearch 8.19 lo indexa por defecto como `int8_hnsw` (HNSW cuantizado, `m` 16, `ef_construction` 100). |

![Figura 6](images/lab06/14-elasticsearch-index-mapping.png)

*Figura 6. Mapping real del índice. Evidencia: modelado de índices y mappings. Debe observarse `dynamic: false`, los campos `keyword`, `text` y `date`, los tres campos `completion` y el campo `embedding` de tipo `dense_vector` con 384 dimensiones y similitud coseno.*

El mapping del PoC no incluye aún los campos `modifiedAt` y `archiveSerialNumber` del contrato de eventos. La versión del documento (`documentVersion`) no necesita un campo propio, porque viaja como versión de la operación de indexación.

#### Búsqueda por texto y resaltado

El modo `fulltext` busca las palabras de la consulta en el título y el contenido, y el modo `phrase` exige que aparezcan juntas y en el mismo orden. Con `highlight=true` la respuesta incluye los fragmentos donde hubo coincidencia, con los términos marcados entre etiquetas `<em>`. La búsqueda por frase se comprobó con `expense report`, que devuelve 10 documentos, y con `report expense`, que devuelve 0 (comprobaciones `phrase-matches-in-order` y `phrase-rejects-reversed-order` de la Figura 23).

![Figura 7](images/lab06/03-search-fulltext-highlights.png)

*Figura 7. Búsqueda por texto con resaltado. Evidencia: full-text y resaltado. Debe observarse la consulta `expense report` con `highlight=true` y, en `highlights.title`, los términos encontrados entre etiquetas `<em>`.*

![Figura 8](images/lab06/25-search-highlights-title-and-content.png)

*Figura 8. Resaltado en título y en contenido. Evidencia: resaltado. Debe observarse que `highlights.title` y `highlights.content` traen el término `reimbursement` marcado con `<em>`.*

#### Filtros

Los resultados se pueden acotar por uno o varios tags, por correspondent, por tipo de documento y por rango de fechas. Los filtros de campos distintos se combinan con AND, y varios tags se combinan con OR: un documento coincide si tiene cualquiera de ellos.

![Figura 9](images/lab06/04-search-filters-tag-correspondent-type.png)

*Figura 9. Filtros combinados por tag, correspondent y tipo de documento. Evidencia: filtros básicos. Debe observarse en la URL los tres filtros (`tag=insurance`, `correspondent=Stark Insurance` y `documentType=policy`) y `totalHits: 10`, los documentos de la categoría seguros.*

![Figura 10](images/lab06/26-search-filter-created-date-range.png)

*Figura 10. Filtro por rango de fechas. Evidencia: filtros básicos. Debe observarse `createdAfter` y `createdBefore` en la URL, `totalHits: 10` y los documentos 41, 40 y 39 en orden de fecha descendente.*

#### Paginación y orden

Las respuestas se pagan con `page` y `pageSize` (hasta 100 por página), y se pueden ordenar por relevancia o por fecha de creación descendente. Cada resultado trae su posición global (`rank`). El producto de `page` por `pageSize` no puede superar 10 000, el límite de ventana de resultados de Elasticsearch, y en ese caso la API responde 400.

![Figura 11](images/lab06/05-search-pagination-page2.png)

*Figura 11. Segunda página de resultados. Evidencia: paginación. Debe observarse `page=2` y `pageSize=5`, los documentos 75 a 71, `rank` de 6 a 10 y el orden por fecha descendente.*

#### Sugerencias

El endpoint `/suggest` devuelve valores que comienzan con un prefijo, para el título, los tags o los correspondents. No distingue mayúsculas y devuelve una lista vacía cuando no hay coincidencias.

![Figura 12](images/lab06/09-suggest-title.png)

*Figura 12. Sugerencias por título. Evidencia: `/suggest`. Debe observarse el prefijo `exp` y cinco títulos que comienzan con él.*

![Figura 13](images/lab06/10-suggest-tag.png)

*Figura 13. Sugerencias por tag. Evidencia: `/suggest`. Debe observarse el prefijo `fin` y la sugerencia `finance`.*

![Figura 14](images/lab06/11-suggest-correspondent.png)

*Figura 14. Sugerencias por correspondent. Evidencia: `/suggest`. Debe observarse el prefijo `acm` y la sugerencia `Acme Corp`.*

#### Búsqueda semántica e híbrida

La búsqueda semántica compara el significado de la consulta con el de los documentos. El texto de la consulta se convierte en un vector con el mismo modelo que se usó al indexar, y Elasticsearch devuelve los documentos cuyos vectores están más cerca (kNN, con similitud coseno). El modo híbrido combina esa señal con la coincidencia de texto en una sola consulta. Los filtros se aplican dentro del kNN, para que acoten los candidatos antes de elegir los más cercanos.

Para mostrarlo se usa una consulta que no comparte palabras con los documentos de reembolsos médicos (`medical reimbursement`): `reimburse my doctor visit`.

![Figura 15](images/lab06/06-search-fulltext-misses-paraphrase.png)

*Figura 15. Búsqueda por texto sin coincidencias. Evidencia: punto de comparación para la búsqueda semántica. Debe observarse `totalHits: 0`, porque las palabras de la consulta no aparecen en ningún documento.*

![Figura 16](images/lab06/07-search-semantic-finds-paraphrase.png)

*Figura 16. Búsqueda semántica de la misma consulta. Evidencia: búsqueda semántica con embeddings reales. Debe observarse que devuelve los documentos 20, 28 y 60, todos de la categoría salud (`id % 8 = 4`), aunque no comparten palabras con la consulta.*

![Figura 17](images/lab06/08-search-hybrid-highlights.png)

*Figura 17. Búsqueda híbrida de la misma consulta. Evidencia: combinación de texto y vectores. Debe observarse que devuelve también los documentos de salud. Como no hay coincidencia de texto, los resaltados salen vacíos.*

#### Errores y degradación

Todos los errores de la API usan el mismo cuerpo, `{code, message}`, definido en el contrato. Si Ollama no está disponible, las búsquedas semántica e híbrida responden 503, mientras que las de texto y las sugerencias siguen funcionando. Si Elasticsearch no está disponible, `/search` y `/suggest` responden 503, y el servicio sigue respondiendo su estado de salud.

![Figura 18](images/lab06/12-error-400-problem-body.png)

*Figura 18. Respuesta de error por una petición inválida. Evidencia: API conforme al contrato. Debe observarse HTTP 400 con el cuerpo `{code, message}` para un valor de `mode` no soportado.*

![Figura 19](images/lab06/16-degraded-semantic-ollama-down-503.png)

*Figura 19. Búsqueda semántica con Ollama detenido. Evidencia: comportamiento ante la caída del proveedor de embeddings. Debe observarse HTTP 503 con el código `embedding_provider_unavailable`.*

![Figura 20](images/lab06/17-degraded-elasticsearch-down-503.png)

*Figura 20. Búsqueda con Elasticsearch detenido. Evidencia: comportamiento ante la caída del motor de búsqueda. Debe observarse HTTP 503 con el código `search_engine_unavailable`.*

#### Pruebas automáticas y comprobaciones

Además de las capturas anteriores, el proyecto se verifica con tres controles: el formato del código, las pruebas automáticas y un script que ejecuta 33 comprobaciones contra Elasticsearch y Ollama reales, con aserciones sobre cada resultado.

![Figura 21](images/lab06/20-terminal-dotnet-format.png)

*Figura 21. Verificación de formato. Evidencia: calidad del código. Debe observarse `exit code: 0`, es decir, sin diferencias de formato.*

![Figura 22](images/lab06/21-terminal-dotnet-test.png)

*Figura 22. Pruebas automáticas. Evidencia: pruebas del servicio. Debe observarse 18 pruebas de contrato y 34 pruebas de la API ejecutadas sin fallos.*

![Figura 23](images/lab06/22-terminal-evidence-33-checks.png)

*Figura 23. Comprobaciones contra los servicios reales. Evidencia: funcionamiento de punta a punta (texto, frase, filtros, paginación, resaltado, sugerencias, semántica y errores). Debe observarse la lista de 33 comprobaciones con resultado PASS y `failures: 0`. Es un resumen del informe que genera `scripts/lab06-elasticsearch-evidence.sh`.*

#### Pipeline de indexación e idempotencia

Los eventos `search.projection-upsert` y `search.projection-delete` ya están definidos como contratos v1, con `idempotencyKey` y `documentVersion`, y las pruebas de contrato los validan. El flujo propuesto para mantener el índice al día, y su situación en el PoC, es el siguiente:

| Paso | Qué ocurre | Situación en el PoC |
| --- | --- | --- |
| 1 | El monolito publica un evento de upsert o de delete cuando cambia un documento o su OCR. | Los contratos están definidos y validados; la publicación de eventos no forma parte del PoC. |
| 2 | El Search Service valida el evento contra su esquema. | Diseño propuesto. |
| 3 | Arma el texto (título y contenido) y obtiene su embedding de Ollama. | Implementado en la carga inicial. |
| 4 | Indexa con el id del documento y su `documentVersion` como versión externa. | Comprobado en Elasticsearch (Figura 24). La carga inicial en C# indexa por id sin enviar versión. |
| 5 | Si Elasticsearch responde 409 (evento repetido u obsoleto), el evento se da por procesado. | Diseño propuesto. |
| 6 | El delete se aplica con la versión del documento. | Comprobado en Elasticsearch (Figura 24). |
| 7 | Ante fallos transitorios (Ollama o Elasticsearch caídos) se reintenta con espera creciente, y los eventos que siguen fallando van a una cola de errores para reprocesarlos. | Diseño propuesto. La API ya distingue ambos fallos con respuestas 503. |

Para comprobar que este mecanismo funciona se usa el script `scripts/lab06-elasticsearch-idempotency.sh`, que opera sobre índices desechables y no toca el índice del laboratorio:

| Caso | Resultado observado |
| --- | --- |
| Primer upsert del documento 42, versión 7 | `created`, versión 7. |
| El mismo evento reentregado (versión 7) | 409 `version_conflict_engine_exception`, sin cambios. |
| Un evento obsoleto que llega tarde (versión 6) | 409, rechazado. |
| Un evento más nuevo (versión 8) | `updated`, versión 8. |
| Un delete con versión 9 | `deleted`, versión 9. |
| Un upsert obsoleto (versión 8) después del delete | 409, el documento no resucita. |
| La carga de los mismos 80 ids dos veces | Primera vez, 201 en todos; segunda vez, 409 en todos; quedan 80 documentos, sin duplicados. |

![Figura 24](images/lab06/23-terminal-idempotency-versioning.png)

*Figura 24. Idempotencia y versionado externo en Elasticsearch. Evidencia: pipeline de indexación idempotente. Debe observarse que el evento repetido (paso 2), el obsoleto (paso 3) y el obsoleto posterior al delete (paso 6) responden 409, y que cargar dos veces los mismos 80 ids deja 80 documentos.*

Hay un límite conocido: Elasticsearch conserva la versión de un documento borrado solo durante `index.gc_deletes` (60 segundos por defecto). Pasado ese tiempo, un upsert obsoleto podría volver a crearlo, y la reconciliación periódica descrita a continuación cubre ese caso. Este límite no se probó en el PoC.

#### Consistencia eventual y reconciliación

La fuente de verdad es el monolito Paperless, y el índice de Elasticsearch es una proyección derivada que puede reconstruirse. Esto produce dos ventanas de inconsistencia. La primera está entre el cambio en el monolito y el momento en que el evento se procesa. La segunda está entre la indexación y el refresh del índice, que es casi en tiempo real (`refresh_interval` de 1 segundo por defecto). Esa segunda ventana se observó en el PoC: justo después del bulk, el conteo de documentos dio 0, y poco después dio 80. Por eso la carga inicial ahora usa `refresh=wait_for`.

En las lecturas, esto significa que el servicio puede devolver candidatos obsoletos o ya borrados. Por contrato, el monolito y la ACL descartan los identificadores inexistentes o sin permiso antes de responder al usuario.

Para reconciliar el índice con el monolito se propone un proceso periódico que compare los pares `documentId` y `documentVersion` de ambos lados, reemita el upsert de los documentos que faltan o están desactualizados y el delete de los que quedaron huérfanos. Cuando cambie el mapping o el modelo de embeddings, se reindexaría todo en un índice nuevo y se cambiaría el alias sin interrupción. Los eventos fallidos se reprocesarían desde la cola de errores. Es un diseño conceptual y no forma parte del PoC.

La decisión de CAP propuesta es que, para las lecturas de búsqueda, se prioriza la disponibilidad con consistencia eventual respecto del monolito, que conserva la consistencia fuerte de las escrituras y de los permisos. El PoC usa un solo nodo, por lo que no se evaluó el comportamiento ante particiones de red.

#### Hallazgos y limitaciones

Al ejecutar el PoC contra los servicios reales aparecieron seis defectos que las pruebas con datos simulados no detectaban, y se corrigieron:

- Ordenar por fecha (`ordering=createdDescending`) respondía 500, porque Elasticsearch devuelve el puntaje nulo cuando se ordena por un campo.
- La búsqueda semántica con filtros devolvía 0 resultados, porque los filtros se aplicaban después de elegir los vecinos más cercanos y no antes.
- Pedir una página muy profunda respondía 500, porque el número de candidatos del kNN era menor que `k`.
- La carga inicial no esperaba al refresh del índice, así que los documentos no eran visibles de inmediato.
- Los errores 400 no seguían el cuerpo `{code, message}` del contrato.
- Una caída de Elasticsearch producía un 500 sin estructura, en lugar de un 503 con el cuerpo del contrato. Lo detectó la revisión automática de código.

Las limitaciones del PoC son estas. El total de resultados (`totalHits`) de las búsquedas semántica e híbrida está acotado por `k`: con `pageSize=5` informa 10. La búsqueda semántica siempre devuelve los vecinos más cercanos, aunque ninguno sea relevante, y no genera resaltados. Las sugerencias no pueden filtrarse por permisos, porque no devuelven identificadores de documento, algo que habrá que resolver con la ACL. El consumidor de eventos no está implementado, y la idempotencia se demostró sobre el mecanismo de Elasticsearch y no sobre el código del servicio. Por último, es una configuración local: un solo nodo y sin seguridad habilitada.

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

| Criterio | Elasticsearch | Segunda tecnología | Conclusión |
| --- | --- | --- | --- |
| Full-text y filtros | Búsqueda por texto y por frase, resaltado, filtros por tag, correspondent, tipo de documento y fechas, paginación y orden por fecha. Las 33 comprobaciones contra el servicio real pasaron. | Pendiente | Elasticsearch cumple lo que pide el laboratorio. |
| Búsqueda semántica | Campo `dense_vector` de 384 dimensiones con kNN, en modos semántico e híbrido, con embeddings reales de Ollama (`all-minilm`). Con la consulta `reimburse my doctor visit`, la búsqueda por texto devuelve 0 resultados y la semántica devuelve documentos de la categoría correcta. Necesita un proveedor de embeddings aparte, el total de resultados queda acotado por `k` y no hay umbral de similitud. | Pendiente | Elasticsearch cumple, con el costo de operar el proveedor de embeddings. |
| Modelado e indexación | Mapping explícito (`dynamic: false`) con campos `keyword`, `text`, `completion` y `dense_vector`, e identificador de documento como `_id`. El versionado externo con `documentVersion` se comprobó: los eventos repetidos u obsoletos responden 409 y un delete con versión no se deshace. | Pendiente | Elasticsearch cumple. El consumidor de eventos no forma parte del PoC. |
| Operación y complejidad | Tiene un costo operativo considerable: máquina virtual de Java (con el heap fijado en 512 MB), un segundo servicio para los embeddings (la imagen de Ollama pesa unos 3,4 GB en Docker Hub), un clúster de un solo nodo en estado `yellow` y la seguridad deshabilitada. Con versiones fijas y Docker Compose el entorno es reproducible. | Pendiente | Es un costo aceptable para un PoC. En producción requeriría seguridad, réplicas y dimensionamiento. |
| Consistencia y reconciliación | Consistencia eventual: el índice es casi en tiempo real (refresh de 1 segundo), y por eso la carga inicial usa `refresh=wait_for`. La idempotencia se logra con versionado externo, y la reconciliación propuesta compara versiones y reindexa con cambio de alias. No se probó en un clúster. | Pendiente | Elasticsearch cumple en un nodo. El comportamiento ante particiones de red queda sin evaluar. |
| Ajuste al Capstone | El Search Service devuelve candidatos y la ACL aplica los permisos. La API HTTP ya está definida en OpenAPI y se consume desde C#. El índice se puede reconstruir desde el monolito. Queda un riesgo: las sugerencias no pueden filtrarse por permisos, porque no devuelven identificadores de documento. | Pendiente | Elasticsearch encaja, con el riesgo de las sugerencias por resolver. |

**Decisión tecnológica: Elasticsearch.**

Se elige Elasticsearch por cuatro razones. Primero, cubre en un solo motor todo lo que pide el laboratorio: búsqueda por texto, filtros, paginación, resaltado, sugerencias y búsqueda semántica e híbrida, y esto se demostró con 33 comprobaciones contra servicios reales. Segundo, la búsqueda semántica con embeddings reales encontró documentos que la búsqueda por texto no encontró, y el modo híbrido conserva además las coincidencias exactas. Tercero, su modelo de indexación permite un pipeline idempotente y reconciliable, porque el versionado externo con `documentVersion` encaja con los contratos v1 de eventos. Cuarto, respeta la división de responsabilidades del proyecto: el Search Service devuelve candidatos y los permisos se aplican fuera de él.

Los costos que se aceptan con esta decisión son la complejidad operativa considerable, la necesidad de un proveedor de embeddings aparte, las sugerencias sin filtrado por permisos y el total de resultados acotado en las búsquedas semántica e híbrida.

### 3.5 API preliminar, API first

La API del servicio de búsquedas se definió primero como una especificación OpenAPI, [lab06-search-api.openapi.yaml](lab06-search-api.openapi.yaml), y el PoC la implementa. La especificación es neutral respecto de la tecnología: define consultas, filtros, paginación, resaltado y respuestas, pero no la sintaxis interna del motor ni la autorización, que permanece en el monolito y su ACL.

`GET /search` recibe la consulta `q` y estos parámetros opcionales: el modo (`fulltext`, `phrase`, `semantic` o `hybrid`), `page` y `pageSize`, el orden (`relevance` o `createdDescending`), los filtros `tag` (repetible), `correspondent`, `documentType`, `createdAfter` y `createdBefore`, y `highlight`. Responde con los candidatos (`documentId`, `score`, `rank` y `highlights`), el total de resultados y los datos de la página. `GET /suggest` recibe un prefijo `q`, el campo (`title`, `tag` o `correspondent`) y un `limit`, y responde con la lista de sugerencias. Los errores usan el cuerpo `{code, message}`: 400 para peticiones inválidas, 501 si el modo requiere un proveedor de embeddings no configurado y 503 si una dependencia no está disponible.

![Figura 25](images/lab06/01-openapi-swagger-overview.png)

*Figura 25. Especificación OpenAPI en Swagger UI. Evidencia: API first con OpenAPI actualizado. Debe observarse la "Search Service API" versión 0.1.0-lab06, formato OpenAPI 3.1, con los endpoints `GET /search` y `GET /suggest`.*

![Figura 26](images/lab06/02-openapi-search-endpoint.png)

*Figura 26. Detalle de `GET /search` en la especificación. Evidencia: filtros, paginación, resaltado y búsquedas semánticas definidos en el contrato. Debe observarse los parámetros `q`, `mode`, `page`, `pageSize`, `ordering`, `tag`, `correspondent`, `documentType`, `createdAfter`, `createdBefore` y `highlight`, y las respuestas 200, 400, 501 y 503.*

Al construir el PoC, el contrato se amplió de forma compatible: se agregó el filtro `documentType`, el parámetro `tag` pasó a admitir varios valores (un solo valor sigue siendo válido), se documentó el límite `page * pageSize <= 10000` y se agregó la respuesta 503.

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
