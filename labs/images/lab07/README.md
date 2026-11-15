# Evidencias del laboratorio 7: procedencia

Este directorio contiene la evidencia de las Actividades #1 y #2 del laboratorio 7 (documento: [lab07-dreamTeam.md](../../lab07-dreamTeam.md)).

## Regla

Todo archivo de esta carpeta es **original**: salida real de un comando o captura real de una aplicación en ejecución. No hay imágenes simuladas, generadas, compuestas ni editadas. Los registros solo se modificaron para sustituir rutas y nombres de usuario locales por marcadores (`<home>`, `<winhome>`, `<workspace>`) y para añadir un encabezado de reproducibilidad. No se guardó ninguna contraseña, token ni documento privado. Las instancias usadas eran desechables y con datos sintéticos.

Código probado en todos los casos: repositorio `paperless-ngx`, rama `sprint-1`, commit base `1397ba0f55e2b9a57360f3a4b5a12dba9a1a9a44`, más los archivos de prueba nuevos, que se ejecutaron antes de hacer commit y que ahora están en la rama `lab-7-integration-test` (commits `4677424`, `732cd89`, `a9b66b3` y `ba3bd16`). Fecha de toda la evidencia: 15 de noviembre de 2026.

## Capturas de pantalla (3)

Tomadas por Playwright (`page.screenshot`, opción `screenshot: 'on'` de `src-ui/playwright.integration.config.ts`) con Chrome Headless Shell 151.0.7922.34, de la aplicación Angular real (`ng serve --configuration=e2e`, Node 22.23.5) conectada al backend Django real y desechable (`src-ui/e2e/backend.py`, puerto 8001). Cada captura se copió sin cambios desde `src-ui/test-results/` al terminar la prueba indicada.

| Archivo | Prueba que la generó | Qué muestra | SHA-256 |
| --- | --- | --- | --- |
| `01-e2e-real-document-list-200.png` | E2E-01 | Listado de 61 documentos tras `GET /api/documents/` con respuesta 200. | `3b3cc69e975bb3b7b85f4689c6c613441d7b2ea24394061549470b402fcd5b3a` |
| `02-e2e-real-document-detail-200.png` | E2E-02 | Pantalla de detalle tras `GET /api/documents/1/` con respuesta 200. | `8c710452f82f4139f1993a5fdc9f4f19ca773b8c19dbdd1867bf4cc9ccc825ba` |
| `03-e2e-real-tags-delete-dialog.png` | E2E-05 | Aviso "Successfully created tag" (201) y diálogo de confirmación de borrado que dispara el `DELETE` (204). | `4b87a26cea4c3b7bef01c28a2e59e34ddc84efaa371f9895874a4a451e60d7a6` |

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
| `logs/10-docker-stack-state.txt` | `docker ps`, `docker inspect` (solo banderas) y `docker logs` (una línea) sobre el stack `sd6-ocr-local` | Estado real: las nueve piezas arriba, ACL con G5 activo y servicio OCR en ejecución sin errores; la imagen de Paperless no tiene el código de integración | `2ab4852d807552085f1050b824e96da15782925232fae67e174aaed205433a00` |
| `logs/11-acl-dotnet-tests.log` | `dotnet test tests/PaperlessAcl.Tests/PaperlessAcl.Tests.csproj --filter "FullyQualifiedName!~Integration"` (contenedor Linux .NET SDK 10) | Actividad 1.2: 330 de 330 pasaron (mapeo, contrato, duplicados, fallas) | `2d400c264e7b4dcebddc158613bc6767fab69ad92ac003f76b4f3ed581f211bf` |

Los SHA-256 permiten comprobar que un archivo no cambió desde que se documentó. Si se vuelve a ejecutar una prueba y se regenera el archivo, el hash cambia y debe actualizarse aquí.

## Cómo obtener una captura de terminal original

Ninguna evidencia de esta carpeta es una captura de terminal. Si el PDF final necesita una, ejecutar el comando de la tabla en una terminal real y capturarla con la herramienta del sistema operativo (por ejemplo, Win + Mayús + S en Windows), sin editarla, y registrar aquí el archivo, el comando, la fecha y su SHA-256 con `Get-FileHash <archivo> -Algorithm SHA256`.

## Cómo repetir las ejecuciones

Los comandos, el entorno y los requisitos están en las secciones 4.5, 5.3 y 7.5 de [lab07-dreamTeam.md](../../lab07-dreamTeam.md).
