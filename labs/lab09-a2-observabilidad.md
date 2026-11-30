# Laboratorio 9 - Parte 2: Observabilidad y monitoreo

**Documento principal:** [lab09-dreamTeam.md](lab09-dreamTeam.md)
**Actividad:** #2 - Observabilidad y monitoreo
**Revisor:** _pendiente_

## 1. Arquitectura

```text
Contenedores (OCR, Search, Paperless, ACL, frontend, bases de datos)
   │ stdout/stderr                     │ /health de cada servicio      │ estadísticas Docker
   ▼                                   ▼                               ▼
 Alloy ──► Loki (logs, 7 días)     blackbox ──┐                  docker-stats ──┐
                    │                          └──► Prometheus (métricas y alertas) ◄─┘
                    └───────────────► Grafana ◄────────┘
                         3 dashboards: Nuevo vs legado · OCR, Search y sistema · Rastreo
```

Todo vive en `ocr-service/prototype/observability/` como un proyecto Compose aparte (`<proyecto>-observability`), así que no toca las validaciones del despliegue de OCR.

- **Acceso:** Grafana queda en `http://127.0.0.1:3001` y Prometheus en `http://127.0.0.1:19090`, ambos escuchando solo en `127.0.0.1`.
- **Versión:** Grafana está fijado en 12.1.1.
- **Contraseña de Grafana:** se genera una vez y queda en `grafana-login.txt`, dentro del estado privado de OCR, con permisos 0600.

## 2. Logs estructurados y centralizados

En la comparación del hospital, los logs son la historia clínica.

| Servicio | Formato | Cambio |
| --- | --- | --- |
| ocr-service | JSON | Ya usaba `AddJsonConsole` |
| search-service | JSON con `CorrelationId` en cada línea y una línea de resumen por petición | MR !15 |
| ACL | JSON con `CorrelationId` en cada línea y una línea de resumen por petición | MR !16 |
| Paperless | Texto con eventos JSON dentro | Ya emitía `ocr.*`. Se agregó `search.backend.selected` (MR !16) |

La línea de resumen tiene la forma `HTTP {Method} {Route} responded {StatusCode} in {DurationMs} ms`. Usa el patrón de la ruta y nunca la ruta cruda, para no registrar datos de usuario.

Alloy lee la salida de **todos** los contenedores mediante la API de Docker y la envía a Loki. Antes de guardar, borra cualquier secreto hexadecimal de 64 caracteres. La carpeta `logs/` del repositorio documenta el almacén y recibe las exportaciones de `prototype/observability/export-logs.sh`. Su contenido queda fuera de git, porque los logs pueden incluir texto de documentos.

## 3. Trazado de punta a punta

En la comparación del hospital, el trazado es la pulsera del paciente:

1. Paperless genera un `correlation_id` por operación y lo envía a la ACL en `X-Correlation-Id`.
2. La ACL y search-api lo toman o, si no llega, generan uno.
3. Lo devuelven en la respuesta y lo ponen en cada línea de log.

No se agregó OpenTelemetry: el trazado se apoya en los IDs que el sistema ya propaga.

**Verificado con una búsqueda real.** El mismo ID `68389f4f-…` aparece en el webserver de Paperless, en la ACL y en search-api. La Figura 4 muestra las 14 líneas de esa petición, con la ACL respondiendo `HTTP POST /api/v1/search/candidates responded 200 in 1624 ms`.

## 4. Métricas y alertas

En la comparación del hospital, las métricas son el monitor de signos vitales.

| Métrica | Fuente |
| --- | --- |
| Disponibilidad y tiempo de respuesta de ocr-service, search-api, ACL, Keycloak, Paperless y frontend | blackbox (`probe_success`, `probe_duration_seconds`); HTTPS con la CA del stack |
| CPU y memoria por contenedor | Exportador de estadísticas Docker (`container_cpu_usage_seconds_total`, `container_memory_working_set_bytes`) |
| Latencia de búsqueda p50 y p95, OCR por destino | Eventos de Paperless en Loki |

**Por qué no cAdvisor.** Primero se probó cAdvisor. En Docker Desktop, con el almacén de imágenes de containerd, no logra identificar los contenedores (`failed to identify the read-write layer ID`) y solo reporta el total del host. Se reemplazó por un exportador de ~100 líneas que lee la misma fuente que `docker stats` y funciona igual en Docker Desktop y en Linux. Las métricas mantienen los nombres de cAdvisor, así que los tableros no dependen de la fuente.

**Alertas** (`prometheus/alerts.yml`): `ServiceDown`, `SlowHealthCheck` y `ContainerHighMemory`.

## 5. Dashboards

`grafana/build_dashboards.py` genera los tres tableros. El job `grafana-dashboards` del pipeline comprueba que el JSON publicado coincida con lo que produce el generador.

