# AI-Guidelines.md

> Directrices de uso de IA en el Capstone de SD6 (Jala University), basadas en **Spec-Driven Development liviano** (estilo GitHub spec-kit).
> **Grupo:** _DreamTeam_
> **Versión:** 1.1 · **Última revisión:** _1 de Noviembre_

Este documento define **dónde, cómo y con qué límites** usamos IA en el proyecto de modernización de **Paperless-ngx** (extracción de los módulos de **OCR** y **Búsqueda** como microservicios). Adopta SDD liviano como marco de trabajo, dimensionado a nuestro equipo (4 a 5 personas) y a las 10 semanas del curso. La v1.0 adoptaba AI-DLC de AWS; el [spike US-012](https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/spikes/spike-us-012-ai-driven-development) y el [ADR US-013](https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/wikis/architecture/adrs/adr-us-013-ai-driven-development) registran el cambio: cuatro sprints sin producir ningún artefacto AI-DLC mostraron que su ceremonia no era operable por este equipo.

---

## 1. Principios

1. **La IA propone, el equipo decide.** La IA crea un plan, hace preguntas para entender el contexto e implementa **solo después de la validación humana**. Las decisiones críticas son siempre humanas.
2. **Responsabilidad humana.** Todo lo que entra al repositorio es responsabilidad de quien lo integra, sin importar quién lo generó.
3. **Aceleración, no reemplazo.** La IA amplifica la ingeniería; no elimina la necesidad de un diseño robusto. Nuestro rol es orquestar la arquitectura, validar la seguridad y curar el contexto.
4. **Contexto persistente y mínimo.** Planes, requisitos y decisiones viven como archivos en el repositorio (no en la memoria de un chat) y se entrega a la IA solo el contexto necesario.
5. **Transparencia y trazabilidad.** Declaramos cuándo y cómo se usó IA, y guardamos el rastro de las decisiones.
6. **Seguridad por defecto.** Nunca se comparten secretos, credenciales ni datos sensibles con herramientas de IA.

---

## 2. Marco de referencia: SDD liviano

### 2.1 Qué es y de dónde viene

