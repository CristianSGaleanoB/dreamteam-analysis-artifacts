# Software Development 6 - Laboratory 9

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)
**Institución:** Jala University
**Materia:** Software Development 6
**Documento:** CI/CD con contenedores, observabilidad y despliegue funcional
**Fecha:** 30 de noviembre, 2026

## 1. Contexto y alcance

Hasta el laboratorio 8 el equipo extrajo de Paperless-ngx los módulos de OCR y búsqueda, los conectó con una capa anticorrupción (ACL) y los probó por partes. Este laboratorio responde a una pregunta más práctica: con todo funcionando junto, **¿cómo sabemos qué está pasando adentro?**

La comparación que usamos en todo el informe es un **hospital**:

- el **pipeline** es el control de calidad antes de que un medicamento llegue al paciente;
- los **logs** son la historia clínica: todo lo que pasó, en orden;
- las **métricas** son el monitor de signos vitales: pulso (CPU), presión (memoria) y si el paciente responde (health check);
- el **trazado** es la pulsera con número de paciente, que permite seguirlo por cada área que visitó.

Además del enunciado, el equipo pidió que la observabilidad sirva para algo concreto: **saber si cada documento y cada búsqueda los atendió el servicio nuevo o el monolito legado**, y que todo se despliegue con los mismos comandos que ya usa el equipo, para que nadie tenga que configurar nada a mano.

## 2. Partes del informe

El informe está dividido en una parte por actividad, para que cada una tenga un revisor.

| Parte | Actividad | Qué contiene | Revisor |
| --- | --- | --- | --- |
| [Parte 1](lab09-a1-ci-cd.md) | #1 - CI/CD con contenedores | Pipeline, reglas de fallo, scripts, override, pruebas y estado en GitLab | _pendiente_ |
| [Parte 2](lab09-a2-observabilidad.md) | #2 - Observabilidad y monitoreo | Logs JSON, Loki, trazado, métricas, alertas, tableros y simulacro de caída | _pendiente_ |
| [Parte 3](lab09-a3-despliegue.md) | #3 - Despliegue funcional | `docs/deployment.md`, ruta expuesta, arranque reproducible y prueba del OCR | _pendiente_ |

**Criterios de evaluación y dónde se cubren:**

| Criterio | Qué exige el nivel más alto | Cobertura |
| --- | --- | --- |
| Pipeline CI/CD | Workflow completo y automatizado con build, pruebas y despliegue | Parte 1 |
| Logs y observabilidad | Logs estructurados, tracing y dashboards con métricas claras | Parte 2, secciones 2, 3 y 5 |
| Monitoreo y alertas | Prometheus y Grafana con gráficos de OCR y Search | Parte 2, secciones 4 y 5 |
| Troubleshooting | Informe detallado con diagnóstico y solución | Parte 2, sección 6, y `ocr-service/docs/troubleshooting.md` |
| Entrega y organización | Documento completo y repositorio ordenado | Este documento, `images/lab09/` |

## 3. Resumen

| Pieza | Resultado | Dónde |
| --- | --- | --- |
| Pipeline | En verde en el runner propio del grupo: ocr-service 10/10, paperless-ngx 2/2 y search-service 4/4 jobs | Parte 1, sección 4 |
| Despliegue en un comando | `deploy-all.sh` espera a que los servicios estén sanos en vez de recrearlos, sin contenedores duplicados | Parte 1, sección 3 |
| Stack de observabilidad (Prometheus, Grafana, Loki, Alloy, exportador de estadísticas Docker, blackbox) | Se levanta solo con `up.sh`, con 6 servicios | Parte 2, sección 1 |
| Logs centralizados | Logs de los 4 proyectos Compose en Loki, en JSON con `CorrelationId` en la ACL y search-api | Parte 2, sección 2 |
| Trazado | El mismo `correlation_id` aparece en Paperless, la ACL y search-api, a un clic desde el tablero | Parte 2, sección 3 |
| Métricas | CPU y memoria de 24 contenedores y health check de 6 servicios | Parte 2, sección 4 |
| Nuevo vs legado | OCR y búsquedas contados por destino: servicio nuevo o monolito | Parte 2, Figura 1 |
| Simulacro de error | Elasticsearch detenido, alerta `ServiceDown` disparada, causa encontrada en Loki y servicio recuperado en 2 min 37 s | Parte 2, sección 6 |
| Arranque de Paperless | De 5 a 7 minutos pasó a 50 s | Parte 3, sección 3 |
| Prueba del OCR | 37 de 47 frases. Fallan los acentos, porque el OCR nuevo solo tiene inglés | Parte 3, sección 4 |

## 4. Punto de partida

| Repositorio | Rama y MR | Uso en el laboratorio |
| --- | --- | --- |
| OCR (`ocr-service`) | `feature/lab09-observability`, MR !17 | Observabilidad, CI/CD, `deploy-all.sh`, `docs/`, `logs/` |
| Paperless-ngx (`paperless-ngx`) | `feature/lab09-search-backend-event`, MR !16 | Evento `search.backend.selected`, logs con correlación en la ACL y arranque rápido |
| Search (`search-service`) | `feature/lab09-json-logs`, MR !15 | Logs en JSON con correlación |
| Frontend (`frontend`) | `main` (MR !5 ya mergeado) | Resaltado de búsqueda y nombres largos, probados con este stack |

Los tres MR del laboratorio están listos para revisión, con sus pipelines en verde.

**Por qué en `ocr-service`.** El proyecto es *polyrepo*, y el despliegue integrado (redes, `deployment.py`, `up.sh`) vive en `ocr-service`. Ahí arranca la cadena de comandos que el equipo ya usa, así que poner la observabilidad en el mismo lugar hace que `up.sh` la levante sin pasos extra. Los otros repositorios solo reciben cambios pequeños, cada uno en su rama.

**Correcciones previas, ya mergeadas.** No forman parte de este laboratorio, pero se encontraron probando el stack integrado:

- ocr-service !16: la clave de paginación de Search no llegaba a `search-api`.
- frontend !5: no se mostraban los resaltados de búsqueda.
- paperless-ngx !15: el autocompletado sugería palabras sin tildes ("nino" en vez de "niño").

## 5. Limitaciones y pendientes

| Tema | Estado |
| --- | --- |
| Idiomas del OCR nuevo | Solo trae inglés. El legado traía español, alemán, francés e italiano. Fuera del alcance de este laboratorio (Parte 3, sección 4) |
| Búsqueda semántica | No existe en el servicio nuevo: corresponde a US-048 |
| Fallo lento de Search | Con el motor caído, cada búsqueda espera 5 s antes del 503 (Parte 2, sección 6) |
| OpenTelemetry (spans) | No incluido. El trazado se basa en IDs de correlación |
| Acceso al socket de Docker | Alloy y el exportador lo montan en solo lectura. Aceptable para desarrollo local, no para producción |
| Capturas del pipeline en GitLab | Pendientes. La evidencia actual son los IDs y resultados de los pipelines (Parte 1, sección 4) |

## 6. Reflexión

Medir cambió la conversación. Antes, "¿el servicio nuevo está funcionando?" se respondía con una prueba manual; ahora la respuesta está en un tablero, con números por destino. El simulacro mostró además que una observabilidad incompleta engaña: sin el evento de búsqueda, Search podía caerse sin que ningún panel lo notara, y el rastro se cortaba en la frontera con la ACL. Medir el sistema nos señaló qué le faltaba, y esas faltas se corrigieron en este mismo laboratorio. El mismo ejercicio sacó a la luz algo que ningún tablero mostraba: el OCR nuevo perdió los idiomas que tenía el legado.
