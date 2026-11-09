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

- Código y documentación: repositorio `search-service`, rama `feature/lab06-elasticsearch-poc` (commit final pendiente de push y merge). Guía de ejecución, mapeo, consultas enviadas a Elasticsearch y limitaciones en `docs/lab06-elasticsearch-poc.md`.
- Entorno: Docker Compose con Elasticsearch 8.19.0 y Ollama 0.40.12 (versiones fijas), modelo de embeddings `all-minilm` (384 dimensiones, digest `1b226e2802db`).
- Datos: 80 documentos deterministas en 8 categorías, indexados con su embedding real mediante `--seed-elasticsearch`.
- Resultado: el script `scripts/lab06-elasticsearch-evidence.sh` ejecutó 33 comprobaciones contra los servicios reales, 33 correctas. Informe y respuestas crudas en `docs/lab06-evidence/`.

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

**Limitaciones:** `totalHits` en semantic e hybrid queda acotado por `k` (con `pageSize=5` informa 10); semantic siempre devuelve los vecinos más cercanos, sin umbral de similitud; `/suggest` no puede filtrarse por permisos porque no devuelve ids de documento; sin seguridad en Elasticsearch ni clúster, es un PoC local.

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
| Full-text y filtros | Pendiente | Pendiente | Pendiente |
| Búsqueda semántica | Pendiente | Pendiente | Pendiente |
| Modelado e indexación | Pendiente | Pendiente | Pendiente |
| Operación y complejidad | Pendiente | Pendiente | Pendiente |
| Consistencia y reconciliación | Pendiente | Pendiente | Pendiente |
| Ajuste al Capstone | Pendiente | Pendiente | Pendiente |

**Decisión tecnológica:** Pendiente de ambos PoCs.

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
