# Software Development 6 - Laboratory 6

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Database per Service and Semantic Search PoC  
**Fecha:** 8 de noviembre, 2026

## 1. Contexto y alcance

El Search Service es el servicio del Capstone que indexa los documentos de Paperless-ngx y responde búsquedas sobre ellos. Siguiendo el patrón *database per service*, tiene su propia base de datos de búsqueda, separada de la base del monolito, que sigue siendo la fuente de verdad. El servicio solo devuelve candidatos (identificadores, puntaje y fragmentos resaltados): los permisos de cada usuario se aplican fuera de él, en la ACL y en el monolito.

El laboratorio pide evaluar dos tecnologías de búsqueda con una prueba de concepto, definir una API preliminar con el enfoque API first, modelar los índices y su indexación, analizar los compromisos de consistencia (teorema CAP) y justificar una decisión tecnológica. Este documento reúne ese trabajo.

## 2. Resumen

Se construyó una prueba de concepto del Search Service sobre Elasticsearch 8.19.0, con embeddings reales generados por Ollama. El PoC indexa 80 documentos de prueba y responde las consultas `/search` y `/suggest` definidas en la especificación OpenAPI: búsqueda por texto, por frase, semántica e híbrida, con filtros, paginación, orden y resaltado. Las 33 comprobaciones ejecutadas contra los servicios reales pasaron, igual que las 52 pruebas automáticas del proyecto. En paralelo se construyó el segundo PoC sobre **OpenSearch 2.19.7** con el mismo corpus de 80 documentos, los mismos embeddings de Ollama y la misma API publicada: las 33 comprobaciones contra servicios reales pasaron, igual que las 52 pruebas automáticas. La comparación entre ambos motores y la decisión revisada están en la sección 3.4. La tecnología seleccionada es **Elasticsearch** (sección 3.4) y la API se publicó como una única especificación OpenAPI (sección 3.5).

## 3. Desarrollo

### 3.1 Evaluación tecnológica

| Tecnología | Ventajas | Desventajas | CAP y ajuste al Capstone |
| --- | --- | --- | --- |
| Elasticsearch | Resuelve en un solo motor todo lo que pide el laboratorio: búsqueda por texto y por frase, filtros, paginación, resaltado, sugerencias por prefijo y búsqueda vectorial (kNN) para la parte semántica, y permite combinar texto y vectores en una sola consulta. Se consume por HTTP, por lo que integrarlo desde C# es sencillo. | Es un servicio pesado de operar para un servicio pequeño (máquina virtual de Java, memoria y almacenamiento). La búsqueda semántica necesita además un proveedor de embeddings aparte, que en el PoC es Ollama. Los resultados vectoriales no tienen umbral de similitud, siempre devuelven los vecinos más cercanos, y su total queda limitado por el parámetro `k`. Un documento tarda un instante en ser visible tras indexarse, y las sugerencias no pueden filtrarse por permisos porque no incluyen el identificador del documento. | El índice es una copia derivada del monolito y no la fuente de verdad, así que se acepta consistencia eventual y se puede reconstruir reindexando. Ante una partición de red se prefiere seguir respondiendo lecturas (disponibilidad). Es un criterio de diseño: el PoC usó un solo nodo y no se probó el comportamiento ante particiones. Encaja con el Capstone porque el servicio solo devuelve candidatos y la ACL aplica los permisos, siempre que se acepte reindexar desde el monolito. |
| OpenSearch | Resuelve lo mismo que Elasticsearch en un solo motor: texto, frase, filtros, paginación, resaltado, sugerencias por prefijo y vectores (kNN con HNSW sobre Faiss), combinables en una sola consulta. Se consume por HTTP igual de sencillo desde C#. Licencia Apache 2.0 bajo la Linux Foundation, sin copyleft. Coincide con la decisión vigente del ADR-011. | Igual de pesado de operar (JVM, memoria, almacenamiento) y también necesita Ollama aparte para embeddings. Sin umbral de similitud: devuelve los k vecinos más cercanos aunque nada sea relevante, y el total queda limitado por `k`. Visibilidad no inmediata tras indexar y sugerencias sin identificador para filtrar por permisos, igual que Elasticsearch. | El índice es copia derivada del monolito: se acepta consistencia eventual y reconstrucción por reindexado. Ante partición se prefiere disponibilidad de lecturas. Criterio de diseño sin probar ante particiones (un solo nodo en el PoC). Encaja con el Capstone igual que Elasticsearch: candidatos + permisos en la ACL. |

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

