# AI-Guidelines.md

> Directrices de uso de IA en el Capstone de SD6 (Jala University), basadas en la metodología **AI-DLC** (AI-Driven Development Life Cycle) de AWS.
> **Grupo:** _DreamTeam_
> **Versión:** 1.0 · **Última revisión:** _11 de Octubre_

Este documento define **dónde, cómo y con qué límites** usamos IA en el proyecto de modernización de **Paperless-ngx** (extracción de los módulos de **OCR** y **Búsqueda** como microservicios). Adopta AI-DLC como marco de trabajo, de forma adaptada al tamaño de nuestro equipo (4 a 5 personas) y a las 10 semanas del curso.

---

## 1. Principios

1. **La IA propone, el equipo decide.** Siguiendo AI-DLC, la IA crea un plan, hace preguntas para entender el contexto e implementa **solo después de la validación humana**. Las decisiones críticas son siempre humanas.
2. **Responsabilidad humana.** Todo lo que entra al repositorio es responsabilidad de quien lo integra, sin importar quién lo generó.
3. **Aceleración, no reemplazo.** La IA amplifica la ingeniería; no elimina la necesidad de un diseño robusto. Nuestro rol es orquestar la arquitectura, validar la seguridad y curar el contexto.
4. **Contexto persistente y mínimo.** Planes, requisitos y decisiones viven como archivos en el repositorio (no en la memoria de un chat) y se entrega a la IA solo el contexto necesario.
5. **Transparencia y trazabilidad.** Declaramos cuándo y cómo se usó IA, y guardamos el rastro de las decisiones.
6. **Seguridad por defecto.** Nunca se comparten secretos, credenciales ni datos sensibles con herramientas de IA.

---

## 2. Marco de referencia: AI-DLC

### 2.1 Qué es y de dónde viene

AI-DLC es una metodología presentada por AWS en 2025 (Raja SP, AWS DevOps & Developer Productivity Blog). Posiciona a la IA como colaboradora central del ciclo de desarrollo, con **ejecución impulsada por IA y supervisión humana**, y **colaboración dinámica del equipo**. Hoy existe una implementación de código abierto (licencia MIT-0) en `github.com/awslabs/aidlc-workflows`, que funciona sobre varias herramientas (Claude Code, Kiro CLI/IDE, Codex CLI, Cursor, opencode y GitHub Copilot) y es independiente del proveedor de modelos.

### 2.2 Conceptos que usaremos

| Concepto AI-DLC | Qué significa | Cómo lo aplicamos |
|---|---|---|
| Ciclo plan → preguntas → validación → implementación | La IA no avanza sin aprobación humana | Cada etapa termina con una **puerta de aprobación** registrada |
| **Mob Elaboration** | El equipo valida las preguntas y propuestas de la IA durante Inception | Sesiones cortas del grupo para validar requisitos e historias de usuario |
| **Mob Construction** | El equipo aclara decisiones técnicas y de arquitectura en tiempo real | Revisión conjunta de diseño y de cambios críticos |
| **Bolt** | Ciclo corto de trabajo, de horas o días (reemplaza al sprint) | Lo usamos **dentro** de nuestros sprints semanales |
| **Unit of Work** | Unidad de entrega (reemplaza a la épica) | Una por módulo: _OCR_ y _Búsqueda_, y otras para ACL, IAM y CI/CD |
| Contexto en el repositorio | Planes, requisitos y diseños se guardan como archivos | Carpeta de artefactos de AI-DLC versionada en Git |
| Perfiles de flujo (workflow profiles) | Rutas más cortas o más largas según el tipo de trabajo | Elegimos un perfil por tarea (ver sección 5) |
| Auditoría y estado | Registro de decisiones y progreso | Se versiona junto al código |

### 2.3 Cómo se conecta con el SDLC y el capstone

| SDLC (SD5/SD6) | AI-DLC | En nuestro capstone |
|---|---|---|
| Requisitos y análisis | Inception (requisitos, historias, unidades) | Backlog del monolito Paperless-ngx; frontera de los módulos OCR y Búsqueda |
| Diseño | Inception/Construction (diseño de aplicación, unidades) | Diseño de microservicios, ACL, contratos de API y eventos (RabbitMQ/Kafka) |
| Implementación y pruebas | Construction (generación de código, build y test) | Microservicios containerizados, pruebas unitarias y de integración |
| Despliegue y mantenimiento | Operation | CI/CD, observabilidad, despliegue en contenedores |

