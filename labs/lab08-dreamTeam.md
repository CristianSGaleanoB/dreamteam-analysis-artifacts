# Lab 8 — Contract/E2E Testing, Observability and Feature Flags

**Team:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institution:** Jala University  
**Course:** Software Development 6  
**Document:** Activities #1 and #2 implementation, execution and evidence  
**Date:** November 23, 2026

---

This report documents the existing contract/E2E tests, observability evidence and feature-flag demonstrations for Lab 8. Django owns canonical documents and authorization, PaperlessAcl translates integration contracts, and OCR Service processes admitted remote work. The team is modeling Search Service integration while preserving the verified legacy search and visualization flow.

Codex assisted with the isolated harness, verification and report; human review remains pending.

The team has separate open, unmerged merge requests for the implementation and documentation. The reviewed revisions are [paperless-ngx `37e0f28`](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/commit/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071) and [analysis-artifacts `5c5ee48`](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/commit/5c5ee48ff43cc3edac526effe82100c10ff1df2a).

| Activity | Scope in this document | State |
| --- | --- | --- |
| #1 — Contract/E2E testing and observability | Compose provisioning, contracts, OCR, legacy browser flow, metrics and logs | Positive OCR and legacy visualization verified; negative OCR FAIL retained; integrated Search E2E SKIP |
| #2 — Feature flags and migration pitfalls | Frontend/backend controls, environment/Compose configuration, isolated rollback and lessons | Scoped demonstrations verified; frontend cloud OCR and backend .NET OCR controls cover different features |

## Activity #1 — Contract/E2E Testing and Observability

### 1. Provisioning

The test harness belongs to `paperless-ngx/prototype/`. It reuses the original Django, PaperlessAcl, OCR Service and Search Service tests without copying their implementations. Existing .NET 10, Python test dependencies, Pillow and Playwright/Chromium were used. Synthetic fixtures and temporary databases kept test execution separate from operational documents.

The existing test directories and E2E scripts are:

```text
paperless-ngx/prototype/tests/
├── contract/
└── e2e/
    ├── browser.cjs
    ├── disposable_backend.py
    ├── make_fixture.py
    ├── observe_django.py
    ├── ocr_http.py
    ├── preflight.py
    ├── runtime_evidence.py
    ├── search_evidence.py
    ├── search_http.py
    ├── search_probe.py
    └── search_view.cjs
```

| Environment | Services and dependencies | Preparation and scope |
| --- | --- | --- |
| Existing `sd6-ocr-local` deployment | Django/Celery, legacy PostgreSQL/broker, PaperlessAcl, dedicated G5 broker, OCR Service and its PostgreSQL, Keycloak/database, Tika, Gotenberg and conversion gateway | At the recorded execution, read-only checks found 12 running containers; operational services were not rebuilt or restarted by the laboratory |
| Disposable browser backend | Django, compiled Angular, SQLite, eager Celery and legacy search | `tests/e2e/disposable_backend.py` reused `src-ui/e2e/backend.py` to seed 61 synthetic documents; served on loopback port 18082 with DEBUG disabled |
| Offline Compose harness | Existing local Django image | `compose.lab.yaml` runs harness safety/reporting tests without network access or operational data mounts |
| Isolated Search HTTP environment | Elasticsearch 8.19.0 and two unmodified Search API processes | `compose.search.lab.yaml` supplies cluster `lab08-search` on loopback port 19920 with tmpfs data; API ports 19882/19883 test available and unavailable dependencies |

The operational deployment reported eight ordered files under `ocr-service/docker/compose/`: `compose.yaml`, `compose.iam.yaml`, `compose.local-integration.yaml`, `compose.ocr-enabled.local.yaml`, `compose.general-ocr.local.yaml`, `compose.jpeg-enabled.local.yaml`, `compose.compatibility-v4.local.yaml` and `compose.multiformat.local.yaml`. The final three overlays (JPEG, compatibility-v4 and multiformat) are absent from the inspected OCR Service revision `970524d`. That revision also lacks `docker/multiformat/control.py`, which the positive OCR collector uses to verify broker deliveries after receipt.

