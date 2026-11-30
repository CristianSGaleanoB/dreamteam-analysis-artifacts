# Laboratorio 9 - Parte 1: CI/CD con contenedores

**Documento principal:** [lab09-dreamTeam.md](lab09-dreamTeam.md)
**Actividad:** #1 - CI/CD con contenedores
**Revisor:** _pendiente_

## 1. Analogía y alcance

El pipeline es el **control de calidad de una farmacia**: ningún medicamento (imagen Docker) sale al estante (registro) sin pasar antes por todas las pruebas. Si una prueba falla, el lote se detiene.

La actividad pide:

- la carpeta `prototype/ci-cd/`;
- un workflow con build, pruebas y push de imágenes;
- `docker-compose.override.yml`;
- scripts de inicialización y healthcheck;
- pruebas de contrato o E2E dentro del pipeline;
- reglas de fallo.

## 2. Pipeline

`ocr-service/.gitlab-ci.yml` incluye `prototype/ci-cd/gitlab-ci.yml`. Etapas: `restore → build → test → docker`.

| Etapa | Job | Qué prueba |
| --- | --- | --- |
| build | `build` | La solución compila en Release |
| test | `test` | Todas las pruebas, como usuario no root |
| test | `ocr-contracts` | **Pruebas de contrato** de eventos y arranque de la API |
| test | `observability-compose` | El stack de observabilidad y su override son Compose válido |
| test | `prometheus-config` | `promtool` acepta la configuración y las 3 alertas |
| test | `grafana-dashboards` | Cada dashboard es JSON válido y coincide con su generador (`build_dashboards.py --check`) |
| test | `deploy-scripts` | `shellcheck` sobre los scripts de despliegue |
| docker | `docker-build` | La imagen se construye |
| docker | `image-publish` | **Push** a `$CI_REGISTRY_IMAGE/ocr-service:<sha>` y `:latest` |

**Reglas de fallo:**

1. Ningún job tiene `allow_failure`, así que un job rojo deja el pipeline rojo.
2. `image-publish` tiene `needs: [test, ocr-contracts, azure-offline-components]`: si una prueba falla, no se publica ninguna imagen.
3. Solo se publica desde la rama por defecto. Los MR construyen y prueban, pero no publican.
4. Se recomienda activar "Pipelines must succeed" en GitLab, para que un pipeline rojo bloquee el merge.

## 3. Scripts y override

- **`prototype/ci-cd/scripts/deploy-all.sh`.** Encadena en un solo comando los pasos documentados:
  1. OCR, Search y observabilidad;
  2. Paperless integrado;
  3. el frontend;
  4. el healthcheck.

  En un arranque en frío, Compose `--wait` puede rendirse mientras Keycloak, Elasticsearch o Paperless todavía están iniciando. La primera versión del script repetía el `up`, pero ese `up` recrea los contenedores: reiniciaba la inicialización lenta desde cero y dejaba contenedores duplicados. Ahora el script **espera** con `status.sh` hasta que los servicios estén sanos, con tiempo máximo, y repite el `up` como máximo una vez. Si se rinde, muestra el diagnóstico de `status.sh`. El healthcheck final espera de la misma forma.
- **`prototype/ci-cd/scripts/healthcheck.sh`.** Revisa el frontend, la API de Paperless, Grafana y Prometheus, y le pregunta a Prometheus por los servicios internos. Su código de salida es el número de fallas, así que sirve como compuerta en cualquier script o job.
- **`prototype/ci-cd/docker-compose.override.yml`.** Es la política local: los servicios de observabilidad se reinician solos si Docker Desktop se reinicia, y llevan etiquetas `com.sd6.*`.

**Pruebas de contrato y E2E.** Las de contrato corren en el pipeline (`ocr-contracts`). La prueba E2E necesita los cuatro repositorios y un daemon Docker, así que se ejecuta localmente después de `deploy-all.sh`:

- 18/18 por la API que usa el frontend: login, subida, OCR, búsqueda, resaltado, autocompletado, similares y vistas guardadas.
- Un recorrido con 18 archivos de nombres y formatos difíciles.

## 4. Estado del pipeline en GitLab

Al abrir los MR, todos los jobs terminaron con `ci_quota_exceeded`: el grupo se había quedado sin minutos de CI compartidos, sin que hubiera un problema de código. Para no depender de esa cuota, se registró un **runner propio del grupo**:

- nombre `sd6-local-runner (Docker Desktop, WSL)`;
- ejecutor Docker;
- hasta 4 jobs a la vez;
- reutiliza las imágenes ya descargadas.

El grupo también tiene otro runner, `aggron-group-runner`, y los jobs se reparten entre los dos.

| Repositorio | Pipeline | Jobs | Resultado |
| --- | --- | --- | --- |
| ocr-service (MR !17) | 3133112083 | 10: restore, build, test, ocr-contracts, azure-offline-components, observability-compose, prometheus-config, grafana-dashboards, deploy-scripts, docker-build | ✅ 10/10 |
| paperless-ngx (MR !16) | 3133049314 | 2: lint, backend-smoke | ✅ 2/2 |
| search-service (MR !15) | 3132531113 | 4: restore, build, test, docker-build | ✅ 4/4 |

`image-publish` no aparece porque solo corre en la rama por defecto, después del merge.

**Pendiente:** captura de pantalla de los pipelines en GitLab.
