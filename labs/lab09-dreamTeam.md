# Software Development 6 - Laboratory 9

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)
**Institución:** Jala University
**Materia:** Software Development 6
**Documento:** CI/CD con contenedores, observabilidad y despliegue funcional
**Fecha:** 30 de noviembre, 2026

## 1. Contexto y alcance

Hasta el laboratorio 8 el equipo extrajo de Paperless-ngx los módulos de OCR y búsqueda, los conectó con una capa anticorrupción (ACL) y los probó por partes. Este laboratorio responde a una pregunta más práctica: con todo funcionando junto, **¿cómo sabemos qué está pasando adentro?**

La comparación que usamos en todo el documento es un **hospital**:

- el **pipeline** es el control de calidad antes de que un medicamento llegue al paciente;
- los **logs** son la historia clínica: todo lo que pasó, en orden;
- las **métricas** son el monitor de signos vitales: pulso (CPU), presión (memoria) y si el paciente responde (health check);
- el **trazado** es la pulsera con número de paciente, que permite seguirlo por cada área que visitó.

El laboratorio pide tres actividades:

| Actividad | Qué pide | Dónde se aborda |
| --- | --- | --- |
| **#1 - CI/CD con contenedores** | Carpeta `prototype/ci-cd/`, workflow con build, pruebas y push de imágenes, `docker-compose.override.yml`, scripts de inicialización y healthcheck, pruebas de contrato/E2E en el pipeline y reglas de fallo. | Sección 4 |
| **#2 - Observabilidad y monitoreo** | Logs JSON para OCR y Search, volumen `logs/`, Loki, tracing básico, Prometheus y Grafana con latencia, CPU y memoria, dashboard de OCR y Search, simulación de un error e informe de troubleshooting. | Secciones 5 y 6 |
| **#3 - Despliegue funcional** | `docs/deployment.md` con pasos de CI/CD, evidencias de logs y métricas, servicios accesibles por la ruta expuesta (monolito). | Sección 7 |

Además del enunciado, el equipo pidió que la observabilidad sirva para algo concreto: **saber si cada documento y cada búsqueda los atendió el servicio nuevo o el monolito legado**, y que todo se despliegue con los mismos comandos que ya usa el equipo, para que nadie tenga que configurar nada a mano.

**Criterios de evaluación y dónde se cubren:**

| Criterio | Qué exige el nivel más alto | Cobertura |
| --- | --- | --- |
| Pipeline CI/CD | Workflow completo y automatizado con build, pruebas y despliegue | Sección 4 |
| Logs y observabilidad | Logs estructurados, tracing y dashboards con métricas claras | Sección 5 |
| Monitoreo y alertas | Prometheus y Grafana con gráficos de OCR y Search | Secciones 5.4 y 5.5 |
| Troubleshooting | Informe detallado con diagnóstico y solución | Sección 6 y `ocr-service/docs/troubleshooting.md` |
| Entrega y organización | Documento completo y repositorio ordenado | Secciones 3 y 8, `images/lab09/` |

## 2. Resumen

| Pieza | Resultado | Evidencia |
| --- | --- | --- |
| Stack de observabilidad (Prometheus, Grafana, Loki, Alloy, exportador de estadísticas Docker, blackbox) | Se levanta solo con `up.sh`; 6 servicios arriba | Sección 5.1 |
| Logs centralizados | Logs de los 4 proyectos Compose (OCR, Paperless, frontend y la propia observabilidad) en Loki | Sección 5.2 |
| Métricas | CPU y memoria de 24 contenedores y health check de 6 servicios | Figura 2 |
| Dashboards | 3 tableros; sus 34 consultas corren contra Loki y Prometheus reales sin errores | Sección 5.5 |
| Nuevo vs legado | OCR: 1 documento terminado en el servicio nuevo, 0 en el legado. Búsqueda: 31 consultas en search-service, 0 en Tantivy y 4 fallidas durante el simulacro | Figura 1 |
| Simulacro de error | Elasticsearch detenido, alerta `ServiceDown` disparada, causa encontrada en Loki y servicio recuperado en 2 min 37 s | Sección 6 |
| Pipeline | GitLab aceptó el pipeline nuevo y creó sus 10 jobs; no corrieron porque el grupo agotó sus minutos de CI | Sección 4.4 |

## 3. Punto de partida