![Existing hybrid deployment containers](images/lab08/activity1/image.png)

*Figure 1. Existing deployment observed through container status. Running containers alone do not prove successful OCR processing.*

The laboratory runner's relevant configuration is taken from `paperless-ngx/prototype/compose.lab.yaml`:

```yaml
services:
  lab-harness:
    image: sd6-ocr-local/django:local
    pull_policy: never
    profiles: [lab]
    user: "65534:65534"
    network_mode: none
    read_only: true
    cap_drop: [ALL]
```

The complete file mounts the prototype read-only and masks application data paths with disposable tmpfs. The Search laboratory uses a separate Compose project and no persistent mounts. Its existing Elasticsearch definition includes:

```yaml
services:
  search-engine:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.19.0
    environment:
      discovery.type: single-node
      cluster.name: lab08-search
      xpack.security.enabled: "false"
    ports:
      - "127.0.0.1:19920:9200"
    tmpfs:
      - /usr/share/elasticsearch/data:rw,nosuid,size=256m,uid=1000,gid=0
```

This is the isolated Development setup, not production IAM qualification. The harness checks engine identity before testing. One API process targets that engine; the other targets an unused local port. After execution, only the owned API processes and laboratory engine were stopped. Operational container identities remained unchanged.

![Stopped isolated Elasticsearch laboratory container](images/lab08/activity1/image-1.png)

*Figure 2. The separate Search laboratory container after testing; its stopped status is not a failed readiness assertion.*

### 2. Contract and End-to-End Testing

#### 2.1 Contract Tests

`paperless-ngx/prototype/tests/contract/run.py` wraps the original suites, preserves nonzero exit codes and rejects zero-test discovery. `django_runner.py` isolates settings, media and SQLite. Original test cases and coverage gates were preserved.

| Component and test source | Scenarios and execution boundary | PASS / FAIL / SKIP | Wrapper duration |
| --- | --- | --- | --- |
| OCR — `ocr-service/tests/OcrService.EventContract.Tests/CanonicalCatalogTests*.cs` | Pinned manifest, positive/negative event vectors, missing-schema rejection and cross-language roundtrip; real validators, no broker | 34 / 0 / 0 | 6.659 s |
| ACL — `paperless-ngx/PaperlessAcl/tests/PaperlessAcl.Tests/`: `ContractTests.cs`, `G5DocumentInputTests.cs`, selected `G5ConnectorTests.cs` regression | Historical v1 deserialization, G5 input/preparation and truncated-PDF rejection before transport; fake artifacts/transport | 11 / 0 / 0 | 40.412 s |
| Django — `paperless-ngx/src/documents/tests/test_ocr_g5_connector.py` and `test_ocr_intake.py` | Committed identity, uncertain publication, proven rejection, receipt deduplication and applied redelivery; real ORM/SQLite with connector/task doubles | 10 / 0 / 0 | 30.881 s |
| Search — `search-service/tests/SearchService.Api.Tests/Contracts/` | Proposed request/response, cursor/error and indexing-schema examples, including invalid inputs; no live index/query | 79 / 0 / 0 | 34.112 s |

This focused selection passed all **134 discovered cases**. These results apply to the selected contract/component cases, not the complete historical suites. Wrapper durations include setup/build/test work and are not OCR or search-processing latency.

![Contract and component test results](images/lab08/activity1/image-2.png)

*Figure 3. Retained execution evidence for the selected contract/component tests.*

The wrapper expects sibling checkouts. The selected Django and ACL tests also require a catalog at `paperless-ngx/specs/ocr-migration-design/contracts`. All 16 files in the catalog used for the audit matched the [OCR Service catalog at `970524d`](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service/-/tree/970524d90674b377c61e3cc0b935d54525b6508a/contracts/catalog). The number of Search cases discovered depends on the Search Service revision. Run the wrapper from the workspace root.

```sh
python3 -B paperless-ngx/prototype/tests/contract/run.py \
  --suite all --output /tmp/lab08-contracts --artifacts /tmp/lab08-build
```