### 2.4 Qué adoptamos y qué no
- **Adoptamos:** puertas de aprobación humana, contexto persistido en el repo, unidades de trabajo, selección de perfil por tarea, trazabilidad.
- **No adoptamos:** el flujo completo de 33 etapas para todo el proyecto. Es demasiada ceremonia para 10 semanas; usamos perfiles livianos y evaluamos su efecto en la retrospectiva.
- **Cautela:** AI-DLC es un proyecto joven que cambia rápido y su propia documentación advierte que la IA generativa puede equivocarse. **Fijamos la versión** que instalemos y la registramos en este documento.

---

## 3. Herramientas seleccionadas

| Herramienta | Uso principal | Datos permitidos | Responsable |
|---|---|---|---|
| AI-DLC Workflows (versión: _[x.y.z]_) | Estructurar el trabajo en fases, aprobaciones y artefactos | Repositorio del grupo | DreamTeam |
| **opencode** | Agente CLI donde se ejecuta AI-DLC (`/aidlc`); es una de las herramientas con soporte nativo del repositorio oficial | Solo el repositorio del grupo | DreamTeam |
| **Gemini CLI** | Asistente CLI complementario: análisis del monolito, generación de código, pruebas y documentación | Solo el repositorio del grupo | DreamTeam |
| **Kilo Code** | Asistente integrado al IDE: edición, refactor, depuración y revisión asistida | Solo el repositorio del grupo | DreamTeam |

**Regla:** toda herramienta nueva se propone al grupo y se registra aquí **antes** de usarla con código del proyecto.

**Compatibilidad con AI-DLC.** El repositorio oficial de AI-DLC (AWS Labs) lista soporte nativo para Claude Code, Kiro, Codex CLI, Cursor, GitHub Copilot y **opencode**. **Gemini CLI y Kilo Code no aparecen en esa lista oficial**, aunque existen herramientas de terceros (como `aidlc-kit`) que declaran soporte para ellos. Por eso acordamos:
- Los flujos formales de AI-DLC (`/aidlc ...`, etapas, aprobaciones y artefactos) se ejecutan con **opencode**.
- Los artefactos de AI-DLC son archivos Markdown en el repositorio, así que **Gemini CLI y Kilo Code pueden leerlos** como contexto, sin ejecutar el motor de AI-DLC. Cualquier uso con reglas adaptadas a mano se registra como experimento en el registro de reflexión.
- Las herramientas con distinto proveedor de modelo pueden tener políticas de datos diferentes: **antes de usar cada una, revisamos sus términos de privacidad** (algunos planes gratuitos pueden usar los datos para mejorar el producto). Aplican igualmente las reglas de la sección 6.1.

---

## 4. Mapeo del flujo del Capstone: dónde se usa la IA

Leyenda: 🟢 uso recomendado · 🟡 uso con supervisión reforzada · 🔴 no usar IA como autora

### 4.1 Planificación

| Actividad | IA | Etapa AI-DLC relacionada | Validación humana |
|---|---|---|---|
| Convertir objetivos en requisitos e historias de usuario | 🟢 | Requirements Analysis, User Stories | Mob Elaboration: el equipo valida y prioriza |
| Descomponer el trabajo en unidades (OCR, Búsqueda, ACL, IAM, CI/CD) | 🟡 | Units Generation | El equipo aprueba fronteras y dependencias |
| Planificar entregas y riesgos | 🟡 | Delivery Planning | El equipo decide prioridades y estimaciones |
| Analizar el monolito Paperless-ngx y sus acoplamientos | 🟡 | Análisis del código existente (brownfield) | Contraste con el código real y la documentación oficial |
| Diseño de arquitectura, ACL y contratos (API/eventos) | 🟡 | Application Design | Mob Construction + ADR firmado por 2 integrantes |
| Modelo de identidad y permisos (IAM, AuthN/AuthZ) | 🔴/🟡 | Decisión de diseño | Decide el responsable de seguridad; la IA solo explica o revisa |

