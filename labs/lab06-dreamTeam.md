# Software Development 6 - Laboratory 6

**Equipo:** Dream Team, P1: Cristian Galeano, P2: compañero por confirmar
**Materia:** Software Development 6
**Documento:** Database per Service and Semantic Search PoC
**Estado:** Base de trabajo compartida, decisión tecnológica pendiente de evidencia
**Fecha:** 8 de noviembre de 2026

Este documento permite que dos personas construyan PoCs comparables sin bloquearse. Elasticsearch es obligatorio por el enunciado; PostgreSQL + pgvector es la segunda alternativa seleccionada para contrastar un motor especializado con una base relacional que incluye búsqueda textual y vectores. La adopción definitiva solo se decide al consolidar resultados equivalentes.

## 1. Resultado esperado y límites

El resultado del laboratorio es una evidencia reproducible para escoger el almacenamiento propio del futuro Search Service. No extrae todavía el módulo de búsqueda de Paperless-ngx, no reemplaza Tantivy, no migra datos reales y no modifica la decisión C4 vigente.

Cada PoC debe indexar **80 documentos deterministas**, ejecutar el mismo conjunto de consultas y exponer el mismo contrato HTTP. El índice es una proyección propiedad del Search Service: Paperless-ngx permanece como fuente autoritativa de documentos y permisos.

### Diferencia abierta con la arquitectura actual

Los documentos previos y el stub de la ACL de búsqueda mencionan **OpenSearch** como tecnología objetivo. El enunciado de este laboratorio exige **Elasticsearch**. Esta entrega no reescribe esa decisión: Elasticsearch se evalúa como candidato obligatorio y el resultado comparativo decidirá si se conserva OpenSearch, se adopta Elasticsearch o se plantea otra acción. Así evitamos convertir una hipótesis de laboratorio en una decisión arquitectónica sin medición.

## 2. División de trabajo y reglas de colaboración

| Área | Responsable | Entregable aislado | Puede iniciar ahora | Dependencia de P2/P1 |
| --- | --- | --- | --- | --- |
| PoC Elasticsearch | P1, Cristian | `search-service/pocs/lab06/elasticsearch/` | Sí | Solo consume el fixture y el contrato ya definidos aquí. |
| API first | P1, Cristian | [`lab06-search-api.openapi.yaml`](lab06-search-api.openapi.yaml) | Sí | P2 implementa el mismo contrato, no una variante. |
| PoC PostgreSQL + pgvector | P2, compañero | `search-service/pocs/lab06/postgres-pgvector/` | Sí | Solo consume el fixture y el contrato ya definidos aquí. |
| Modelo de proyección, evento y reconciliación | P2, compañero | Secciones 5 y 6 de este archivo | Sí | P1 revisa el resultado; no cambia la API unilateralmente. |
| Matriz de resultados y recomendación final | Ambos | Sección 7 | No, hasta que existan los dos resultados | Requiere las mismas mediciones de ambos PoCs. |

Reglas de integración:

1. Cada persona solo modifica su directorio de PoC y su columna de evidencia hasta la consolidación.
2. El OpenAPI enlazado es la única definición pública de `/search` y `/suggest`. Si se requiere un cambio, se propone en un commit separado y ambos lo revisan.
3. Fixture, consultas y criterios de aceptación son comunes. No se cambian para favorecer una tecnología.
4. Los resultados de rendimiento se registran con máquina, versión de imagen, tamaño de fixture y comando ejecutado. No se comparan tiempos obtenidos con condiciones distintas.

## 3. Tecnologías bajo evaluación

| Criterio | Elasticsearch | PostgreSQL + pgvector |
| --- | --- | --- |
| Rol en la comparación | Motor especializado obligatorio por el laboratorio. | Alternativa que combina datos relacionales, full-text search y búsqueda vectorial en una sola base del servicio. |
| Full-text | Consultas `match`, frase, proximidad, filtros y resaltado mediante su DSL. | `tsvector`, `tsquery`, índices de texto y funciones de ranking y resaltado de PostgreSQL. |
| Semántica | Campo `dense_vector` y consulta kNN sobre embeddings. | Extensión `pgvector` para similitud de vectores y sus índices aproximados. |
| Filtros y sugerencias | Muy adecuados para índice documental y facetas; deben comprobarse en el PoC. | SQL y tipos relacionales expresan filtros con claridad; la experiencia de sugerencias se mide en el PoC. |
| Operación | Añade un clúster o nodo de búsqueda y su ciclo de vida. | Aprovecha conocimientos de PostgreSQL, pero sigue siendo una base independiente del Search Service, nunca la base Django. |
| Riesgo a validar | Consumo operacional, configuración de mappings y coste de indexar vectores. | Calidad de relevancia, combinación híbrida y desempeño de texto, filtros y vectores a medida que crezca el índice. |