La segunda tecnología es **OpenSearch 2.19.7**, la misma decisión vigente del ADR-011, evaluada con
evidencia propia en vez de darla por sentada. El PoC replica el de Elasticsearch con el mismo corpus de
80 documentos, los mismos embeddings de Ollama (`all-minilm`, 384 dimensiones) y la misma API publicada,
para que la comparación de la sección 3.4 mida motores y no implementaciones distintas. Código y evidencia
cruda en la rama `feature/lab06-opensearch-poc` del repositorio `search-service`.

#### Entorno aislado (OpenSearch)

Compose dedicado con versiones pineadas (`docker-compose.opensearch.yml`): OpenSearch 2.19.7 en un solo
nodo con 512 MB de heap y Ollama 0.40.12, ambos con healthcheck. El servicio `ollama-model` descarga
`all-minilm` una vez (~46 MB). Seguridad desactivada (`DISABLE_SECURITY_PLUGIN=true`) por tratarse de un
entorno local de laboratorio. El clúster levanta en amarillo (un solo nodo, réplicas sin asignar), que es
el estado esperado:

```text
cluster_name: docker-cluster, status: yellow, number_of_nodes: 1
distribución: opensearch, versión: 2.19.7
```

#### Indexación de los 80 documentos (OpenSearch)

El comando `--seed-opensearch` recrea el índice `paperless-search-lab06` y lo puebla con el mismo corpus
determinista (8 categorías × 10 documentos). Mapping con `dynamic:false`, `index.knn:true`, campos
`keyword`/`text`/`date`/`completion` idénticos y el vector como `knn_vector` de 384 dimensiones con
método HNSW (`cosinesimil`, motor Faiss), que es la sintaxis propia de OpenSearch:

```text
$ curl localhost:9200/paperless-search-lab06/_count
{"count":80,"_shards":{"total":1,"successful":1,"skipped":0,"failed":0}}
```

#### Búsqueda por texto y resaltado (OpenSearch)

`GET /search?q=expense+report&highlight=true` devuelve los 10 documentos de finanzas con resaltado en el
título (`<em>expense</em> <em>report</em> 001`). La consulta `multi_match` (`best_fields`, título ×3) y la
búsqueda por frase se comportan igual que en Elasticsearch, incluidos los 10 resultados para
"quarterly budget review" en orden.

#### Filtros (OpenSearch)

`tag` (varios con OR), `correspondent`, `documentType` y rango `createdAfter/createdBefore`, combinados
con AND. Verificado que filtros que no coinciden devuelven 0 resultados y que la combinación completa
devuelve el documento esperado.

#### Paginación y orden (OpenSearch)

`from = (page - 1) * pageSize`, `size = pageSize`, `track_total_hits: true`; página 2 devuelve los
siguientes 10 con rangos 11-20 y más allá del final devuelve lista vacía con el total intacto. Con
`ordering=createdDescending` se pide `track_scores: true` para que OpenSearch siga devolviendo `_score`
al ordenar por campo, igual que Elasticsearch.

#### Sugerencias (OpenSearch)

`completion` con `skip_duplicates` sobre `titleSuggest`, `tagSuggest` y `correspondentSuggest`. `fin` en
tags sugiere `finance`, insensible a mayúsculas, y un prefijo sin coincidencias devuelve lista vacía.

#### Búsqueda semántica e híbrida (OpenSearch)

Los embeddings se generan igual: un `POST /api/embed` con los 80 textos `título\ncontenido` y se guardan
en el campo `knn_vector`. La consulta semántica usa la sintaxis kNN de OpenSearch (`knn.embedding` con
`vector` y `k = max(page * pageSize, 10)`); la híbrida combina ese kNN con `multi_match` en `should` con
`minimum_should_match: 1`. OpenSearch no tiene parámetro `num_candidates` en esta forma de consulta.
La paráfrasis "reimburse my doctor visit" da 0 en texto y 10 documentos de salud en semántico e híbrido,
igual que en Elasticsearch.

#### Errores y degradación (OpenSearch)

Mismos códigos: 400 para modo inválido, página fuera de ventana y campo de sugerencia inválido; 503
`embedding_provider_unavailable` con Ollama detenido (el texto sigue en 200) y 503
`search_engine_unavailable` si OpenSearch cae. Verificado deteniendo el contenedor de Ollama:

```text
$ curl ".../search?q=test&mode=semantic"
{"code":"embedding_provider_unavailable","message":"The embedding provider at http://localhost:11434/ is unavailable..."}
HTTP 503
```