| Repositorio | Rama y MR | Uso en el laboratorio |
| --- | --- | --- |
| OCR (`ocr-service`) | `feature/lab09-observability`, MR !17 (Draft) | Observabilidad, CI/CD, `docs/`, `logs/` |
| Paperless-ngx (`paperless-ngx`) | `feature/lab09-search-backend-event`, MR !16 (Draft) | Evento `search.backend.selected` |
| Search (`search-service`) | `feature/lab09-json-logs`, MR !15 (Draft) | Logs en JSON |
| Frontend (`frontend`) | `main` (MR !5 ya mergeado) | Resaltado de búsqueda y nombres largos, probados con este stack |

**Por qué en `ocr-service`.** El proyecto es *polyrepo*, y el despliegue integrado (redes, `deployment.py`, `up.sh`) vive en `ocr-service`. Ahí arranca la cadena de comandos que el equipo ya usa, así que poner la observabilidad en el mismo lugar hace que `up.sh` la levante sin pasos extra. Los otros repositorios solo reciben cambios pequeños, cada uno en su rama.

**Correcciones previas, ya mergeadas.** No forman parte de este laboratorio, pero se encontraron probando el stack integrado:

- ocr-service !16: la clave de paginación de Search no llegaba a `search-api`.
- frontend !5: no se mostraban los resaltados de búsqueda.
- paperless-ngx !15: el autocompletado sugería palabras sin tildes ("nino" en vez de "niño").

## 4. Actividad #1 - CI/CD con contenedores

### 4.1 Analogía y alcance

El pipeline es el **control de calidad de una farmacia**: ningún medicamento (imagen Docker) sale al estante (registro) sin pasar antes por todas las pruebas. Si una prueba falla, el lote se detiene.

### 4.2 Pipeline

`ocr-service/.gitlab-ci.yml` incluye `prototype/ci-cd/gitlab-ci.yml`. Etapas: `restore → build → test → docker`.

| Etapa | Job | Qué prueba |
| --- | --- | --- |
| build | `build` | La solución compila en Release |
| test | `test` | Todas las pruebas, como usuario no root |
| test | `ocr-contracts` | **Pruebas de contrato** de eventos y arranque de la API |
| test | `observability-compose` | El stack de observabilidad y su override son Compose válido |
| test | `prometheus-config` | `promtool` acepta la configuración y las 3 alertas |
| test | `grafana-dashboards` | Cada dashboard es JSON válido con uid, título y paneles |
| test | `deploy-scripts` | `shellcheck` sobre los scripts de despliegue |
| docker | `docker-build` | La imagen se construye |
| docker | `image-publish` | **Push** a `$CI_REGISTRY_IMAGE/ocr-service:<sha>` y `:latest` |

**Reglas de fallo:**

1. Ningún job tiene `allow_failure`, así que un job rojo deja el pipeline rojo.
2. `image-publish` tiene `needs: [test, ocr-contracts, azure-offline-components]`: si una prueba falla, no se publica ninguna imagen.
3. Solo se publica desde la rama por defecto; los MR construyen y prueban, pero no publican.
4. Se recomienda activar "Pipelines must succeed" en GitLab para que un pipeline rojo bloquee el merge.

### 4.3 Despliegue local automatizado

- **`prototype/ci-cd/scripts/deploy-all.sh`.** Encadena en un solo comando los pasos documentados: OCR + Search + observabilidad, después Paperless integrado, después el frontend y al final el healthcheck. Reintenta los pasos `up` y `status`, porque en un arranque en frío Compose `--wait` a veces se rinde antes de que Keycloak o las migraciones de Paperless terminen. Ese fallo lo vimos varias veces en este laboratorio.
- **`prototype/ci-cd/scripts/healthcheck.sh`.** Revisa el frontend, la API de Paperless, Grafana y Prometheus, y le pregunta a Prometheus por los servicios internos. Su código de salida es el número de fallas, así que sirve como compuerta en cualquier script o job.
- **`prototype/ci-cd/docker-compose.override.yml`.** Política local: los servicios de observabilidad se reinician solos si Docker Desktop se reinicia, y llevan etiquetas `com.sd6.*`.

**Pruebas de contrato y E2E.** Las de contrato corren en el pipeline (`ocr-contracts`). La prueba E2E necesita los cuatro repositorios y un daemon Docker, así que se ejecuta localmente después de `deploy-all.sh`:

- 18/18 por la API que usa el frontend: login, subida, OCR, búsqueda, resaltado, autocompletado, similares y vistas guardadas.
- Un recorrido con 18 archivos de nombres y formatos difíciles.

### 4.4 Estado del pipeline en GitLab