La comparación es deliberadamente útil para el Capstone. Elasticsearch y OpenSearch son cercanos en propósito, por lo que comparar solo esos dos produciría poca evidencia sobre el costo de separar un motor especializado. PostgreSQL + pgvector contrasta el beneficio de una única base operada por Search con las capacidades específicas de un índice documental.

Referencias técnicas: [full-text queries de Elasticsearch](https://www.elastic.co/docs/reference/query-languages/query-dsl/full-text-queries), [dense vectors](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/dense-vector), [kNN](https://www.elastic.co/docs/solutions/search/vector/knn), [full-text search de PostgreSQL](https://www.postgresql.org/docs/current/textsearch.html) y [pgvector](https://github.com/pgvector/pgvector).

## 4. Contrato común de datos y de prueba

### 4.1 Fixture determinista

El fixture tendrá 80 documentos sintéticos, sin información de usuarios reales. Debe incluir documentos en español, distintos títulos, contenido OCR, etiquetas, corresponsales, fechas, tipos MIME, propietarios de prueba y al menos cinco consultas que solo puedan resolverse por similitud semántica. La misma versión del fixture y los mismos embeddings precalculados se usan en ambos PoCs.

| Campo | Uso |
| --- | --- |
| `documentId` | Identificador estable de la proyección. |
| `revision` | Versión monotónica enviada por la fuente. Impide que un evento antiguo sobrescriba uno nuevo. |
| `title`, `content` | Texto para full-text, resaltado y embedding. |
| `tags`, `correspondent`, `mimeType`, `createdAt` | Filtros básicos de la API. |
| `ownerId`, `permittedPrincipalIds` | Datos de prueba para el filtro de autorización. No sustituyen la fuente autoritativa de permisos. |
| `embedding`, `embeddingModel` | Vector precalculado y su modelo o versión, iguales en ambos motores. |
| `checksum`, `textVersion` | Trazabilidad de contenido indexado y apoyo a reconciliación. |

El objetivo del vector precalculado es medir almacenamiento y recuperación de los dos motores, no elegir un modelo de IA. La calidad lingüística del modelo de embeddings queda fuera de la decisión de base de datos y se evaluará después con un conjunto de relevancia propio.

### 4.2 Matriz mínima de consultas

| ID | Consulta común | Resultado verificable |
| --- | --- | --- |
| Q1 | Full-text por términos y frase sobre título y contenido. | Devuelve documentos pertinentes y `total`. |
| Q2 | Filtro por etiqueta, corresponsal, MIME y rango de fecha. | Ningún resultado incumple un filtro solicitado. |
| Q3 | Búsqueda semántica con vector de consulta del fixture. | Devuelve vecinos esperados aunque el texto no repita las mismas palabras. |
| Q4 | Paginación y resaltado. | Respeta `page`, `pageSize` y solo resalta campos coincidentes. |
| Q5 | Sugerencias por prefijo para título, etiqueta y corresponsal. | Respeta `field`, `prefix` y `limit`; no repite valores. |
| Q6 | Reprocesar el mismo evento y recibir una revisión anterior. | No duplica ni retrocede la proyección. |
| Q7 | Borrado lógico y reconciliación de una proyección faltante. | El documento no se busca después del borrado y el backfill corrige la ausencia. |

### 4.3 API first única

La definición inicial está en [`lab06-search-api.openapi.yaml`](lab06-search-api.openapi.yaml). Es independiente de Elasticsearch y PostgreSQL + pgvector; cada implementación traduce este contrato a sus consultas nativas. Incluye `/search`, `/suggest`, filtros, paginación, resaltado y modos `fulltext`, `semantic` e `hybrid`.

La autenticación y autorización productivas no se resuelven en este laboratorio. El contrato declara Bearer authentication como límite de integración, pero un PoC no puede permitir que filtros enviados por el cliente concedan acceso. Antes de exponer el servicio, la ACL y el IAM deben aportar el contexto autorizado o aplicar el filtro autoritativo en Paperless-ngx.

## 5. Modelado e indexación preliminares

Cada tecnología tendrá una base exclusiva del Search Service. No se conecta al PostgreSQL del monolito ni se comparte su esquema Django. El modelo de lectura se desnormaliza porque responde consultas, no transacciones del dominio Paperless.

```text
Paperless-ngx (fuente de verdad)
  -> SearchProjectionUpserted v1 / SearchProjectionDeleted v1
  -> consumidor idempotente del Search Service
  -> índice o tablas propias de Elasticsearch / PostgreSQL + pgvector
  -> GET /search y GET /suggest
```

El evento común propuesto contiene `eventId`, `occurredAt`, `documentId`, `revision`, `operation`, `checksum`, `textVersion` y la proyección permitida. Una implementación aplica un evento solo si nunca procesó su `eventId` y si su `revision` es mayor que la almacenada para `documentId`. Un borrado conserva un marcador de versión para impedir que un upsert atrasado resucite el documento.

El mapping o esquema de cada PoC debe documentar:

- Texto analizado para `title` y `content`.
- Campos exactos para etiquetas, corresponsal, MIME, propietario y principales permitidos.
- Índices para fecha y filtros utilizados por Q2.
- Campo vectorial con dimensión y versión del mismo embedding fixture.
- Metadatos técnicos: revisión, checksum, estado de indexación y marca de borrado.

## 6. Consistencia eventual, CAP y reconciliación

La consistencia eventual aparece porque Paperless-ngx actualiza el documento antes de que el Search Service consuma su evento. Durante ese intervalo la búsqueda puede estar atrasada. Esto no significa que se deban relajar permisos: ante un contexto de autorización incierto, el límite de acceso debe fallar de forma cerrada.

CAP solo impone una elección cuando existe una partición de red. Para la proyección de búsqueda se favorece que las consultas sigan disponibles con datos potencialmente atrasados, pero se mantienen estas salvaguardas:

| Situación | Comportamiento propuesto | Mecanismo |
| --- | --- | --- |
| Evento repetido | Un único estado final por documento y revisión. | Registro de `eventId` y comparación de `revision`. |
| Evento fuera de orden | Se descarta una revisión menor o igual. | Control de versión por `documentId`. |
| Servicio de búsqueda no disponible | Paperless conserva el documento y registra o reintenta la proyección. | Outbox o cola durable, reintento con backoff y métrica de retraso. |
| Evento perdido o índice corrupto | Se reconstruye desde la fuente autoritativa. | Backfill paginado y comparación de checksum, revisión y conteo. |
| Cambio de permisos | No se concede acceso por filtros enviados por el cliente. | ACL o Paperless aplica autorización autoritativa antes o junto a la búsqueda. |

El PoC debe demostrar idempotencia y una reconciliación simulada. Outbox, broker, IAM y ACL productivos son decisiones de integración posteriores, por lo que no se debe afirmar que ya están implementados.

## 7. Tabla de resultados y decisión

Cada responsable completa únicamente la evidencia de su columna. La recomendación se redacta juntos al terminar Q1-Q7.

| Criterio | Peso | Elasticsearch, P1 | PostgreSQL + pgvector, P2 |
| --- | ---: | --- | --- |
| Cumple Q1 full-text y Q2 filtros | 5 | Pendiente | Pendiente |
| Cumple Q3 búsqueda semántica | 5 | Pendiente | Pendiente |
| Cumple Q4 resaltado y paginación | 3 | Pendiente | Pendiente |
| Cumple Q5 sugerencias | 3 | Pendiente | Pendiente |
| Idempotencia y reconciliación Q6-Q7 | 5 | Pendiente | Pendiente |
| Operación local y reproducibilidad | 4 | Pendiente | Pendiente |
| Tiempo medido con el mismo fixture | 3 | Pendiente | Pendiente |
| Ajuste al límite database-per-service | 5 | Pendiente | Pendiente |

**Decisión actual:** pendiente. La evidencia que habilita la decisión es el commit de cada PoC, los comandos ejecutados, resultados de Q1-Q7 y la matriz completa. Ningún tiempo aislado ni preferencia del equipo reemplaza esa comparación.

## 8. Definition of Done

- [x] Dos alternativas seleccionadas y justificación inicial documentada.
- [x] Propiedad de cada PoC y de cada definición compartida asignada sin solapamiento.
- [x] Fixture, casos de prueba, modelo conceptual, consistencia y reconciliación definidos.
- [x] OpenAPI inicial único enlazado.
- [ ] Elasticsearch indexa el fixture y satisface Q1-Q7.
- [ ] PostgreSQL + pgvector indexa el fixture y satisface Q1-Q7.
- [ ] Matriz con evidencia y decisión tecnológica final revisada por ambos.
- [ ] PDF único autocontenido con enlace al commit de los PoCs.