#### 2.2 OCR End-to-End Flow

`paperless-ngx/prototype/tests/e2e/ocr_http.py` prepares **HTTP upload → Django/Celery → PaperlessAcl/G5 → OCR Service → result event → Django canonical document**. `make_fixture.py` generates an image-only synthetic PDF. Polling is bounded, and task/document identities are discovered from execution rather than hard-coded.

| Executed scenario | Required assertions | Recorded result |
| --- | --- | --- |
| Positive synthetic upload | HTTP admission; remote intake; completed service job and published result; matching receipt; no pending tested broker delivery; canonical document with expected OCR text and unchanged original | **PASS in later verification** — original execution failed during evidence collection; the same retained task subsequently passed the full verification without re-upload |
| Truncated 64-byte PDF | `OCR_PUBLICATION_REJECTED:INPUT_CONTENT`; one send; no service job, receipt or canonical binding | **FAIL in original execution** — the rejection occurred, but the original runner failed its diagnostic assertion; corrected verification remains pending |

An authorized synthetic HTTP upload against the `sd6-ocr-local` laboratory lane produced canonical document **594**, task `bcd65740-77f3-40b5-a8ee-86908c6081c8`. This report preserves the historical account of the original positive execution: `RuntimeError`, exit **1**, after **37.1387 s**, followed by verification of the same retained task without another upload. The structured original-failure record is not included in this delivery. The later verification capture below records **PASS=1, FAIL=0, EXIT=0** in **11.4846 s**; the original reported failure remains distinct from that later PASS.

The [positive verification capture](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity1/ocr-positive-e2e-pass.png) records applied intake, complete canonical mutation, document 594, a completed and published service job, zero pending tested broker deliveries, and passing content-marker and downloaded-original integrity assertions. Request `e8a3b499-db3a-4a4a-aeb9-28cc47839c80` and correlation `bda5be25-d134-4812-be06-67eab78e8c31` appear in that capture. The underlying structured verification record is not included in this delivery.

![Positive OCR end-to-end verification PASS](images/lab08/activity1/ocr-positive-e2e-pass.png)

*Figure 4. Later successful verification of the retained positive OCR task. This is not a second upload or a measurement of complete distributed OCR latency.*

The original negative malformed-input execution remains **FAIL** in the historical laboratory account: its diagnostic assertion failed although rejection was reported. The subsequent diagnosis reported `OCR_PUBLICATION_REJECTED:INPUT_CONTENT` in the API v10 error field, with quarantined intake, one send and no canonical binding, service job or receipt. The execution and diagnosis JSON files are not included in this delivery, so these statements are retained as historical reporting rather than newly inspected structured evidence. The runner was corrected, but **corrected negative verification was not rerun**.

Earlier project notes report recovery of both original synthetic fixtures with matching SHA-256 hashes. The structured recovery-inspection artifact is not included in this delivery, and recovery was not independently reverified for this report packaging. This historical recovery account does not change either scenario's recorded result.

#### 2.3 Search Service Scenarios

The team is modeling document-search integration around Search Service, with Django retaining canonical documents and final authorization. Search Service is being structured to provide document-search capabilities through its configured engine, while the existing Angular interface provides document-list, content and preview components. The integration is being modeled through the C# ACL; the current verified Angular path still uses legacy search.

The current Search implementation provides health endpoints and configured-engine connectivity. The HTTP harness `paperless-ngx/prototype/tests/e2e/search_http.py` verifies these boundaries against Elasticsearch 8.19.0 and checks unavailable-dependency behavior. Search contract tests separately passed **79 cases** in Section 2.1.