Al abrir los MR, GitLab aceptó la configuración y creó los 10 jobs, incluidos los cuatro nuevos. Todos terminaron con `ci_quota_exceeded`: **el grupo se quedó sin minutos de CI**, así que no hubo un problema de código. Los mismos validadores se ejecutaron localmente con las imágenes del pipeline:

- `docker compose config`: OK
- `promtool check config`: OK
- `promtool check rules`: 3 reglas
- `shellcheck`: OK

**Pendiente:** capturas del pipeline en verde cuando se renueve la cuota o el equipo registre un runner propio.

## 5. Actividad #2 - Observabilidad y monitoreo

### 5.1 Arquitectura

```text
Contenedores (OCR, Search, Paperless, ACL, frontend, bases de datos)
   │ stdout/stderr                     │ /health de cada servicio      │ estadísticas Docker
   ▼                                   ▼                               ▼
 Alloy ──► Loki (logs, 7 días)     blackbox ──┐                  docker-stats ──┐
                    │                          └──► Prometheus (métricas y alertas) ◄─┘
                    └───────────────► Grafana ◄────────┘
                         3 dashboards: Nuevo vs legado · OCR, Search y sistema · Rastreo
```

Todo vive en `ocr-service/prototype/observability/` como un proyecto Compose aparte (`<proyecto>-observability`). Por eso no se tocan las validaciones del despliegue de OCR. Grafana queda en `http://127.0.0.1:3001` y Prometheus en `http://127.0.0.1:19090`, ambos solo en `127.0.0.1`. La contraseña de Grafana se genera una vez y queda en `grafana-login.txt`, dentro del estado privado de OCR (permisos 0600).

### 5.2 Logs estructurados y centralizados

| Servicio | Formato | Cambio |
| --- | --- | --- |
| ocr-service | JSON | Ya usaba `AddJsonConsole` |
| search-service | JSON | `Logging:Console:FormatterName=json`, con prueba (MR !15) |
| Paperless | Texto con eventos JSON dentro | Ya emitía `ocr.*`; se agregó `search.backend.selected` (MR !16) |

Alloy lee la salida de **todos** los contenedores mediante la API de Docker y la envía a Loki. Antes de guardar, borra cualquier secreto hexadecimal de 64 caracteres. La carpeta `logs/` del repositorio documenta el almacén y recibe exportaciones con `prototype/observability/export-logs.sh`. Su contenido queda fuera de git, porque los logs pueden incluir texto de documentos.

### 5.3 Trazado básico

Paperless genera un `correlation_id` por operación y lo envía a la ACL en `X-Correlation-Id`. En la comparación del hospital, es la pulsera del paciente. El tablero *Rastreo por correlation_id* busca ese ID en los logs de todos los contenedores. No se agregó OpenTelemetry: el trazado se apoya en los IDs que el sistema ya propaga. El simulacro (sección 6) mostró su límite: la ACL y search-api no escriben el ID que reciben, así que el rastro se corta en Paperless.

### 5.4 Métricas y alertas

| Métrica | Fuente |
| --- | --- |
| Disponibilidad y tiempo de respuesta de ocr-service, search-api, ACL, Keycloak, Paperless y frontend | blackbox (`probe_success`, `probe_duration_seconds`); HTTPS con la CA del stack |
| CPU y memoria por contenedor | Exportador de estadísticas Docker (`container_cpu_usage_seconds_total`, `container_memory_working_set_bytes`) |
| Latencia de búsqueda p50 y p95, OCR por destino | Eventos de Paperless en Loki |

**Por qué no cAdvisor.** Primero se probó cAdvisor, pero en Docker Desktop, con el almacén de imágenes de containerd, no logra identificar los contenedores (`failed to identify the read-write layer ID`) y solo reporta el total del host. Se reemplazó por un exportador de ~100 líneas que lee la misma fuente que `docker stats` y funciona igual en Docker Desktop y en Linux. Las métricas mantienen los nombres de cAdvisor, así que los tableros no dependen de la fuente.

**Alertas** (`prometheus/alerts.yml`): `ServiceDown`, `SlowHealthCheck` y `ContainerHighMemory`.

### 5.5 Dashboards

**SD6 · Nuevo vs legado.** Responde quién hizo el trabajo:

- **OCR:** documentos terminados en el servicio nuevo frente al legado (`ocr.processing.completed` por `backend`), fallbacks, fallas y el ciclo de vida de cada documento.
- **Búsqueda:** consultas en search-service frente a Tantivy, fallidas, p50 y p95, y el detalle por operación.
- **CPU:** servicios nuevos frente al monolito.

