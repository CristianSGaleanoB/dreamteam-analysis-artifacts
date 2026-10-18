# Laboratorio 3: prueba de concepto de ACL para OCR

Este directorio contiene la evidencia ejecutable del Laboratorio 3. Incluye solo implementación y pruebas; la narrativa del equipo permanece en [`labs/lab03-dreamTeam.md`](../../labs/lab03-dreamTeam.md).

## Organización de colaboración

Los directorios ya están preparados; cada responsable agrega su primer archivo versionable en el directorio asignado:

```text
pocs/lab03/
├── ocr-acl/       # P2: implementación, configuración y pruebas ejecutables de ACL
└── evidence/      # P3: salidas reproducibles, capturas y hallazgos
```

Los contratos formales no pertenecen a una PoC desechable: P1 define y publica su ubicación acordada, y P2 agrega los ejemplos de eventos/autenticación que consume la PoC. P4 no tiene código ejecutable en este directorio; enlaza el comportamiento verificado, riesgos, condiciones de rollback y métricas de éxito desde el documento principal del laboratorio.

## Acuerdo de trabajo

1. P1 publica o actualiza el contrato antes de que P2 cambie el comportamiento de la ACL.
2. P2 mantiene la PoC autocontenida, documenta el comando de ejecución y agrega pruebas automatizadas.
3. P3 registra solo evidencia reproducible: comando, entrada, resultado esperado, resultado real y fecha.
4. P4 usa la evidencia para actualizar los hitos de migración; no duplica evidencia de implementación.

## Evidencia mínima de la PoC

- Una solicitud desde el adaptador que mira al monolito llega al mock/servicio OCR.
- La respuesta cumple el contrato versionado y puede traducirse a la estructura legado.
- Un caso de fallo demuestra el manejo de timeout o servicio no disponible.
- Se incluyen las pruebas y el comando exacto para ejecutarlas.