| Scenario | Request | Expected and observed response | Result | Complete-response time |
| --- | --- | --- | --- | --- |
| General health | GET `/health` | 200, `Healthy` | PASS | 11.047 ms |
| Liveness | GET `/health/live` | 200, `Healthy` | PASS | 6.545 ms |
| Real-engine readiness | GET `/health/ready` | 200, `Healthy` | PASS | 99.899 ms |
| Unavailable dependency | GET `/health/ready` on second host | 503, `Unhealthy` | PASS | 119.878 ms |
| Liveness during dependency failure | GET `/health/live` on second host | 200, `Healthy` | PASS | 4.719 ms |
| Query route availability | POST `/api/v1/search/candidates` | 404, empty body | PASS: absence confirmed | 4.284 ms |
| Suggestions route availability | POST `/api/v1/search/suggestions` | 404, empty body | PASS: absence confirmed | 2.011 ms |

The HTTP selection completed with **7 passed, 0 failed**. Expected 503/404 responses are successful negative assertions; 404 does not prove query validation. The complete harness took **39.560 s**, including engine wait, compilation and host startup, rather than query execution alone.

![Recorded Search HTTP test results](images/lab08/activity1/image-4.png)

*Figure 5. Retained terminal evidence for seven passing Search HTTP checks; it does not demonstrate document indexing or search results.*

An earlier version of this report also describes a later HTTP execution with **7 passed, 0 failed and 1 document-E2E skip**, a **22.652 s** harness duration and zero index writes. Its structured execution record is not included in this delivery; these are historical reported values, not a newly verified run. The existing capture above supports the separate **39.560 s** execution and must not be relabeled as this later run.

The document-search integration remains in development. Its integrated Django→Search Service→Angular scenario is **0 passed, 0 failed, 1 skipped**; the repeated skip records refer to the same pending capability. Contract and availability results do not establish integrated document search. The legacy browser search and visualization results are reported separately below.

`search-service/compose.search-engines.yaml` supplies optional API/engine profiles and maps the configured provider and endpoint. Elasticsearch 8.19.0 was exercised in this laboratory; the optional OpenSearch alternative was not.

![Search API and engine Compose configuration](images/lab08/activity2/search-yaml.png)

*Figure 6. Actual source configuration for optional API/engine services; this image establishes configuration, not operational document search.*

#### 2.4 Document Visualization

`paperless-ngx/prototype/tests/e2e/browser.cjs` uses the actual compiled Angular application, Chromium, Django login and the disposable legacy index. Celery is eager and stored OCR content is seeded synthetic text. No extracted OCR or Search Service call occurs in this lane.

| Browser scenario | Verified behavior | Result | Scenario duration |
| --- | --- | --- | --- |
| Session login | Actual Django login form and authenticated navigation | PASS | 2.442 s |
| Document list and legacy search | HTTP 200; nonempty fixture results and matching rendered count | PASS | 1.603 s |
| Document detail and content | Selected API identity; visible Content textarea equal to stored API content | PASS | 1.438 s |
| Document preview | Preview API HTTP 200 and visible PDF canvas in mobile Preview tab | PASS | 1.476 s |

The browser run exited 0 with **4 passed, 0 failed and 0 skipped**. Scenario durations total **6.959 s**, excluding startup and fixture preparation. These assertions validate stored content and rendering, not new OCR recognition accuracy.

![Recorded Angular and Django browser test results](images/lab08/activity1/image-5.png)

*Figure 7. Retained terminal summary of the four passing browser scenarios. This is not a screenshot of the rendered document interface.*

The following manual capture shows canonical document **594** in Paperless-ngx, with its stored OCR text in the **Content** tab (displayed as **Contenido** in the localized interface) beside the original PDF preview. Matching visible text connects the extracted content to the synthetic source document. This capture supplements the positive OCR verification; it was not produced by Playwright and does not demonstrate Search Service integration.

![OCR document 594 with extracted text in Content and the original PDF preview](images/lab08/activity1/ocr-document-594-ui.png)

*Figure 8. Manual capture of document 594 showing stored OCR content and the corresponding original PDF.*

### 3. Test Observability

Structured records captured scenario names, timestamps, outcomes, counts, exit codes and durations. Browser HTTP records contain method/path, status and time to response headers; the explicit preview check measures the full body separately. Headers, credentials, cookies, query strings and document contents were excluded. The API hosts used the existing JSON console formatter through test-process configuration.

