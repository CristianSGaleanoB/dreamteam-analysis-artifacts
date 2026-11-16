# Evidencias del laboratorio 7: procedencia

Este directorio contiene la evidencia de las Actividades #1 y #2 del laboratorio 7 (documento: [lab07-dreamTeam.md](../../lab07-dreamTeam.md)).

## Regla

Todo archivo de esta carpeta es **original**: salida real de un comando o captura real de una aplicación en ejecución. No hay imágenes simuladas, generadas, compuestas ni editadas. Los registros solo se modificaron para sustituir rutas y nombres de usuario locales por marcadores (`<home>`, `<winhome>`, `<workspace>`) y para añadir un encabezado de reproducibilidad. No se guardó ninguna contraseña, token ni documento privado. Las instancias usadas eran desechables y con datos sintéticos.

Código probado en todos los casos: repositorio `paperless-ngx`, rama `sprint-1`, commit base `1397ba0f55e2b9a57360f3a4b5a12dba9a1a9a44`, más los archivos de prueba nuevos, que se ejecutaron antes de hacer commit y que ahora están en la rama `lab-7-integration-test` (commits `4677424`, `732cd89`, `a9b66b3` y `ba3bd16`). Fecha de toda la evidencia: 15 de noviembre de 2026. Excepciones en los encabezados de los registros: `logs/09` se ejecutó sobre `a9b66b3` (rama `lab-7`, nombre anterior de `lab-7-integration-test`, con el archivo de pruebas de broker aún sin commit) y `logs/11` indica la rama `lab-7-integration-test` con base `1397ba0`.

## Capturas de pantalla (22)

Tomadas por Playwright (`page.screenshot`, opción `screenshot: 'on'` de `src-ui/playwright.integration.config.ts`) con Chrome Headless Shell 151.0.7922.34, de la aplicación Angular real (`ng serve --configuration=e2e`, Node 22.23.5) conectada al backend Django real y desechable (`src-ui/e2e/backend.py`, puerto 8001). Cada captura se copió sin cambios desde `src-ui/test-results/` al terminar la prueba indicada.

