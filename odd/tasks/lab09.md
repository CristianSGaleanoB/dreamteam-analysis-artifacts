# Lab 09 implementation: CI/CD with containers, observability and functional deployment

Objective: implement observability (Prometheus, Grafana, Loki, tracing, JSON logs) that shows whether the new microservices or the legacy Paperless path served each request, deployable through the team's `scripts/docker` flow, and document CI/CD plus troubleshooting in a lab09 report.
Branch: `feature/lab09-observability` in each touched repository. Delivery: ask-on-risk. Test runners: existing repo suites (pytest, dotnet test, vitest) plus a stack-level check script.

## Specs

- S1 (provisioning): "Crear la carpeta prototype/ci-cd/ en el repositorio." and "Agregar un workflow YAML para GitHub Actions o GitLab CI, incluyendo etapas de build, pruebas y push de imágenes Docker."
- S2 (build & deploy): "Configurar docker-compose.override.yml para despliegue local automatizado." and "Crear scripts de inicialización y healthcheck de los servicios."
- S3 (test automation): "Integrar pruebas de contrato/E2E en el pipeline." and "Definir reglas para fallo en caso de pruebas rotas."
- S4 (structured logs): "Configurar logs en formato JSON para OCR y Search." and "Crear volumen logs/ para almacenamiento centralizado."
- S5 (tracing): "Integrar Loki para logs." and "Agregar tracing básico (ej.: OpenTelemetry) entre monolito y microservicios."
- S6 (metrics): "Levantar stack con Prometheus y Grafana vía Docker Compose.", "Configurar métricas de latencia, tiempo de respuesta y uso de CPU/memoria." and "Crear un dashboard inicial en Grafana con gráficos de OCR y Search."
- S7 (debugging): "Simular error en OCR o Search.", "Investigar vía logs y dashboard en Grafana." and "Producir un informe de troubleshooting."
- S8 (milestone): "Crear documentación en docs/deployment.md con pasos de CI/CD.", "Grabar evidencias (capturas o video corto) de logs centralizados y métricas en Grafana." and "Garantizar que los servicios estén accesibles vía ruta expuesta (API Gateway/Monolito)."
- S9 (organization): "docs/ (deployment.md, informe de troubleshooting).", "prototype/ci-cd/ (workflows, scripts, configs).", "prototype/observability/ (docker-compose.yml, configs Prometheus/Grafana/Loki)." and "logs/ (logs centralizados, si aplica)."
- S10 (user intent): "Sí falta observabilidad, implementalo de tal forma que nos permita revisar, entonces creo que que es prometheus y grafana conectarlos y crear sus respectivos dashboards, crealo y haz una rama. para probarlo y sí tienes credenciales las dejas anotadas para estar pendiente. Debe capturar todo y pues resolver lo que pide el labo pero la idea es que se util para saber sí usa el nuevo servicio o el servicio legacy y demás."
- S11 (deployment): "Además sí hacemos nuevas imagenes se debe desplegar con el comando que hizo catriel para desplegar todo de uno solo y que todos tengamos todo configurado." Clarified: the team deploy is the `scripts/docker` wrapper chain (OCR setup/config/build/up, Paperless setup/integrate/config/build/up-integrated, frontend overlay).
- S12 (report): "Revisa en analisys artifacts ahi hay varios labs para que lo organices igual de forma natural con analogias facil de leer." Deliverable: `labs/lab09-dreamTeam.md` in the lab07 format.

## Tasks

Forecast: ~1,500 authored lines across 4 repos → chained MRs per repo (ask-on-risk). Repo hosting the lab folders is pending the user's answer (L4).