The browser summary is shown in the [retained observability capture](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity1/image-5.png). The [Search HTTP capture](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity1/image-4.png) and [positive OCR verification capture](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity1/ocr-positive-e2e-pass.png) show their respective historical measurements and outcomes. Structured browser/HTTP JSON records and original Search JSONL logs are not included in this delivery; no unavailable local file is linked as accessible evidence.

| Additional HTTP measurement | Initial observation | Closing observation | Boundary |
| --- | --- | --- | --- |
| GET `/accounts/login/` | 200; 0.1206 s | 200; 0.1492 s | Read-only operational probe |
| Anonymous GET `/api/documents/` | 401; 0.0105 s | 401; 0.0142 s | Expected unauthenticated denial |
| GET `/api/documents/1/preview/` | 200; 0.0589 s | Not a repeated probe | Complete response body from disposable browser backend |

Per-scenario Search response times, contract wrapper durations and browser scenario durations are shown once in their respective tables above. The earlier laboratory account reports **28 and 19 structured log records** from the healthy and unavailable Search hosts and preserves the following unavailable-host excerpt. The original JSONL files are not included in this delivery; these counts and the excerpt were not independently revalidated for this packaging:

```json
{
  "Timestamp": "2026-11-23T01:04:55.7415245-04:00",
  "LogLevel": "Error",
  "Category": "Microsoft.Extensions.Diagnostics.HealthChecks.DefaultHealthCheckService",
  "Message": "Health check search-engine with status Unhealthy completed after 73.0843ms with message 'Search engine is unavailable.'"
}
```

The log's health-check duration measures internal check execution; the HTTP table measures the complete client response. The error is expected in the unavailable-dependency scenario. Search did not return an application correlation header, so no server correlation ID was claimed; client-generated IDs were recorded separately.

OCR coordination records retain request/correlation IDs. The positive upload recorded **1.6055 s** for HTTP admission and **24.803004 s** from Django task start to completion, including the consumption workflow. The later **11.4846 s** measures retained-task verification only. Complete distributed OCR latency, individual queue/engine/delivery timings and Search indexing/query latency were not measured. All reported timings are single-run observations, not load-test percentiles.

### 4. Execution Results and Lessons

The contract/component selection, Search HTTP checks and legacy browser flow passed within their documented boundaries. The OCR and pending integrated Search outcomes are summarized below; the original positive collector failure remains recorded in Section 2.2.

| Recorded group | PASS | FAIL | SKIP | Verification boundary |
| --- | --- | --- | --- | --- |
| Positive OCR | 1 | 0 | 0 | Same uploaded task; canonical document 594, content and original-file integrity |
| Negative OCR | 0 | 1 | 0 | Original diagnostic assertion failed; corrected verification not rerun |
| Integrated Search document flow | 0 | 0 | 1 | Integration in development; no document-search E2E PASS claimed |

The supplementary offline Compose harness recorded **7 passed, 0 failed, 0 skipped** in **3.228 s**, including container startup. The existing Search real-engine integration test recorded **1 passed, 0 failed, 0 skipped**, using an in-process API host and real Elasticsearch; its test-method duration was **0.730 s**. These are historical results. The original Compose output and Search TRX are unavailable in this delivery.

**Lesson:** contract validation, dependency readiness and user-visible business flows establish different properties. Keeping their results and timing boundaries separate makes failures interpretable and prevents a healthy dependency from being reported as successful integrated document search.

### 5. Activity #1 Conclusions

The recorded evidence covers Docker Compose provisioning, the E2E directory, contract/component tests, a positive distributed OCR upload with retained-task verification, legacy Angular search/visualization, response timings and structured logs. The manual capture of document 594 connects the stored OCR text to the PDF preview.

Documentation is complete for the implemented scope. Full integrated E2E coverage remains partial: corrected negative OCR verification was not rerun, and the Search Service document flow remains **SKIP** while its integration is being modeled. These limits do not change the recorded positive OCR PASS, negative OCR FAIL or verified legacy browser results.

---

## Activity #2 — Feature Flags and Migration Pitfalls

