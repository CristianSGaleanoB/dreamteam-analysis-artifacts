# Software Development 6 — Laboratory 4

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Aplicación de 12 Factor App y arquitectura C3 de Paperless-ng  
**Fecha:** 21 de octubre, 2026

## Objetivos del laboratorio

- Diagnosticar el estado de Paperless-ngx frente a los doce factores, con énfasis en OCR y Search.
- Priorizar la adopción de los factores durante la extracción progresiva de microservicios.
- Revisar C1 y C2, si los cambios arquitectónicos lo requieren, y diseñar diagramas C3 de los contenedores principales.
- Integrar los hallazgos, decisiones y diagramas en la documentación del Capstone.

---

# Actividad 1 - Aplicando 12 Factor App a Paperless-ngx

## 1.1. Diagnóstico del sistema legado - P1

Describir cómo funciona **hoy** Paperless-ngx y qué limitaciones se observan especialmente en OCR y Search. No confundir oportunidades de mejora con funcionalidades existentes. Siempre que sea posible, indicar referencia a archivo/configuración/componente o evidencia revisada.

**Cómo funciona hoy Paperless-ngx**
Describir cómo funciona **hoy** Paperless-ngx y qué limitaciones se observan especialmente en OCR y Search. No confundir oportunidades de mejora con funcionalidades existentes. Siempre que sea posible, indicar referencia a archivo/configuración/componente o evidencia revisada.

**Tabla de diagnóstico del estado**

| Factor 12FA                                                   | ¿Cómo se maneja HOY en Paperless-ngx? | Problema actual o limitación | Oportunidad de mejora |
| ------------------------------------------------------------- | ------------------------------------- | ---------------------------- | --------------------- |
| I. Codebase (Código base)                                     | [Completar]                           | [Completar]                  | [Completar]           |
| II. Dependencies (Dependencias)                               | [Completar]                           | [Completar]                  | [Completar]           |
| III. Config (Configuración)                                   | [Completar]                           | [Completar]                  | [Completar]           |
| IV. Backing Services (Servicios de apoyo)                     | [Completar]                           | [Completar]                  | [Completar]           |
| V. Build, Release, Run (Compilación, publicación y ejecución) | [Completar]                           | [Completar]                  | [Completar]           |
| VI. Processes (Procesos)                                      | [Completar]                           | [Completar]                  | [Completar]           |
| VII. Port Binding (Asignación de puertos)                     | [Completar]                           | [Completar]                  | [Completar]           |
| VIII. Concurrency (Concurrencia)                              | [Completar]                           | [Completar]                  | [Completar]           |
| IX. Disposability (Desechabilidad)                            | [Completar]                           | [Completar]                  | [Completar]           |
| X. Dev/Prod Parity (Paridad desarrollo/producción)            | [Completar]                           | [Completar]                  | [Completar]           |
| XI. Logs (Registros)                                          | [Completar]                           | [Completar]                  | [Completar]           |
| XII. Admin Processes (Procesos administrativos)               | [Completar]                           | [Completar]                  | [Completar]           |

**Síntesis del diagnóstico:** [Un párrafo con los principales hallazgos y sus efectos concretos sobre OCR y Search].

**Evidencias consultadas:** [Rutas de código, configuraciones, documentos o enlaces internos relevantes].

## 1.2. Plan de adopción y priorización de los doce factores — P2

**Criterio de priorización:** [Explicar brevemente cómo se ponderaron impacto sobre OCR/Search, dependencias arquitectónicas, riesgos y esfuerzo. Distinguir acciones ya implementadas de las planificadas].

| Factor 12FA            | Fase de adopción (inicio / desarrollo / despliegue / futuro) | Acción concreta | Justificación               | Prioridad (Alta / Media / Baja) |
| ---------------------- | ------------------------------------------------------------ | --------------- | --------------------------- | ------------------------------- |
| I. Codebase            | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| II. Dependencies       | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| III. Config            | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| IV. Backing Services   | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| V. Build, Release, Run | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| VI. Processes          | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| VII. Port Binding      | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| VIII. Concurrency      | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| IX. Disposability      | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| X. Dev/Prod Parity     | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| XI. Logs               | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |
| XII. Admin Processes   | [Fase]                                                       | [Acción]        | [Motivo ligado al Capstone] | [Prioridad]                     |

## 1.3. Estrategia de adopción por fases — P2

### Inicio

[Factores que deben atenderse primero; decisiones habilitadoras y dependencias].