Spec-Driven Development (SDD) es un enfoque donde el **spec vive en el repositorio** como documento durable por funcionalidad: problema, contrato, criterios de aceptación y plan. Cualquier agente de IA lo ejecuta; un humano aprueba cada etapa. A diferencia de AI-DLC (metodología de ciclo de vida completo, 33 etapas), SDD opera a nivel de funcionalidad, que es la escala correcta para un equipo de 4 personas (ver [análisis AI-DLC vs SDD](https://medium.com/@fabio.braga/the-ai-powered-sdlc-landscape-where-ai-dlc-fits-6135ae6f21f9) y [GitHub spec-kit](https://github.com/github/spec-kit)).

### 2.2 Conceptos que usamos

| Concepto SDD | Qué significa | Cómo lo aplicamos |
| --- | --- | --- |
| Spec en el repo | Problema, contrato, criterios y plan versionados por funcionalidad | Un archivo por unidad de trabajo (ej. `.agents/plans/`, ADRs, contratos JSON Schema) |
| Ciclo spec → plan → preguntas → validación → implementación | La IA no implementa sin spec y plan aprobados | Cada etapa termina con una **puerta de aprobación** registrada |
| Rebanadas pequeñas | Una unidad revisable por spec | Si el diff generado es grande, se divide antes de revisar |
| Trazabilidad | Registro de decisiones y progreso | Se versiona junto al código |

### 2.3 Cómo se conecta con el SDLC y el capstone

| SDLC (SD5/SD6) | SDD | En nuestro capstone |
| --- | --- | --- |
| Requisitos y análisis | Spec (problema, criterios) | Backlog del monolito Paperless-ngx; frontera de los módulos OCR y Búsqueda |
| Diseño | Spec (contrato, plan) + ADR | Diseño de microservicios, ACL, contratos de API y eventos |
| Implementación y pruebas | Implementación guiada por spec | Microservicios containerizados, pruebas unitarias y de integración |
| Despliegue y mantenimiento | Spec de infraestructura | CI/CD, observabilidad, despliegue en contenedores |

### 2.4 Qué conservamos de AI-DLC

AI-DLC queda como **catálogo opcional de perfiles** (Classic, Express, Bugfix, Refactor, Infrastructure, Security) que el equipo puede consultar, sin obligación de seguir sus 33 etapas ni sus ceremonias (Mob Elaboration/Construction, AI Steward rotativo). Lo que sí conservamos de la v1.0: puertas de aprobación humana, contexto en el repo, trazabilidad y todas las reglas de seguridad (secciones 6–8).

---

## 3. Herramientas seleccionadas

| Herramienta | Uso principal | Datos permitidos | Responsable |
| --- | --- | --- | --- |
| **opencode** | Agente CLI: análisis, generación de código, pruebas y documentación | Solo el repositorio del grupo | DreamTeam |
| **Gemini CLI** | Asistente CLI complementario: análisis del monolito, generación de código, pruebas y documentación | Solo el repositorio del grupo | DreamTeam |
| **Kilo Code** | Asistente integrado al IDE: edición, refactor, depuración y revisión asistida | Solo el repositorio del grupo | DreamTeam |

**Regla:** toda herramienta nueva se propone al grupo y se registra aquí **antes** de usarla con código del proyecto.

**Metodología agnóstica a la herramienta.** El flujo SDD (spec → plan → validación → implementación) funciona igual con cualquier agente; no hay un motor que instalar ni una herramienta obligatoria. Cada herramienta aprobada se registra arriba con su propósito y datos permitidos.

- Los specs y artefactos son archivos Markdown en el repositorio: cualquier herramienta puede leerlos como contexto.
- Las herramientas con distinto proveedor de modelo pueden tener políticas de datos diferentes: **antes de usar cada una, revisamos sus términos de privacidad** (algunos planes gratuitos pueden usar los datos para mejorar el producto). Aplican igualmente las reglas de la sección 6.1.
- **Pendiente:** registrar las herramientas en uso real que aún no están en la tabla (toda herramienta se registra **antes** de usarla con código del proyecto).

---

## 4. Mapeo del flujo del Capstone: dónde se usa la IA

Leyenda: 🟢 uso recomendado · 🟡 uso con supervisión reforzada · 🔴 no usar IA como autora

### 4.1 Planificación

| Actividad | IA | Etapa SDD | Validación humana |
| --- | --- | --- | --- |
| Convertir objetivos en requisitos e historias de usuario | 🟢 | Spec (problema, criterios) | El equipo valida y prioriza |
| Descomponer el trabajo en unidades (OCR, Búsqueda, ACL, IAM, CI/CD) | 🟡 | Spec (alcance) | El equipo aprueba fronteras y dependencias |
| Planificar entregas y riesgos | 🟡 | Plan | El equipo decide prioridades y estimaciones |
| Analizar el monolito Paperless-ngx y sus acoplamientos | 🟡 | Spec (contexto) | Contraste con el código real y la documentación oficial |
| Diseño de arquitectura, ACL y contratos (API/eventos) | 🟡 | Spec (contrato, plan) + ADR | Revisión conjunta + ADR firmado por 2 integrantes |
| Modelo de identidad y permisos (IAM, AuthN/AuthZ) | 🔴/🟡 | Decisión de diseño | Decide el responsable de seguridad; la IA solo explica o revisa |

### 4.2 Codificación

| Actividad | IA | Etapa SDD | Validación humana |
| --- | --- | --- | --- |
| Código repetitivo (DTOs, controladores, repositorios) | 🟢 | Implementación | Code review + pruebas |
| Capa anticorrupción (ACL) y adaptadores | 🟡 | Implementación | Pruebas de contrato + 2 revisores |
| Productores/consumidores de eventos | 🟡 | Implementación | Pruebas de integración (duplicados, orden, reintentos) |
| Dockerfiles y configuración de despliegue | 🟡 | Spec de infraestructura | Revisión de secretos, puertos y permisos |
| Autenticación, autorización, tokens | 🔴 | — | Revisión de seguridad obligatoria; IA no la escribe sola |
| Explicar y refactorizar código legado | 🟢 | Spec (contexto) | Tests de regresión antes y después |
| Depuración | 🟢 | Implementación | Entender la causa antes de aplicar el arreglo |

### 4.3 Pruebas

| Actividad | IA | Etapa SDD | Validación humana |
| --- | --- | --- | --- |
| Pruebas unitarias a partir del comportamiento esperado | 🟢 | Implementación | Verificar que fallan cuando deben fallar |
| Pruebas de integración y de contrato | 🟡 | Implementación | Ejecución en CI y revisión de cobertura real |
| Datos de prueba | 🟢 | — | Solo **documentos sintéticos**; nunca documentos reales |
| Casos borde y regresiones | 🟢 | Build and Test | El equipo decide cuáles implementar |

### 4.4 Documentación

| Actividad | IA | Etapa SDD | Validación humana |
| --- | --- | --- | --- |
| README e instrucciones de ejecución | 🟢 | — | Probar los pasos tal como están escritos |
| Diagramas y descripción de arquitectura | 🟡 | Spec (contrato) | Debe coincidir con lo implementado |
| ADRs (decisiones de arquitectura) | 🟡 | Aprobaciones | La decisión y sus razones son humanas |
| Documentación de API y eventos | 🟢 | Spec | Contrastar con el contrato vigente |
| Retrospectivas y reflexión crítica sobre la IA | 🟡 | Aprendizajes del flujo | El análisis y las conclusiones son del equipo |

---

## 5. Flujo SDD liviano por tipo de tarea

El mismo flujo de 4 pasos para todo, con la profundidad del spec ajustada al riesgo:

```text
spec (problema → contrato → criterios → plan) → plan aprobado por humano → implementación → gate de revisión
```

| Tarea del capstone | Profundidad del spec | Gate |
| --- | --- | --- |
| Extracción de un módulo (OCR, Búsqueda) | Completa: frontera, contratos, plan de migración, riesgos | Revisión conjunta + ADR + pruebas de contrato |
| ACL, adaptadores, eventos | Contrato + casos de error (duplicados, reintentos, timeout) | 2 revisores + pruebas de integración |
| Corrección de un defecto | Causa + prueba de regresión | 1 revisor + CI en verde |
| Refactor sin cambiar comportamiento | Alcance + estrategia de verificación | Tests de regresión antes y después |
| Docker, CI/CD, despliegue | Spec de infraestructura (puertos, secretos, permisos) | Revisión de secretos + despliegue de prueba |
| Documentación, README | Contenido + verificación (probar los pasos escritos) | 1 revisor |

> Cuándo profundizar: trabajo ambiguo, entre varios módulos o de arquitectura pesada. La velocidad viene de specs pequeños y bien acotados, no de saltarse el spec.

---

## 6. Directrices de uso ético y seguro

### 6.1 Datos y privacidad

- **Nunca** compartir con una IA: contraseñas, API keys, tokens, claves privadas, `.env` reales, cadenas de conexión.
- Paperless-ngx maneja documentos que pueden contener información personal: usar **solo documentos sintéticos** para probar OCR y Búsqueda.
- Anonimizar logs, dominios y correos antes de compartirlos.
- Mantener secretos fuera del repositorio (`.gitignore`) y usar escaneo de secretos.

### 6.2 Seguridad del código generado

- Tratar el código de la IA como **código de un tercero no confiable**: revisar entradas, errores, permisos y dependencias.
- No agregar dependencias sugeridas sin verificar que existen, están mantenidas y su licencia es compatible.
- Revisión especial para: JWT/OAuth2, RBAC/ABAC, endpoints expuestos, logs con datos sensibles.
- Algunos agentes ejecutan hooks y comandos en la máquina: **solo confiar en carpetas propias o revisadas**.

### 6.3 Integridad académica y propiedad intelectual

- Cada integrante debe poder **explicar y defender** cualquier parte del proyecto, incluida la generada con IA.
- Respetar la licencia de Paperless-ngx y de las dependencias.
- Cumplir las reglas del curso sobre uso de IA; ante dudas, consultar al tutor.

### 6.4 Exactitud y alucinaciones

- La IA puede inventar APIs, parámetros o referencias. **Verificar contra documentación oficial.**
- No usar una respuesta de IA como única fuente para decisiones de arquitectura o seguridad.

### 6.5 Higiene de contexto (Context Engineering)

- Dar el conjunto de información **más pequeño con mayor señal**; no volcar todo el repositorio.
- Preferir recuperación **just-in-time**: referenciar archivos y cargar solo lo necesario.
- En tareas largas: compactar el historial, mantener notas/artefactos en archivos y delegar exploraciones a sesiones o sub-agentes separados.
- Escribir instrucciones estructuradas (rol, tarea, restricciones, formato de salida) y usar ejemplos cuando ayuden.

---

## 7. Validación y revisión humana obligatoria

### 7.1 Puertas de aprobación

Cada etapa del flujo termina con una aprobación humana. **Nadie aprueba algo que no leyó.** Quien aprueba deja constancia (en el artefacto o en el PR) de qué revisó.

### 7.2 Checklist del autor (antes de abrir el PR)

- [ ] Entiendo cada línea y puedo explicarla.
- [ ] Ejecuté el código y las pruebas localmente.
- [ ] No hay secretos, datos personales ni rutas internas en el código, logs ni prompts.
- [ ] Verifiqué dependencias y APIs contra documentación oficial.
- [ ] El cambio respeta la arquitectura y los contratos acordados.
- [ ] Declaré el uso de IA y el spec usado (sección 8).

### 7.3 Checklist del revisor

- [ ] El cambio hace lo que dice y nada más.
- [ ] Hay pruebas significativas (no solo para subir cobertura).
- [ ] Revisé seguridad: entradas, autenticación/autorización, errores, logs.
- [ ] La documentación coincide con el comportamiento real.
- [ ] Si toca seguridad o contratos entre servicios, hay **segunda aprobación**.

### 7.4 Niveles de revisión

| Nivel | Aplica a | Requisito |
| --- | --- | --- |
| Estándar | Código repetitivo, pruebas, documentación | 1 revisor + CI en verde |
| Reforzado | ACL, mensajería/eventos, acceso a datos, infraestructura | 2 revisores + pruebas de integración |
| Crítico | Autenticación, autorización, secretos | Responsable de seguridad + 2 revisores |

---

## 8. Trazabilidad y registro en el repositorio

- Los specs y artefactos (planes, requisitos, diseños, estado) se **versionan en Git** junto al código. No se editan a mano sin dejar constancia.
- Cada PR indica: **¿se usó IA?**, herramienta, spec usado, qué se verificó manualmente y riesgos pendientes.
- Decisiones de arquitectura: ADR indicando si la IA aportó alternativas y **quién decidió**.
- Opcional en commits: `AI-Assisted: <herramienta>`.

**Plantilla de PR:**

```markdown
## Uso de IA
- ¿Se usó IA? Sí / No
- Herramienta(s) y versión:
- Spec usado (ruta al archivo):
- Para qué:
- Qué verifiqué manualmente:
- Riesgos o dudas pendientes:
```

## 9. Casos de uso y ejemplos

### Ejemplo 1: arrancar la extracción de OCR con SDD

**Spec:** frontera del módulo OCR, contrato `DocumentReceived`/`OcrCompleted`, criterios de aceptación y plan de migración en `.agents/plans/`.
**Esperado:** la IA formula preguntas sobre el spec; el equipo lo aprueba; recién entonces implementa, por rebanadas revisables.

### Ejemplo 2: pruebas de contrato (🟢, revisión estándar)

**Instrucción:** "Dado este contrato OpenAPI del servicio de Búsqueda, propón casos de prueba para 200, 400 y 404 con casos borde. Devuelve solo la lista."
**Revisión:** el equipo elige y implementa los casos, y confirma que fallan si se rompe el contrato.

### Ejemplo 3: consumidor de eventos (🟡, revisión reforzada)

**Instrucción:** "Con este esquema del evento `document.uploaded`, escribe un consumidor idempotente con reintentos y backoff, sin lógica de negocio."
**Revisión:** prueba de integración con duplicados y orden alterado; 2 revisores.

### Ejemplo 4: lo que NO hacemos

- Pegar un `.env` o un token "para ver por qué falla".
- Pedir "implementa todo el login" y fusionarlo sin revisión de seguridad.
- Subir documentos reales de personas para probar OCR.
- Aprobar un plan o spec sin leerlo.

---

## 10. Restricciones (resumen)

1. Sin secretos, credenciales ni datos personales en prompts.
2. Sin código de seguridad crítica fusionado sin revisión del responsable.
3. Sin dependencias nuevas sin verificar existencia, mantenimiento y licencia.
4. Sin PR con código de IA que el autor no pueda explicar.
5. Sin herramientas no registradas en este documento.
6. Sin aprobar planes o specs "en automático".
7. Sin ejecutar agentes en carpetas o repositorios no revisados.
8. Sin implementar con IA sin spec aprobado.

---

## 11. Roles (rotativos)

| Rol | Responsabilidad |
| --- | --- |
| **AI Steward** (rota cada sprint) | Verifica que se cumplan estas directrices y mantiene este documento |
| **Responsable de seguridad** | Valida decisiones de IAM y revisa cambios de nivel crítico |
| **Aprobador de etapa** | Persona que lee y aprueba cada puerta del flujo (distinta de quien generó el artefacto, cuando sea posible) |

---

## 12. Incidentes y mejora continua

- Si se comparte un secreto o dato sensible con una IA: **avisar al grupo de inmediato**, rotar la credencial y registrar el incidente.
- Revisar este documento al final de cada sprint: qué funcionó, qué errores de la IA se detectaron, qué reglas ajustar.
- Los cambios a este archivo se hacen por PR con al menos dos aprobaciones.

---

## 13. Referencias

- AWS DevOps & Developer Productivity Blog: _AI-Driven Development Life Cycle: Reimagining Software Engineering_ (31 de julio de 2025). <https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/>
- Repositorio oficial AI-DLC Workflows (AWS Labs, licencia MIT-0). <https://github.com/awslabs/aidlc-workflows>
- Guía de perfiles de flujo. <https://github.com/awslabs/aidlc-workflows/blob/main/docs/guide/workflow-profiles.md>
- Material del curso SD6, Semana 1 (Jala University).
- GitHub spec-kit (Spec-Driven Development). <https://github.com/github/spec-kit>
- Spike US-012 y ADR US-013 (comparación AI-DLC vs SDD, Nov 2026), en la wiki del grupo.

---

## 14. Registro de cambios

| Fecha | Versión | Cambio | Autor |
| --- | --- | --- | --- |
| 1 Nov 2026 | 1.1 | Cambio de metodología: AI-DLC formal → SDD liviano (spike US-012, ADR US-013). Secciones 2–5 reescritas; 6–8 intactas. | DreamTeam |
| _11 de  octubre_ | 1.0 | Versión inicial basada en AI-DLC | _Catriel Pereira_ |