### 1. Feature Flag Implementation and Strategy

We reused existing environment-based controls to keep legacy OCR available and test extracted OCR admission. No additional flag framework was needed. Django selects the backend; PaperlessAcl coordinates integration, and OCR Service processes admitted work. The default public selection is `OCR_SERVICE_MICROSERVICE=false`.

| Control and implementation | Behavior |
| --- | --- |
| `OCR_SERVICE_MICROSERVICE` (Django settings and `documents/ocr_backend.py`) | **Enabled.** Admits eligible new .NET OCR work through configured I7/I8 paths when prerequisites are met. **Disabled.** Explicit `false` blocks new remote admission. New work uses legacy processing subject to existing coordination. |
| `PAPERLESS_OCR_G1_ENABLED` (Django settings, coordination and intake/application hooks) | **Enabled.** Coordinates document families for remote processing. **Disabled.** Django rejects remote I7/I8 configuration. Admission rollback uses the public selector and keeps G1 enabled. |
| `PAPERLESS_OCR_G5_CONNECTOR_ENABLED` (`documents/ocr_g5_connector.py::configured_connector` and settings validation) | **Enabled.** The factory can construct the authenticated Django-to-C# connector with valid configuration. **Disabled.** The factory returns no connector. Enabling remote admission in this state fails settings validation. |
| `PAPERLESS_OCR_I8_INTAKE_ENABLED` (Django settings and `documents/ocr_intake.py`) | **Enabled.** Opens the historical intake path when the public selector is absent. **Disabled.** Closes that historical path. An explicit public selector takes precedence in either state. |
| Angular `remote_ocr.configured` / `mode` (`SettingsService.remoteOCRIsSelectable` and reprocess-confirm dialog) | **Enabled.** Shows the cloud OCR checkbox when a cloud engine is configured and the mode allows selective use. **Disabled.** Hides the checkbox when the engine is unconfigured or the mode is `always`. |

**The frontend control and backend selector govern different functionality.** The checkbox belongs to the legacy cloud OCR parser, not the extracted .NET service. Django projects its settings through `/api/ui_settings/`; the laboratory supplied synthetic values without configuring or calling a cloud engine.

Sources: [Django settings](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src/paperless/settings/__init__.py), [backend selection](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src/documents/ocr_backend.py), [connector](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src/documents/ocr_g5_connector.py), [intake](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src/documents/ocr_intake.py), [Angular settings](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src-ui/src/app/services/settings.service.ts) and [dialog template](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/src-ui/src/app/components/common/confirm-dialog/reprocess-confirm-dialog/reprocess-confirm-dialog.component.html).

### 2. Environment Variables and Docker Compose

The existing [local integration Compose](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service/-/blob/sprint-1/docker/compose/compose.local-integration.yaml) maps the selector and supporting gates, disabled by default:

```yaml
services:
  django:
    environment:
      OCR_SERVICE_MICROSERVICE: ${OCR_SERVICE_MICROSERVICE:-false}
      PAPERLESS_OCR_G1_ENABLED: ${PAPERLESS_OCR_G1_ENABLED:-false}
      PAPERLESS_OCR_G5_CONNECTOR_ENABLED: ${PAPERLESS_OCR_G5_CONNECTOR_ENABLED:-false}
```

The opt-in [OCR-enabled overlay](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service/-/blob/sprint-1/docker/compose/compose.ocr-enabled.local.yaml) sets these three values to `"true"` and enables the existing ACL/service processing gates. The [recorded Django environment](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity2/image-7.png) shows `PAPERLESS_OCR_SERVICE_PROFILE=general-multiformat`. This profile selects processing constraints. Authentication, event trust, artifacts and finite execution limits remain prerequisites.

**Rollback configuration:** the enabled overlay contains literal `true` values, so shell or `.env` values alone do not override them. The demonstrated final override sets `OCR_SERVICE_MICROSERVICE: "false"` while retaining G1 and the connector. Django reads these settings at process initialization; an environment edit is not a live toggle.