| Archivo | Prueba que la generó | Qué muestra | SHA-256 |
| --- | --- | --- | --- |
| `01-e2e-real-document-list-200.png` | E2E-01 | Listado de 61 documentos tras `GET /api/documents/` con respuesta 200. | `3b3cc69e975bb3b7b85f4689c6c613441d7b2ea24394061549470b402fcd5b3a` |
| `02-e2e-real-document-detail-200.png` | E2E-02 | Pantalla de detalle tras `GET /api/documents/1/` con respuesta 200. | `8c710452f82f4139f1993a5fdc9f4f19ca773b8c19dbdd1867bf4cc9ccc825ba` |
| `03-e2e-real-tags-delete-dialog.png` | E2E-05 | Aviso "Successfully created tag" (201) y diálogo de confirmación de borrado que dispara el `DELETE` (204). | `4b87a26cea4c3b7bef01c28a2e59e34ddc84efaa371f9895874a4a451e60d7a6` |
| `04-paperless-login.png` | Playwright y Chromium (una sola ejecución) | Inicio de sesión en el Paperless real del stack local (la contraseña se ve enmascarada). | `3b1871f5cab3a5e27b8e1f747f7ca992d3ee02c752fc13634d61ad9f2c2006a9` |
| `05-paperless-dashboard.png` | Playwright y Chromium (una sola ejecución) | Panel inicial de Paperless tras iniciar sesión. | `f76c1b3ec6ec9c0fa423374ee2d5b9bdfbf0d6c46c73107fbc84e7151ad0c400` |
| `06-paperless-documents.png` | Playwright y Chromium (una sola ejecución) | Listado de documentos del stack local. | `8a6741f9db26ac3ea6c61fed9d4d98b0bbb05c6e74b49e1c8745b3a9a2a0d871` |
| `07-paperless-document-ocr-detail.png` | Playwright y Chromium (una sola ejecución) | Detalle del documento 3, procesado por el servicio OCR. | `b86cbb87c543d0862f2514245c77ebe778365b9152d8e432307f46bd27738218` |
| `08-paperless-openapi-schema.png` | Playwright y Chromium (una sola ejecución) | Documentación OpenAPI (Swagger UI) servida por Paperless. | `da56cf3bb8ffd619f07cf8e30c43bd4fcfe4648bb42597da9e6003db01c4c81e` |
| `09-paperless-api-documents-json.png` | Playwright y Chromium (una sola ejecución) | Respuesta JSON de `GET /api/documents/?format=json` en el navegador. | `7ea2584fd73660c412667b193f24ab0292761a0ae498717b19ec09db00bbc933` |
| `10-paperless-document-ocr-content.png` | Playwright y Chromium (una sola ejecución) | Pestaña de contenido del documento 3 con el texto extraído por el OCR. | `1490ae99e03e5063c2b8752ee6dc45cf25309ba1290d14369ccf9ac043f27de0` |
| `11-paperless-document-ocr-content-2.png` | Playwright y Chromium (una sola ejecución) | Pestaña de contenido del documento 4 con el texto extraído por el OCR. | `c9ce81a09e98df50b8d75c6ee540112f841d5770eac24c552842f33a74897339` |
| `12-playwright-html-report.png` | Playwright y Chromium (una sola ejecución) | Informe HTML real de Playwright: 5 pruebas aprobadas de interfaz y backend reales. | `ec492eddc181d086e7eea8aad492a9ce59ad88e94a51dc2fddc24fb93b19270e` |
| `13-docker-desktop-flujo-ocr-logs.png` | Captura de pantalla tomada por el equipo | Captura de pantalla de Docker Desktop con los registros del stack durante la carga de un documento (la cabecera muestra la ruta del proyecto). | `453d11a250c36838220c7e4e12de0c23ca3e35d04b458431faea743304bc546b` |
| `14-paperless-carga-ui-ocr.png` | Captura de pantalla tomada por el equipo | Captura de pantalla del navegador con Paperless tras cargar un documento por la interfaz (el navegador muestra pestañas y marcadores). | `2d5bcf4be6bebf6a003a72704062987dc285e0a3a00af599b3e5c150efedce66` |
| `15-terminal-http-contract.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pytest documents/tests/test_api_frontend_backend_contract.py -v` | Terminal (WSL2): las 19 pruebas de la suite HTTP con validación de esquema en `PASSED`; resumen `19 passed in 23.50s`. | `90825ca60d3884a2194e6e06b7074e614cf067a584461197329ab08e1ce6e2ed` |
| `16-terminal-angular.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pnpm exec jest --coverage=false --verbose src/app/services/upload-documents` | Terminal (Windows): 2 suites y 11 pruebas del cliente Angular aprobadas, con respuestas simuladas. | `c2fd4562e8596ae9ba857543dfad655c5b1a3a57f5673cf20dbd34977df20c8c` |
| `17-terminal-broker-real.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pytest documents/tests/test_ocr_real_broker_lab7.py -v` | Terminal (WSL2 y Docker): BR-01 a BR-07 en `PASSED` contra el broker Valkey real. La captura no incluye la línea final de resumen. | `b64a7f7a62ca2ec4e2b9d10da878a3ac67bc7f1a8b84be2680d94987fdda846e` |
| `18-terminal-acl-dotnet.png` | Captura de pantalla de terminal tomada por el equipo con el comando `dotnet test tests/PaperlessAcl.Tests/PaperlessAcl.Tests.csproj --filter "FullyQualifiedName!~Integration"` | Terminal (contenedor Linux .NET SDK 10): `Passed! - Failed: 0, Passed: 330, Skipped: 0, Total: 330`. Solo se ve el final de la salida. | `70340f3ec75b161aedc44c5cfca6522a533d9aba8d2a5a6ac02ca8ca0cc75f62` |
| `19-terminal-migracion.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pytest documents/tests/test_ocr_data_migration_rehearsal.py -v` | Terminal (WSL2): las 5 pruebas del ensayo de migración en `PASSED`. La captura no incluye la línea final de resumen y deja ver parte del texto del guion que la lanzó. | `925a68eba44c2714e7e7bc2ba0da69b0cb13ecc43f4ba9c18c21df8e86afef6a` |
| `20-terminal-stack-docker.png` | Captura de pantalla de terminal tomada por el equipo con el comando `docker ps --filter "label=com.docker.compose.project=sd6-ocr-local"` | Terminal: los nueve contenedores del stack en ejecución (`acl`, `django`, `ocr-service`, `ocr-db`, `keycloak`, `django-db`, `g5-broker`, `postgres`, `legacy-broker`). | `49b24db7893f2cb27331e84cff65f35480d6bebb8f63438acaf4bbe36c4b1569` |
| `21-terminal-e2e-real.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pnpm exec playwright test --config playwright.integration.config.ts` | Terminal (Windows, con el backend desechable en WSL): E2E-01 a E2E-05 aprobadas con el código HTTP de cada llamada; resumen `5 passed (1.7m)`, que incluye el arranque de Angular. | `a039648c116dc6cf15cdef32571105ea7ce7930aa0a26d9bf24b0ce33b973c44` |
| `22-terminal-acl-sin-broker.png` | Captura de pantalla de terminal tomada por el equipo con el comando `pytest <6 archivos test_ocr_*> -m "not live" -q` | Terminal (WSL2): `448 passed, 14 skipped in 97.34s` del primer grupo de pruebas de la ACL sin broker en vivo. La captura se tomó mientras empezaba el segundo grupo, por lo que no incluye su resultado (64 aprobadas, registro `logs/05`). | `bef22d1901ed79e2c2bcbd51bd7deef91e79a68d7204940ee37c60c1d293f85f` |