### Desarrollo

[Acciones incorporadas mientras evolucionan OCR, Search y las capas de integración].

### Despliegue

[Acciones relacionadas con empaquetado, operación, configuración, observabilidad y despliegue].

### Futuro

[Mejoras diferidas y razones para no abordarlas todavía].

**Dependencias, riesgos y criterios de seguimiento:** [Explicar qué decisiones/implementaciones condicionan el plan y cómo se verificará el avance; no declarar como hecho lo que todavía sea propuesta].

---

# Actividad 2 - Arquitectura de componentes (C3)

## 2.1. Revisión de C1 y C2 - P3

**¿Se requieren actualizaciones?** [Sí / No].

**Justificación:** [Indicar qué cambió respecto de los diagramas anteriores o por qué siguen vigentes].

| Diagrama          | Estado                      | Cambio realizado o justificación de no cambio | Evidencia / referencia |
| ----------------- | --------------------------- | --------------------------------------------- | ---------------------- |
| C1 - Contexto     | [Actualizado / Sin cambios] | [Completar]                                   | [Ruta/enlace]          |
| C2 - Contenedores | [Actualizado / Sin cambios] | [Completar]                                   | [Ruta/enlace]          |

**Referencia al modelo arquitectónico compartido:** [`../architecture/model.c4`](../architecture/model.c4).

> Si se modifican C1/C2, describir explícitamente los cambios y enlazar la versión vigente. Evitar duplicar diagramas si no cambiaron.

## 2.2. C3 - Backend de Paperless-ngx - P3

**Alcance y límites del contenedor:** [Responsabilidades que permanecen en el monolito y relaciones relevantes para la extracción].

**Diagrama C3:**

> Aqui vendria el diagrama creado para C3 de Paperless-ngx (puede hacer referencia a imagen o utilizar código de diagrama)

**Componentes y responsabilidades principales:** [Describir únicamente los componentes de arquitectura representados].

**Patrones y decisiones arquitectónicas:** [Por ejemplo, límites del Strangler Fig, separación de responsabilidades, adaptadores; describir solo lo fundamentado en el diseño].

**Dependencias y comunicaciones:** [Componentes internos y puntos de integración con ACL, OCR o Search; dirección y tipo cuando corresponda].

## 2.3. C3 - Anti-Corruption Layer (ACL) - P3

**Alcance y límites:** [Función de la ACL y qué dependencias del legado desacopla].

**Diagrama C3:**

> Aquí vendria el diagrama creado para C3 ACL (puede hacer referencia a imagen o utilizar código de diagrama)

**Componentes y responsabilidades principales:** [Interfaces, adaptadores, traductores, clientes/puertos y componentes compartidos representados].

**Patrones y decisiones arquitectónicas:** [Traducción de contratos, aislamiento, manejo de fallos, etc.; distinguir PoC de implementación final].

**Dependencias y comunicaciones:** [Entradas, salidas y contratos relevantes].

## 2.4. C3 - Microservicio OCR e integración - P4

**Alcance y límites del contenedor:** [Responsabilidades específicas del servicio OCR; responsabilidades que conserva Paperless-ngx].

**Diagrama C3:**

> Aquí vendria el diagrama creado para C3 de OCR (puede hacer referencia a imagen o utilizar código de diagrama)

**Componentes y responsabilidades principales:** [Módulos/servicios internos y responsabilidades de alto nivel].

**Patrones y decisiones arquitectónicas:** [Por ejemplo, procesamiento asíncrono, contratos, almacenamiento/referencias, idempotencia, resiliencia; señalar qué está propuesto frente a lo implementado].

**Dependencias y comunicaciones:** [ACL, transporte de mensajes, almacenamiento, motor OCR y demás integraciones que correspondan a la arquitectura vigente].

## 2.5. Coherencia entre diagramas - P4

[Explicar brevemente cómo se relacionan Backend, ACL y OCR, qué interfaces conectan los componentes y si existen diferencias entre diseño objetivo y PoC actual. Confirmar consistencia con los diagramas C1/C2 y los ADR].

---

[Uno o dos párrafos que conecten el diagnóstico 12FA, la priorización, las decisiones C3 y los siguientes pasos de modernización].

## Referencias

- [Documentación previa del Capstone, con enlaces específicos].
- [ADRs y contratos vigentes que fundamentan las decisiones].
- [Documentación de 12 Factor App consultada].
- [Documentación de C4 y herramientas de diagramación, si se utilizó].