The isolated demonstration combines [prototype/compose.lab.yaml](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/compose.lab.yaml) with [toggles/compose.toggles.lab.yaml](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/toggles/compose.toggles.lab.yaml). Its [settings_cycle.py](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/toggles/settings_cycle.py) evaluates on/off/restore values in fresh, network-free processes and rejects invalid prerequisites. Existing scripts and reproduction instructions are in [prototype/toggles/](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/toggles/README.md); production flag logic remains in the source files above.

The historical laboratory account reports **five passing checks** from `prototype/toggles/compose_flags.py`: disabled defaults, environment enablement, literal overlay precedence, selector-only rollback preserving G1/connector, and restoration of the enabled model, with cloud OCR unconfigured. The corresponding structured result is not included in this delivery, so this outcome is retained as historical reporting rather than newly inspected execution evidence. These five checks are distinct from the [seven settings-cycle checks](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/5c5ee48ff43cc3edac526effe82100c10ff1df2a/labs/images/lab08/activity2/image-6.png); that capture must not be presented as their execution result.

```sh
python3 -B paperless-ngx/prototype/toggles/compose_flags.py \
  --output /tmp/lab08-compose-flags-resolution.json
```

This command requires a fresh output filename and Docker Compose supporting `--no-env-resolution`. It checks the effective configuration only; it does not deploy the resolved model or access mounted data.

For Search, [compose.search-engines.yaml](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service/-/blob/sprint-1/compose.search-engines.yaml) maps `SEARCH_PROVIDER` and `SEARCH_ENDPOINT` to `SearchEngine__Provider` and `SearchEngine__Endpoint`. These select a dependency, not a document-search feature flag. [prototype/compose.search.lab.yaml](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/compose.search.lab.yaml) supplies Activity #1's disposable Elasticsearch dependency. Neither establishes working extracted document search.

### 3. Frontend and Backend Verification

The final selected executions verified the following behavior, with explicit PASS/FAIL/SKIP counts.

| Recorded checks | PASS | FAIL | SKIP | Verification boundary |
| --- | --- | --- | --- | --- |
| Django backend | 10 | 0 | 0 | Actual admission/ORM logic, temporary SQLite; selector precedence, retained identities/results and rollback; availability stubbed |
| Compose settings cycle | 7 | 0 | 0 | Fresh-process on/off/restore decisions; expected rejection of missing G1, missing connector or invalid profile; no job/network I/O |
| Effective Compose flag resolution | 5 | 0 | 0 | Actual overlay interpolation/merge and selector-only rollback; no env-file loading, container or database action |
| Angular browser | 4 | 0 | 0 | Compiled application with synthetic UI settings; checkbox availability/selectability, zero API writes |
| OCR controls/JWT | 20 | 0 | 0 | Artifact/diagnostic controls and authentication rejection with a fake identity provider; no live Keycloak or OCR processing |
| Search configuration/readiness | 24 | 0 | 0 | Configuration validation and simulated engine responses; no document indexing/query exercise |

The retained summary covers **65 checks** across five groups. The **five effective Compose-resolution checks** form a separate selection described in Section 2.

![Activity 2 execution summary for 65 checks](images/lab08/activity2/image-12.png)

*Figure 9. Retained results for Django, the settings cycle, Angular, OCR controls/JWT and Search configuration/readiness.*

Backend tests verify public-selector precedence over historical gates, retained I8 request identity, protection against legacy replay and application of an existing result after admission is disabled. The Compose cycle observed effective intake/reprocess admission as `false → true → false → false`, with retained-result application available throughout. Its three invalid configurations each exited 1 as expected, so those negative checks passed. G1/connector prerequisites were validated without a real connector exchange. Changing the environment after settings initialization left the same process unchanged.

| Angular scenario | Synthetic UI settings | Observed checkbox |
| --- | --- | --- |
| Initially unavailable | `configured=false`, `workflow_only` | Absent |
| Always-on cloud mode | `configured=true`, `always` | Absent |
| Selective cloud mode | `configured=true`, `workflow_only` | Visible and selectable |
| Restored unavailable | `configured=false`, `workflow_only` | Absent |