#### Pruebas automáticas y comprobaciones (OpenSearch)

33 comprobaciones del script `scripts/lab06-opensearch-evidence.sh` contra servicios reales: 33 PASS,
0 fallos. 52 pruebas automáticas (18 de contrato + 34 de API): 0 fallos. Salidas JSON en
`docs/lab06-evidence/` de la rama.

#### Pipeline de indexación e idempotencia (OpenSearch)

Mismo diseño: `_id` = `documentId`, bulk con `refresh=wait_for`, versionado externo con
`documentVersion`. El script `scripts/lab06-opensearch-idempotency.sh` demuestra sobre el motor real que
los duplicados y eventos viejos responden 409 (`version_conflict_engine_exception`), el borrado
versionado se aplica y un upsert viejo posterior no resucita el documento, y que reindexar los 80 dos
veces deja 80 documentos con la segunda pasada entera en 409.

#### Consistencia eventual y reconciliación (OpenSearch)

Igual que Elasticsearch: el índice es copia derivada, visibilidad tras refresco, sin transacciones con
el monolito. Reconciliación por reindexado completo desde la fuente de verdad y versionado externo para
ordenar eventos concurrentes.

#### Hallazgos y limitaciones (OpenSearch)

1. Paridad funcional total en lo que pide el laboratorio: no hubo consulta que Elasticsearch resuelva y OpenSearch no.
2. Diferencias de sintaxis menores: `knn_vector` + `dimension` + `index.knn` en el mapping, `cosinesimil` en vez de `cosine`, bloque `knn` en la consulta, sin `num_candidates`.
3. El total en semántico/híbrido queda limitado por `k` y no hay umbral de similitud, igual que Elasticsearch.
4. Licencia: OpenSearch es Apache 2.0 bajo la Linux Foundation; Elasticsearch 8.19 se distribuye a elegir entre SSPL, Elastic License y AGPLv3. Para un proyecto académico que puede publicarse, Apache 2.0 impone menos condiciones futuras.
5. Coherencia con el Capstone: OpenSearch ya era la decisión vigente del ADR-011; este PoC la confirma con evidencia en vez de contradecirla.

> Nota sobre la segunda tecnología: con paridad funcional demostrada, OpenSearch queda documentado como alternativa evaluada (ventaja en licencia Apache 2.0); el equipo mantiene **Elasticsearch** como decisión. Ver análisis comparado en 3.4.

### 3.4 Tabla comparativa y decisión

| Criterio | Elasticsearch | Segunda tecnología | Conclusión |
| --- | --- | --- | --- |
| Full-text y filtros | Búsqueda por texto y por frase, resaltado, filtros por tag, correspondent, tipo de documento y fechas, paginación y orden por fecha. Las 33 comprobaciones contra el servicio real pasaron. | Idéntico resultado con la misma API: texto, frase, resaltado, filtros, paginación y orden. Las 33 comprobaciones contra OpenSearch real pasaron. | Empate. Ninguna consulta del laboratorio distingue a un motor del otro. |
| Búsqueda semántica | Campo `dense_vector` de 384 dimensiones con kNN, en modos semántico e híbrido, con embeddings reales de Ollama (`all-minilm`). Con la consulta `reimburse my doctor visit`, la búsqueda por texto devuelve 0 resultados y la semántica devuelve documentos de la categoría correcta. Necesita un proveedor de embeddings aparte, el total de resultados queda acotado por `k` y no hay umbral de similitud. | Campo `knn_vector` de 384 dimensiones (HNSW, `cosinesimil`, Faiss) en modos semántico e híbrido, con los mismos embeddings de Ollama. La misma paráfrasis da 0 en texto y 10 documentos de salud en semántico. Mismas limitaciones: proveedor aparte, total acotado por `k`, sin umbral. | Empate funcional. Solo cambia la sintaxis (bloque `knn`, sin `num_candidates`). |
| Modelado e indexación | Mapping explícito (`dynamic: false`) con campos `keyword`, `text`, `completion` y `dense_vector`, e identificador de documento como `_id`. El versionado externo con `documentVersion` se comprobó: los eventos repetidos u obsoletos responden 409 y un delete con versión no se deshace. | Mapping explícito (`dynamic: false`, `index.knn: true`) con los mismos campos más `knn_vector`, e `_id` = `documentId`. Mismo guion de idempotencia en verde: 409 ante duplicados y eventos viejos, borrado versionado que no se deshace. | Empate. Mismo modelo de documentos y mismos mecanismos. |
| Operación y complejidad | Tiene un costo operativo considerable: máquina virtual de Java (con el heap fijado en 512 MB), un segundo servicio para los embeddings (la imagen de Ollama pesa unos 3,4 GB en Docker Hub), un clúster de un solo nodo en estado `yellow` y la seguridad deshabilitada. Con versiones fijas y Docker Compose el entorno es reproducible. | Mismo costo: JVM con 512 MB, Ollama aparte, un nodo en `yellow`, seguridad desactivada, entorno reproducible con versiones fijas. Diferencia: licencia Apache 2.0 bajo la Linux Foundation, frente al tri-licenciamiento SSPL/Elastic/AGPLv3 de Elasticsearch 8.19. | OpenSearch gana por licencia; costo operativo equivalente. |
| Consistencia y reconciliación | Consistencia eventual: el índice es casi en tiempo real (refresh de 1 segundo), y por eso la carga inicial usa `refresh=wait_for`. La idempotencia se logra con versionado externo, y la reconciliación propuesta compara versiones y reindexa con cambio de alias. No se probó en un clúster. | El mismo modelo: copia derivada, consistencia eventual, `refresh=wait_for` en la carga, versionado externo y reindexado con cambio de alias como reconciliación. Tampoco se probó ante particiones. | Empate. Misma arquitectura de consistencia. |
| Ajuste al Capstone | El Search Service devuelve candidatos y la ACL aplica los permisos. La API HTTP ya está definida en OpenAPI y se consume desde C#. El índice se puede reconstruir desde el monolito. Queda un riesgo: las sugerencias no pueden filtrarse por permisos, porque no devuelven identificadores de documento. | La misma API y la misma división (candidatos + permisos en la ACL), incluido el mismo riesgo de sugerencias sin identificar. Además confirma la decisión vigente del ADR-011 en vez de introducir otro motor. | OpenSearch gana por coherencia con la arquitectura decidida. |