- [x] T1 (S6, S10, S11, inline; Risk item 5): observability stack in `prototype/observability/` as its own Compose project started by `up.sh` (no OCR guard changes needed); Docker stats exporter replaces cAdvisor (cannot name containers on Docker Desktop containerd store). ocr-service `feature/lab09-observability` 690d9b4. Evidence: 6 services up, 24 containers with CPU/memory, 6 probes, logs from all 4 projects in Loki.
- [x] T2 (S10, inline): 3 dashboards (new vs legacy, OCR/Search/system, trace by correlation_id); all 34 queries validated against live Loki/Prometheus (0 errors). OCR uses `ocr.processing.completed` per backend. Same commit.
- [x] T3 (S10, S5, inline): paperless-ngx `feature/lab09-search-backend-event` bbf8ded, `search.backend.selected` event, 3 tests RED→GREEN, 716 search tests pass.
- [~] T4 (S4, inline): search-service JSON console logs on `feature/lab09-json-logs` 356f481 (RED→GREEN, 957 tests pass). OCR already JSON. PaperlessAcl not changed (optional).
- [x] T5 (S5, inline): correlation-ID tracing dashboard over Loki (the ID flows Paperless → ACL → services); no OpenTelemetry SDK added.
- [ ] T6 (S7, inline): simulate an OCR or Search failure, investigate in Grafana/Loki, write the troubleshooting report.
- [x] T7 (S1-S3, S9, inline): `prototype/ci-cd/gitlab-ci.yml` (included), override, `deploy-all.sh`, `healthcheck.sh`; ocr-service 727dfe6 + b6c09a3. Local replay of CI validators: compose, promtool, shellcheck all pass. GitLab run pending push.
- [ ] T8 (S8, S9, S12, inline): `docs/deployment.md`, troubleshooting report, `labs/lab09-dreamTeam.md` with analogies, diagrams and evidence.

## Log

- L1 (2026-11-30, verbatim): "Perfecto, me parece bien, entonces las busquedas ya funcionan, prueba con archivos, cargalo de archivos dificiles nombres complicados y pruebalo. Despues analiza para implementar o documentar lo siguiente: [Lab: Actividad #1 CI/CD con Contenedores, Actividad #2 Observabilidad y Monitoreo, Actividad #3 Hito del Capstone: Despliegue Funcional, Entrega y Rúbrica]. Revisa en analisys artifacts ahi hay varios labs para que lo organices igual de forma natural con analogias facil de leer. Sí falta observabilidad, implementalo de tal forma que nos permita revisar, entonces creo que que es prometheus y grafana conectarlos y crear sus respectivos dashboards, crealo y haz una rama. para probarlo y sí tienes credenciales las dejas anotadas para estar pendiente. Debe capturar todo y pues resolver lo que pide el labo pero la idea es que se util para saber sí usa el nuevo servicio o el servicio legacy y demás."
- L2 (2026-11-30, verbatim): "Además sí hacemos nuevas imagenes se debe desplegar con el comando que hizo catriel para desplegar todo de uno solo y que todos tengamos todo configurado." Follow-up: "Revisa porque nosotros levantamos con algo que hizo el caro, puede que yo esté mal y no sea solo un archivo". Finding: there is no single file; 0aledu0's 2026-11-27 commits automated the `scripts/docker` chain documented in paperless-ngx/README.md "Integrated deployment"; Catriel added the Search and frontend steps.
- L3: Hard-file upload evidence (pre-lab): 15/18 cases as expected; standalone text/html is rejected because Tika is disabled (same as legacy); frontend snippets/long names fixed and merged (frontend !5). Observability touchpoint map delegated to a read-only explorer.
- L4 (2026-11-30, verbatim): "una cosa separada es el lab que eso es la parte de ci cd, las correcciones que te di van en sus respectivas branch se crean y se aprueban los MR". Corrections already delivered: ocr-service !16 and frontend !5, both merged. Map findings: the OCR backend decision is already logged as JSON (`paperless.ocr`, `ocr_backend.py:43-61`) and stored in `documents_ocrintake.state`; Search delegation is process-wide (`SEARCH_ACL`) and logs nothing on success; legacy search is Tantivy; no service exports metrics or traces; ocr-service `deployment.py:812-814` rejects unknown services; most networks are internal. Gentle AI review of the accumulated ocr-service sprint-1 range stopped with `lens_context_budget_exceeded` (277 files).
- L5 (2026-11-30, verbatim): "corrige esto de frontend debe sugerir con los correctos acentos, sí no tiene acentos se buusca igual me refiero a caracter especiales como la ñ y demás. La observabilidad es para todo el sistema". Root cause: Search indexes folded words on purpose (legacy parity) and Paperless validates against the folded prefix; fixed Paperless-only (paperless-ngx !15). Live: niñ/nin → niño, jos → josé, ñan → ñandú. !15 lint failed due to pre-existing ruff errors from !14 in scripts/docker.
- L6 (2026-11-30, verbatim): "la corrección del frontend la suber MR y la acepta me voy a dormir." Self-approval returns 401; MRs set to auto-merge instead.
