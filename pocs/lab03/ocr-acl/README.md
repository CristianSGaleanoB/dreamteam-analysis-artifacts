# Anti-Corruption Layer (ACL) PoC - Paperless-ngx Modernization

Prueba de Concepto (PoC) implementada en **C# (.NET 10)** que formaliza la capa de aislamiento (ACL) entre el monolito Paperless-ngx y el microservicio OCR (representado por un Mock en esta fase).

Diseñada con una arquitectura modular y extensible que soporta el módulo de **OCR** actual y deja preparada la estructura para el futuro módulo de **Búsqueda (Search)** en la Fase 2, compartiendo la misma solución empresarial.

---

## 🏛 Estructura de la Solución

```text
ocr-acl/
├── PaperlessAcl.sln
├── src/
│   ├── PaperlessAcl.Abstractions/   # Contratos comunes (IJobStore, EventEnvelope<T>, AclResult<T>)
│   ├── PaperlessAcl.Ocr/            # Modelos legados, contratos versionados v1 y OcrAclAdapter
│   ├── PaperlessAcl.Search/         # [Fase 2] Estructura base para Search ACL
│   └── PaperlessAcl.Ocr.Mock/       # Mock configurable del microservicio OCR
└── tests/
    └── PaperlessAcl.Tests/          # Suite automatizada xUnit (5 pruebas)
```

---

## 🚀 Requisitos y Ejecución

### Prerrequisitos
* [.NET 10 SDK](https://dotnet.microsoft.com/) instalado en el sistema (`dotnet --version` >= 10.0.100).

### Compilación
```bash
cd analysis-artifacts/pocs/lab03/ocr-acl
dotnet build
```

### Ejecución de Pruebas Automatizadas
```bash
dotnet test --logger "console;verbosity=detailed"
```

### Generación de Evidencia reproducible
```bash
dotnet test --logger "console;verbosity=detailed" > ../evidence/test-execution.log 2>&1
```

---

## 🧪 Casos de Prueba Verificados (Rúbrica de Evaluación)

1. **Camino Feliz (`HappyPathTests`):**
   * El monolito envía un `LegacyConsumableDocument` y `LegacyOcrConfig`.
   * La ACL normaliza opciones (ej. `skip_noarchive` -> `auto`), asigna `jobId` e idempotencia, y despacha `DocumentReceived` v1.
   * El mock simula la extracción y emite `OcrCompleted` v1.
   * La ACL traduce el resultado a `LegacyDocumentResult` con texto, archivo y estado exitoso.

2. **Resiliencia y Timeouts (`FailureAndTimeoutTests`):**
   * **Timeout:** El mock simula latencia superior al timeout; la ACL ejecuta reintentos acotados y devuelve un fallo controlado `TIMEOUT` sin crashear el worker.
   * **Servicio No Disponible:** El mock simula error 503; la ACL reintenta y emite `SERVICE_UNAVAILABLE`.

3. **Idempotencia y Duplicados (`IdempotencyAndDuplicationTests`):**
   * Simula la llegada de eventos `OcrCompleted` duplicados con el mismo `jobId`.
   * La ACL detecta el estado previo y rechaza el duplicado con `DUPLICATE_EVENT`, preservando el estado legítimo del documento.

4. **Extensibilidad (`SearchAclExtensibilityTests`):**
   * Demuestra la coexistencia del adaptador `SearchAclAdapterStub` en el mismo proyecto, cumpliendo con la directiva docente para la Fase 2.