**Decisión tecnológica: Elasticsearch.**

Se elige Elasticsearch por cuatro razones. Primero, cubre en un solo motor todo lo que pide el laboratorio: búsqueda por texto, filtros, paginación, resaltado, sugerencias y búsqueda semántica e híbrida, y esto se demostró con 33 comprobaciones contra servicios reales. Segundo, la búsqueda semántica con embeddings reales encontró documentos que la búsqueda por texto no encontró, y el modo híbrido conserva además las coincidencias exactas. Tercero, su modelo de indexación permite un pipeline idempotente y reconciliable, porque el versionado externo con `documentVersion` encaja con los contratos v1 de eventos. Cuarto, respeta la división de responsabilidades del proyecto: el Search Service devuelve candidatos y los permisos se aplican fuera de él.

Los costos que se aceptan con esta decisión son la complejidad operativa considerable, la necesidad de un proveedor de embeddings aparte, las sugerencias sin filtrado por permisos y el total de resultados acotado en las búsquedas semántica e híbrida.

**Revisión con ambos PoCs (acordada):** la tabla muestra empate funcional, operativo y de consistencia. OpenSearch tiene ventaja en licencia (Apache 2.0 frente a SSPL/Elastic/AGPLv3), pero el equipo mantiene **Elasticsearch**, cuya evidencia es más amplia (26 figuras, análisis más extenso) y cuya decisión ya estaba tomada y documentada; la ventaja de licencia no compensa el costo de revertirla en esta etapa. OpenSearch queda como alternativa evaluada y documentada. Nota: esto contradice el ADR-011 vigente (OpenSearch); el equipo deberá revisarlo en el sprint actual.

### 3.5 API preliminar, API first

La API del servicio de búsquedas se definió primero como una especificación OpenAPI, [lab06-search-api.openapi.yaml](lab06-search-api.openapi.yaml), y el PoC la implementa. La especificación es neutral respecto de la tecnología: define consultas, filtros, paginación, resaltado y respuestas, pero no la sintaxis interna del motor ni la autorización, que permanece en el monolito y su ACL.

`GET /search` recibe la consulta `q` y estos parámetros opcionales: el modo (`fulltext`, `phrase`, `semantic` o `hybrid`), `page` y `pageSize`, el orden (`relevance` o `createdDescending`), los filtros `tag` (repetible), `correspondent`, `documentType`, `createdAfter` y `createdBefore`, y `highlight`. Responde con los candidatos (`documentId`, `score`, `rank` y `highlights`), el total de resultados y los datos de la página. `GET /suggest` recibe un prefijo `q`, el campo (`title`, `tag` o `correspondent`) y un `limit`, y responde con la lista de sugerencias. Los errores usan el cuerpo `{code, message}`: 400 para peticiones inválidas, 501 si el modo requiere un proveedor de embeddings no configurado y 503 si una dependencia no está disponible.