![Angular reprocess dialog with cloud OCR unavailable](images/lab08/activity2/frontend-unconfigured.png)

*Figure 10. Original browser capture: the checkbox is absent when synthetic settings report no configured cloud engine.*

![Angular reprocess dialog with selective cloud OCR available](images/lab08/activity2/frontend-configured-selective.png)

*Figure 11. Original browser capture: the selective cloud OCR checkbox is visible and checked. Every scenario closed the dialog without submitting and recorded zero API writes; no cloud OCR ran.*

### 4. Rollback Demonstration

The existing [rollback test](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx/-/blob/37e0f28de1098d38ee3c5e5e932a25b0a0f4f071/prototype/toggles/test_rollback.py) uses actual Django admission/ORM logic with temporary SQLite and stubbed availability. It changes Django settings inside the test; the separate Compose cycle verifies environment-based initialization.

| Stage | `OCR_SERVICE_MICROSERVICE` | Expected behavior | Observed result |
| --- | --- | --- | --- |
| Initial | `false` | Block new remote admission | No request; zero attempts |
| Enable | `true` | Admit eligible new work | One request, state `waiting` |
| Disable | `false` | Block new admission; retain admitted work | Same request ID and one waiting attempt |
| Restore initial | `false` | Retain the disabled state and request | Same request/attempt; zero sends |

The request retained the same identity, one attempt and `waiting` state after disablement and restoration, with zero sends. The separate Compose checks confirmed selector-only disablement with G1/connector retained and restoration of the enabled model. Together these demonstrate **isolated admission rollback and configuration restoration**. The rehearsal did not publish or cancel a job, reverse a completed effect or exercise live distributed deployment rollback.

### 5. Migration Pitfalls and Lessons Learned

**JWT/session expiration.** The OCR diagnostic test supplied an expired JWT and received HTTP 401 before the handler ran. This is a controlled condition, not an observed production session incident. Expiration can block service calls even while a browser session remains valid. Existing middleware rejects invalid tokens. **Lesson and proposed mitigation:** handle UI reauthentication separately from service-token renewal, renew credentials before expiry, bound retries and retain request identity. The executed case is in [diagnostic test source](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service/-/blob/sprint-1/tests/OcrService.Api.Tests/DiagnosticsTests.cs), `RejectedRequestsFailClosedBeforeTheHandler`. The handler call count stayed zero and the response body was empty.

**Indexed-data inconsistency.** The team is modeling Search synchronization as a derived projection of Django's canonical documents, with Django retaining final authorization. Asynchronous updates can lag or arrive out of order. No stale-index incident was exercised because the document integration is still in development. **Lesson and proposed mitigation:** track document versions, process updates idempotently and detect projection lag; readiness alone does not establish index consistency. These mitigations are design considerations, not verified synchronization behavior.

**Distributed latency.** Activity #1 reports measured Search readiness response times, browser durations, OCR admission time and persisted Django task duration. Complete distributed OCR and Search query latency were not measured. Admission, queueing, processing, delivery and canonical application have different timing boundaries. **Lesson and proposed mitigation:** correlate those stages, measure queue/processing time separately, bound timeouts and expose pending status rather than infer completion from a healthy API.

**Rollback lesson.** The admission tests retained request identity and allowed an existing result to be applied after new remote admission was disabled. Toggling off new work must preserve the coordination state of work already admitted.

### 6. Activity #2 Results and Limitations

The recorded demonstrations cover frontend/backend feature controls, environment variables, Docker Compose and isolated rollback through toggles. Backend admission, effective configuration and frontend availability passed within the boundaries in Section 3. The retrospective distinguishes controlled JWT rejection from the identified index-consistency and distributed-latency risks, with explicit lessons and proposed mitigations.

Documentation is complete for this scoped demonstration. Frontend checks used synthetic settings for the existing cloud OCR control; they do not select the .NET microservice. Rollback evidence covers admission and configuration restoration, rather than live distributed deployment rollback. Complete OCR latency and extracted Search consistency remain unverified.