![Figura 1. Nuevo vs legado: un documento OCR completo en el servicio nuevo (selected, started, materialized, completed) y búsquedas en search-service, con las 4 fallas del simulacro](images/lab09/fig1-nuevo-vs-legado.jpg)

*Figura 1. Nuevo vs legado.*

**SD6 · OCR, Search y sistema.** Estado y tiempo de respuesta de cada servicio, CPU, memoria y errores en logs, separados en OCR, Search y todo el sistema.

![Figura 2. El simulacro visto en el tablero de sistema: el health check de search-api sube a 5 s, su disponibilidad cae al 60 % y la memoria de Elasticsearch llega a cero hasta que se recupera](images/lab09/fig2-sistema-incidente.jpg)

*Figura 2. OCR, Search y sistema durante el simulacro.*

**SD6 · Rastreo por correlation_id.** Ver la sección 5.3. Durante las capturas este tablero congeló la pestaña del navegador, aunque sus consultas responden bien por la API de Grafana. Queda documentado como problema conocido, con Explore → Loki como alternativa.

Las 34 consultas de los tres tableros se ejecutaron contra Loki y Prometheus reales: 0 errores.

## 6. Depuración: simulacro de caída de Search

El informe completo está en `ocr-service/docs/troubleshooting.md` y la línea de tiempo cruda en `images/lab09/incident-timeline.txt`.

| Hora (UTC) | Qué pasó |
| --- | --- |
| 11:38:12 | Búsquedas OK. **Se detiene Elasticsearch** |
| 11:38:51 | Toda búsqueda responde 503 después de esperar 5 s |
| 11:39:41 | Prometheus: `search-api` caído, alerta **`ServiceDown` disparada**. Loki: 4 eventos `outcome: failed` |
| 11:39:41 | Siguiendo el `correlation_id`: Paperless registró `ReadTimeout` y search-api registró "Search engine is unavailable" |
| 11:40:18 | Arreglo: se inicia Elasticsearch y queda sano |
| 11:40:49 | Búsquedas OK, sin servicios caídos |

**Causa:** el motor de búsqueda no estaba disponible.
**Diagnóstico:** primero el síntoma en *Nuevo vs legado*, después el componente en *Sistema* y al final la causa en los logs de search-api.
**Solución:** levantar el motor; `up.sh` solo arranca lo que falta.

**Hallazgos:**

1. Con el motor caído, cada usuario espera 5 s antes de recibir el 503. Search debería fallar rápido.
2. La ACL y search-api no registran el `correlation_id`.
3. Sin el evento nuevo de búsqueda, esta caída no se habría visto en los tableros.
4. La alerta tarda entre 1 y 1,5 min en dispararse.

## 7. Actividad #3 - Despliegue funcional

- **Documentación:** `ocr-service/docs/deployment.md` describe el pipeline, sus reglas de fallo, `deploy-all.sh`, el override y el healthcheck.
- **Ruta expuesta:** los microservicios no se publican en el host. Se llega a ellos por el monolito: frontend `:3000` → API de Paperless `:18000` → ACL → ocr-service o search-api. Las pruebas E2E (sección 4.3) y el simulacro usaron esa ruta.
- **Evidencias de logs y métricas:** Figuras 1 y 2 y la línea de tiempo del simulacro.

## 8. Limitaciones y pendientes

| Tema | Estado |
| --- | --- |
| Pipeline en verde en GitLab | Pendiente de cuota de CI o de un runner propio; validadores replicados localmente |
| Tablero de rastreo en el navegador | Consultas validadas por API; congela la pestaña, con Explore como alternativa |
| `correlation_id` en la ACL y search-api | Hallazgo del simulacro; cambio separado |
| OpenTelemetry (spans) | No incluido; el trazado se basa en IDs de correlación |
| Acceso al socket de Docker | Alloy y el exportador lo montan en solo lectura: aceptable para desarrollo local, no para producción |
| MR del laboratorio | Abiertos como Draft para revisión del equipo |

## 9. Reflexión

Medir cambió la conversación. Antes, "¿el servicio nuevo está funcionando?" se respondía con una prueba manual. Ahora la respuesta está en un tablero, con números por destino. El simulacro mostró además que una observabilidad incompleta engaña: sin el evento de búsqueda, Search podía caerse sin que ningún panel lo notara. Y el rastro se cortaba en la frontera con la ACL. Medir el sistema también nos señaló qué le falta.