**SD6 · Nuevo vs legado.** Responde quién hizo el trabajo:

- **OCR:** documentos terminados en el servicio nuevo frente al legado (`ocr.processing.completed` por `backend`), fallbacks, fallas y el ciclo de vida de cada documento.
- **Búsqueda:** consultas en search-service frente a Tantivy, fallidas, p50 y p95, y el detalle por operación.
- **CPU:** servicios nuevos frente al monolito.

![Figura 1. Nuevo vs legado: un documento OCR completo en el servicio nuevo (selected, started, materialized, completed) y búsquedas en search-service, con las 4 fallas del simulacro](images/lab09/fig1-nuevo-vs-legado.jpg)

*Figura 1. Nuevo vs legado.*

**SD6 · OCR, Search y sistema.** Muestra el estado y el tiempo de respuesta de cada servicio, la CPU, la memoria y los errores en logs, separados en OCR, Search y todo el sistema.

![Figura 2. El simulacro visto en el tablero de sistema: el health check de search-api sube a 5 s, su disponibilidad cae al 60 % y la memoria de Elasticsearch llega a cero hasta que se recupera](images/lab09/fig2-sistema-incidente.jpg)

*Figura 2. OCR, Search y sistema durante el simulacro.*

**SD6 · Rastreo por correlation_id.** Muestra **una línea por petición**: el evento con el que Paperless la registra, con un máximo de 200 líneas. Cada `correlation_id` es un enlace "Rastrear petición" que abre Explore con todas las líneas de esa petición en todos los servicios.

![Figura 3. Tablero de rastreo: una línea por búsqueda u OCR, cada una con su correlation_id resaltado como enlace](images/lab09/fig3-rastreo.jpg)

*Figura 3. Rastreo por correlation_id.*

![Figura 4. Explore abierto desde "Rastrear petición": la misma búsqueda en Paperless, la ACL y search-api](images/lab09/fig4-explore-recorrido.jpg)

*Figura 4. Recorrido completo de una petición.*

**Por qué se congelaba este tablero, y cómo se resolvió.** La pestaña del navegador se quedaba congelada. Se reprodujo con casos de control y se encontraron tres causas:

1. **Un filtro de texto libre.** Un tablero con una variable `textbox` congela la pestaña en Grafana 12.0.0 y 12.1.1, incluso sin datos. Ningún tablero usa ya ese tipo de variable.
2. **Grafana se rastreaba a sí mismo.** Grafana registra sus propias consultas, y esas consultas incluyen el ID buscado. Ahora las consultas de rastreo excluyen el proyecto de observabilidad.
3. **Demasiado volumen.** Cuando la ACL y search-api empezaron a escribir el ID en cada línea, el panel de líneas crudas recibía 874 líneas (786 KiB) en 30 minutos. Ahora lista solo un evento por petición: **14 líneas, 1,7 KiB**.

Además, Chrome agrupa las pestañas del mismo origen en un solo proceso. Por eso una pestaña congelada también bloqueaba las nuevas, hasta reiniciar el navegador.

## 6. Depuración: simulacro de caída de Search

El informe completo está en `ocr-service/docs/troubleshooting.md`, y la línea de tiempo cruda en `images/lab09/incident-timeline.txt`.

| Hora (UTC) | Qué pasó |
| --- | --- |
| 11:38:12 | Búsquedas OK. **Se detiene Elasticsearch** |
| 11:38:51 | Toda búsqueda responde 503 después de esperar 5 s |
| 11:39:41 | Prometheus marca `search-api` como caído y dispara la alerta **`ServiceDown`**. Loki muestra 4 eventos `outcome: failed` |
| 11:39:41 | Siguiendo el `correlation_id`, Paperless registró `ReadTimeout` y search-api registró "Search engine is unavailable" |
| 11:40:18 | Arreglo: se inicia Elasticsearch y queda sano |
| 11:40:49 | Búsquedas OK, sin servicios caídos |

- **Causa:** el motor de búsqueda no estaba disponible.
- **Diagnóstico:** primero el síntoma en *Nuevo vs legado*, después el componente en *Sistema* y al final la causa en los logs de search-api.
- **Solución:** levantar el motor. `up.sh` solo arranca lo que falta.

**Hallazgos:**

1. Con el motor caído, cada usuario espera 5 s antes de recibir el 503. Search debería fallar rápido.
2. La ACL y search-api no registraban el `correlation_id`, así que el rastro se cortaba en Paperless. **Ya está corregido** (sección 3).
3. Sin el evento nuevo de búsqueda, esta caída no se habría visto en los tableros.
4. La alerta tarda entre 1 y 1,5 min en dispararse.
