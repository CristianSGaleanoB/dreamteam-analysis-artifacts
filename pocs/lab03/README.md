# Laboratorio 3: Prueba de Concepto de ACL para OCR

Este directorio contiene la evidencia ejecutable del Laboratorio 3. Incluye la implementación y pruebas de la PoC del Anti-Corruption Layer (ACL); la narrativa del equipo permanece en [`labs/lab03-dreamTeam.md`](../../labs/lab03-dreamTeam.md).

## Organización de Colaboración

```text
pocs/lab03/
├── ocr-acl/       # P2: Implementación modular en C# (.NET 10), configuración y pruebas ejecutables de ACL
└── evidence/      # P3: Salidas reproducibles, capturas y evidencias de ejecución
```

## Estado de la PoC (P2)
* **Solución:** `PaperlessAcl.sln` (.NET 10 SDK).
* **Módulos implementados:**
  * `PaperlessAcl.Abstractions`: Primitivas de eventos (`EventEnvelope<T>`), almacén de idempotencia (`IJobStore`) y patrón `AclResult<T>`.
  * `PaperlessAcl.Ocr`: Adaptador `OcrAclAdapter`, traducción de modelos legados a contratos versionados v1 (`DocumentReceived`, `OcrCompleted`).
  * `PaperlessAcl.Search`: Módulo base y extensible preparado para el Search ACL en la Fase 2 en la misma solución.
  * `PaperlessAcl.Ocr.Mock`: Mock configurable del microservicio OCR con control de latencia y errores.
  * `PaperlessAcl.Tests`: Suite xUnit con 5 pruebas automatizadas pasando con éxito.

## Ejecución Rápida
```bash
cd pocs/lab03/ocr-acl
dotnet test --logger "console;verbosity=detailed"
```

La evidencia reproducible se encuentra guardada en [`evidence/test-execution.log`](evidence/test-execution.log).