### 4.2 Codificación

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| Código repetitivo (DTOs, controladores, repositorios) | 🟢 | Code Generation | Code review + pruebas |
| Capa anticorrupción (ACL) y adaptadores | 🟡 | Code Generation | Pruebas de contrato + 2 revisores |
| Productores/consumidores de eventos | 🟡 | Code Generation | Pruebas de integración (duplicados, orden, reintentos) |
| Dockerfiles y configuración de despliegue | 🟡 | Infraestructura | Revisión de secretos, puertos y permisos |
| Autenticación, autorización, tokens | 🔴 | — | Revisión de seguridad obligatoria; IA no la escribe sola |
| Explicar y refactorizar código legado | 🟢 | Análisis del código existente | Tests de regresión antes y después |
| Depuración | 🟢 | Build and Test | Entender la causa antes de aplicar el arreglo |

### 4.3 Pruebas

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| Pruebas unitarias a partir del comportamiento esperado | 🟢 | Build and Test | Verificar que fallan cuando deben fallar |
| Pruebas de integración y de contrato | 🟡 | Build and Test | Ejecución en CI y revisión de cobertura real |
| Datos de prueba | 🟢 | — | Solo **documentos sintéticos**; nunca documentos reales |
| Casos borde y regresiones | 🟢 | Build and Test | El equipo decide cuáles implementar |

### 4.4 Documentación

| Actividad | IA | Etapa AI-DLC | Validación humana |
|---|---|---|---|
| README e instrucciones de ejecución | 🟢 | — | Probar los pasos tal como están escritos |
| Diagramas y descripción de arquitectura | 🟡 | Application Design | Debe coincidir con lo implementado |
| ADRs (decisiones de arquitectura) | 🟡 | Aprobaciones | La decisión y sus razones son humanas |
| Documentación de API y eventos | 🟢 | — | Contrastar con el contrato vigente |
| Retrospectivas y reflexión crítica sobre la IA | 🟡 | Aprendizajes del flujo | El análisis y las conclusiones son del equipo |

---

## 5. Perfiles de AI-DLC por tipo de tarea (propuesta)

AI-DLC ofrece perfiles de flujo con distinta cantidad de etapas. Proponemos usar los más livianos y ajustar según los resultados.

| Tarea del capstone | Perfil sugerido | Por qué |
|---|---|---|
| Fase 01: análisis del monolito y extracción de OCR | **Classic** (18 de 33 etapas) o **Feature** si hace falta más análisis | Es trabajo de diseño y construcción sobre un sistema existente |
| Fase 02: extracción de Búsqueda e integración completa | **Classic** o **Express** (10 de 33) | Ya conocemos el patrón por la Fase 01 |
| Corrección de un defecto conocido | **Bugfix** (9 de 33) | Arreglo focalizado con prueba de regresión |
| Refactor sin cambiar comportamiento | **Refactor** (10 de 33) | Entender el código y probar que no hay regresión |
| Docker, CI/CD, despliegue | **Infrastructure** (13 de 33) | Enfocado en entorno, despliegue y observabilidad |
| Vulnerabilidad o problema de IAM puntual | **Security patch** (10 de 33) | Respuesta acotada con verificación |

> Los números de etapas provienen de la documentación oficial de AI-DLC (versión 2.x) y pueden cambiar. Verificar en el repositorio antes de decidir.

**Cuándo NO usar Express:** trabajo ambiguo, entre varios módulos, regulado o de arquitectura pesada; su velocidad viene de quitar justamente esos puntos de decisión.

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
- En AI-DLC, algunos entornos ejecutan hooks y comandos en la máquina: **solo confiar en carpetas propias o revisadas**.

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
Cada etapa de AI-DLC termina con una aprobación humana. **Nadie aprueba algo que no leyó.** Quien aprueba deja constancia (en el artefacto o en el PR) de qué revisó.

### 7.2 Checklist del autor (antes de abrir el PR)
- [ ] Entiendo cada línea y puedo explicarla.
- [ ] Ejecuté el código y las pruebas localmente.
- [ ] No hay secretos, datos personales ni rutas internas en el código, logs ni prompts.
- [ ] Verifiqué dependencias y APIs contra documentación oficial.
- [ ] El cambio respeta la arquitectura y los contratos acordados.
- [ ] Declaré el uso de IA y el perfil de AI-DLC usado (sección 8).