Se descartó una captura de E2E-03 (documento inexistente) porque la interfaz solo muestra un formulario vacío y no aporta evidencia del 404; la evidencia de ese caso es el registro 03.

## Registros de texto (`logs/`)

Cada registro es la salida real del comando indicado en su encabezado. Excepción declarada: en `logs/11-acl-dotnet-tests.log` el listado de pruebas por clase se compiló a mano a partir de la salida de `dotnet test --list-tests` y así lo indica el propio registro.

| Archivo | Comando y entorno | Qué contiene | SHA-256 |
| --- | --- | --- | --- |
| `logs/01-backend-http-contract.log` | `pytest documents/tests/test_api_frontend_backend_contract.py -v` (WSL2, Python 3.12.16) | 19 pasaron | `bc650ce492b57c82aeb551e4d741a739000720944d268b0a571b827e669e61d4` |
| `logs/http-exchanges.jsonl` | Generado por esa misma ejecución con `LAB7_EVIDENCE_FILE` | Solicitudes y respuestas sintéticas (una por línea) | `2ec84119f32ce148a2e1615881b2b4a62dd8dad1b3657f0979272a15caa66524` |
| `logs/02-angular-simulated.log` | `pnpm exec jest --coverage=false --verbose src/app/services/upload-documents` (Windows) | 11 pasaron, respuestas simuladas | `c181fc731c3b39d71eb2963703c47623e2bd3a2fc20071db3bb7773e0aa1730c` |
| `logs/03-e2e-real-stack.log` | `pnpm exec playwright test --config playwright.integration.config.ts` | 5 pasaron, frontend y backend reales | `6b4a79ec5590df81bb557f924498e86d4e37b4e3cfe11a2b8abb3c9ddfda8c98` |
| `logs/04-acl-non-live.log` | `pytest <6 archivos test_ocr_*> -m "not live" -v` | 448 pasaron, 14 omitidas | `d37088e4d6a6e65023025c5920ce61d2ecbab2168845319fa77d2fd64643bb4f` |
| `logs/05-acl-application-non-live.log` | `pytest <3 archivos test_ocr_*application*> -m "not live" -v` | 64 pasaron, 8 deseleccionadas | `3b2d99153ebc8b4187917cf09ec4e91e439888531d57ac43736ffa62c32b530f` |
| `logs/06-upload-500-unpaper.txt` | Intento manual con `curl` contra el backend desechable | Extracto saneado del 500 por falta de `unpaper` (no es una prueba superada) | `3ed46f9a37c0fac8237cace377db3c6147a9e8114f610d028c4ed3f18821968a` |
| `logs/07-activity2-rehearsal.log` | `pytest documents/tests/test_ocr_data_migration_rehearsal.py -v` | Actividad 2: 5 pasaron | `536e72c11fe547c15f8f1302fd07e0a2c1e909fbcbf4fac0cddf527e637cf64b` |
| `logs/08-acl-wide-non-live.log` | `pytest documents/tests paperless/tests/ocr_contracts -m "not live" -k ocr -q` | 1641 pasaron, 14 omitidas, 1 fallida (explicada en la sección 5.3) | `d2182b71543c792b724b302561ba0b198c2c2399111ef61f18fb182aa3ad74f5` |
| `logs/09-acl-real-valkey-broker.log` | `pytest documents/tests/test_ocr_real_broker_lab7.py -v` (WSL2 y Docker, Valkey 9 con TLS) | Actividad 1.2: 7 pasaron contra un broker real; el servicio OCR se simula | `53811940d557f5af75b0d8d64131375f6eee7c2eceb35b88650c3a6e03e915dc` |
| `logs/10-docker-stack-state.txt` | `docker ps`, `docker inspect` (solo banderas) y `docker logs` (una línea) sobre el stack `sd6-ocr-local` | Estado real: las nueve piezas arriba, ACL con G5 activo y servicio OCR en ejecución sin errores; carga por la API procesada por el parser legado con la imagen anterior | `2ab4852d807552085f1050b824e96da15782925232fae67e174aaed205433a00` |
| `logs/11-acl-dotnet-tests.log` | `dotnet test tests/PaperlessAcl.Tests/PaperlessAcl.Tests.csproj --filter "FullyQualifiedName!~Integration"` (contenedor Linux .NET SDK 10) | Actividad 1.2: 330 de 330 pasaron (mapeo, contrato, duplicados, fallas) | `2d400c264e7b4dcebddc158613bc6767fab69ad92ac003f76b4f3ed581f211bf` |
| `logs/12-ocr-e2e-flow-state.txt` | `docker image inspect` y consultas `manage.py shell` sobre los modelos `ocr_*` de Paperless | Estado del flujo real Paperless, ACL y servicio OCR: estados y conteos | `ff5c5ac40c502e5ff8eb6443eaebed0ccabb8080976b3c64abd2bbc23f503b67` |

Los SHA-256 permiten comprobar que un archivo no cambió desde que se documentó. Si se vuelve a ejecutar una prueba y se regenera el archivo, el hash cambia y debe actualizarse aquí.

## Cómo obtener una captura de terminal original

Las capturas de terminal (15 a 22) se tomaron el 15 de noviembre de 2026 ejecutando cada comando en una terminal real y capturándola con la herramienta del sistema operativo (Win + Mayús + S en Windows), como recorte rectangular de la ventana y sin editarla. Cada una se registra aquí con su archivo, comando, fecha y SHA-256 (`Get-FileHash <archivo> -Algorithm SHA256`).

## Cómo repetir las ejecuciones

Los comandos, el entorno y los requisitos están en las secciones 4.5, 5.3 y 7.5 de [lab07-dreamTeam.md](../../lab07-dreamTeam.md).