![Figura 25](images/lab06/01-openapi-swagger-overview.png)

*Figura 25. Especificación OpenAPI en Swagger UI. Evidencia: API first con OpenAPI actualizado. Debe observarse la "Search Service API" versión 0.1.0-lab06, formato OpenAPI 3.1, con los endpoints `GET /search` y `GET /suggest`.*

![Figura 26](images/lab06/02-openapi-search-endpoint.png)

*Figura 26. Detalle de `GET /search` en la especificación. Evidencia: filtros, paginación, resaltado y búsquedas semánticas definidos en el contrato. Debe observarse los parámetros `q`, `mode`, `page`, `pageSize`, `ordering`, `tag`, `correspondent`, `documentType`, `createdAfter`, `createdBefore` y `highlight`, y las respuestas 200, 400, 501 y 503.*

Al construir el PoC, el contrato se amplió de forma compatible: se agregó el filtro `documentType`, el parámetro `tag` pasó a admitir varios valores (un solo valor sigue siendo válido), se documentó el límite `page * pageSize <= 10000` y se agregó la respuesta 503.

### 3.6 Modelado, indexación y consistencia

**Mappings.** Ambos PoCs comparten el mismo modelo de documento: `documentId`, `tags`, `correspondent` y `documentType` como `keyword` (filtros exactos), `title` y `content` como `text` (búsqueda), `createdAt` como `date` (rango y orden), tres campos `completion` (sugerencias) y un vector de 384 dimensiones para semántica, con `_id` = `documentId` y `dynamic: false` para que ningún campo imprevisto entre al índice. La única diferencia es el vector: Elasticsearch usa `dense_vector` con `similarity: cosine`; OpenSearch usa `knn_vector` con método HNSW (`cosinesimil`, Faiss) y el ajuste `index.knn: true`. Los embeddings los genera Ollama (`all-minilm`) fuera del motor en ambos casos.

**Pipeline de indexación.** (1) El monolito emite eventos `search-projection-upsert/delete` v1 con `documentVersion`. (2) El consumidor traduce el evento a documento (texto + vector del proveedor de embeddings). (3) Escritura con versionado externo: `PUT /<index>/_doc/<documentId>?version=<documentVersion>&version_type=external`; la carga inicial usa bulk con `refresh=wait_for` para que los documentos queden visibles de inmediato. (4) Los duplicados y eventos viejos responden 409 y se descartan; un borrado versionado no lo deshace un upsert viejo posterior. Este pipeline se verificó contra ambos motores reales con el mismo guion.

**Consistencia eventual.** El índice es una copia derivada: las escrituras se confirman en el monolito y llegan al índice con retardo (en el PoC, un bulk tras el evento; en producción, la latencia del consumidor). Las lecturas pueden devolver datos ligeramente viejos y un reintento puede entregar el mismo evento dos veces, por eso la idempotencia por versión es obligatoria y no opcional.

**Trade-offs CAP.** Ante una partición entre el consumidor y el motor se prefiere disponibilidad de lecturas (AP): el índice sigue respondiendo con lo último que tiene y se pone al día al recuperarse, en vez de rechazar búsquedas. No se exige consistencia fuerte porque ningún flujo de lectura la necesita: ver un documento indexado segundos tarde no rompe ningún caso de uso del laboratorio. No se probó el comportamiento ante particiones reales (ambos PoCs usan un solo nodo).

**Reconciliación conceptual.** Tres niveles: (1) por evento, con versionado externo; (2) periódica, comparando `documentVersion` por documento entre la fuente de verdad y el índice y reindexando los rezagados; (3) total, reconstruyendo el índice desde el monolito con cambio de alias para no interrumpir lecturas. Los niveles 2 y 3 son diseño a futuro: el PoC demuestra el nivel 1 en ambos motores.

## Recursos

Código de los PoCs (repositorio `search-service`, ramas fuera de `sprint-1`):

- Elasticsearch: rama `feature/lab06-elasticsearch-poc`, commit `bc8f726`.
- OpenSearch: rama `feature/lab06-opensearch-poc`, commit `cfb9132`.

Contrato de la API: `labs/lab06-search-api.openapi.yaml` en este repositorio.