### 7.3 Checklist del revisor
- [ ] El cambio hace lo que dice y nada más.
- [ ] Hay pruebas significativas (no solo para subir cobertura).
- [ ] Revisé seguridad: entradas, autenticación/autorización, errores, logs.
- [ ] La documentación coincide con el comportamiento real.
- [ ] Si toca seguridad o contratos entre servicios, hay **segunda aprobación**.

### 7.4 Niveles de revisión

| Nivel | Aplica a | Requisito |
|---|---|---|
| Estándar | Código repetitivo, pruebas, documentación | 1 revisor + CI en verde |
| Reforzado | ACL, mensajería/eventos, acceso a datos, infraestructura | 2 revisores + pruebas de integración |
| Crítico | Autenticación, autorización, secretos | Responsable de seguridad + 2 revisores |

---

## 8. Trazabilidad y registro en el repositorio

- Los artefactos que genere AI-DLC (planes, requisitos, diseños, estado y auditoría) se **versionan en Git** junto al código. No se editan a mano sin dejar constancia.
- Cada PR indica: **¿se usó IA?**, herramienta, perfil de AI-DLC, qué se verificó manualmente y riesgos pendientes.
- Decisiones de arquitectura: ADR indicando si la IA aportó alternativas y **quién decidió**.
- Opcional en commits: `AI-Assisted: <herramienta>`.

**Plantilla de PR:**

```markdown
## Uso de IA
- ¿Se usó IA? Sí / No
- Herramienta(s) y versión:
- Perfil de AI-DLC (si aplica):
- Para qué:
- Qué verifiqué manualmente:
- Riesgos o dudas pendientes:
```

## 9. Casos de uso y ejemplos

### Ejemplo 1: arrancar la Fase 01 con AI-DLC (OCR)
**Instrucción al agente:** `/aidlc classic Extraer el subsistema de OCR de Paperless-ngx como microservicio containerizado, con una capa anticorrupción hacia el monolito.`
**Esperado:** la IA formula preguntas, propone requisitos y unidades; el equipo valida en una sesión corta (Mob Elaboration) y aprueba cada etapa.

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
- Aprobar una etapa de AI-DLC sin leer el artefacto.

---

## 10. Restricciones (resumen)

1. Sin secretos, credenciales ni datos personales en prompts.
2. Sin código de seguridad crítica fusionado sin revisión del responsable.
3. Sin dependencias nuevas sin verificar existencia, mantenimiento y licencia.
4. Sin PR con código de IA que el autor no pueda explicar.
5. Sin herramientas no registradas en este documento.
6. Sin aprobar etapas de AI-DLC "en automático".
7. Sin ejecutar AI-DLC en carpetas o repositorios no revisados.
8. Sin cambiar la versión de AI-DLC a mitad de un flujo activo sin avisar al grupo.

---

## 11. Roles (rotativos)

| Rol | Responsabilidad |
|---|---|
| **AI Steward** (rota cada semana) | Verifica que se cumplan estas directrices, mantiene este documento y el registro de reflexión |
| **Responsable de seguridad** | Valida decisiones de IAM y revisa cambios de nivel crítico |
| **Aprobador de etapa** | Persona que lee y aprueba cada puerta de AI-DLC (distinta de quien generó el artefacto, cuando sea posible) |

---

## 12. Incidentes y mejora continua

- Si se comparte un secreto o dato sensible con una IA: **avisar al grupo de inmediato**, rotar la credencial y registrar el incidente.
- Revisar este documento al final de cada sprint: qué funcionó, qué errores de la IA se detectaron, qué reglas ajustar.
- Los cambios a este archivo se hacen por PR con al menos dos aprobaciones.

---

## 13. Referencias

- AWS DevOps & Developer Productivity Blog: *AI-Driven Development Life Cycle: Reimagining Software Engineering* (31 de julio de 2025). https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/
- Repositorio oficial AI-DLC Workflows (AWS Labs, licencia MIT-0). https://github.com/awslabs/aidlc-workflows
- Guía de perfiles de flujo. https://github.com/awslabs/aidlc-workflows/blob/main/docs/guide/workflow-profiles.md
- Material del curso SD6, Semana 1 (Jala University).

---

## 14. Registro de cambios

| Fecha | Versión | Cambio | Autor |
|---|---|---|---|
| _11 de  octubre_ | 1.0 | Versión inicial basada en AI-DLC | _Catriel Pereira_ |