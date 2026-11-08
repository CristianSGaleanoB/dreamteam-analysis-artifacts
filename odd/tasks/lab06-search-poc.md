# Lab 06 Search PoC

Objective: establish the shared contract and two independent PoC tracks for the search-service technology decision. Delivery strategy: single documentation work unit; runtime validation is deferred until each PoC exists.

## Specs

- S1: "Seleccionar 2 tecnologías de bases de datos para búsqueda" with Elasticsearch mandatory and a justified second candidate.
- S2: "Indexar un conjunto pequeño de datos (50–100 registros)" and test full-text, basic filters, semantic search, pagination, highlights and suggestions against the same fixture.
- S3: "Definir endpoints /search y /suggest en OpenAPI (Swagger)" with pagination and basic filters.
- S4: Document database-per-service, mappings, idempotent ingestion, eventual consistency, CAP trade-offs and conceptual reconciliation.
- S5: Divide the two PoCs so each contributor can progress without waiting, while shared definitions have exactly one source of truth.

## Tasks

- T1 | S1-S5 | inline | done | docs(lab06): create shared search PoC plan
- T2 | S2 | inline | pending | Implement and measure Elasticsearch PoC in its isolated directory. Commit pending.
- T3 | S2 | inline | pending | Implement and measure PostgreSQL + pgvector PoC in its isolated directory. Commit pending.
- T4 | S1-S4 | inline | pending | Consolidate identical measurements, comparison and final technology decision. Commit pending.

## Log

- L1 (2026-11-08): User requested a shared Lab 06 document before implementation, with Elasticsearch mandatory, an independently executable second PoC, equitable ownership of shared definitions, and a push so their teammate can start.
- L2 (2026-11-08): Existing Lab 04 and the Search ACL stub mention OpenSearch as a target. Lab 06 treats Elasticsearch as a required evaluation candidate and does not change the established target until the two PoCs provide evidence.
- L3 (2026-11-08): Engram mirror is pending because no Engram memory tool is available in this session.
