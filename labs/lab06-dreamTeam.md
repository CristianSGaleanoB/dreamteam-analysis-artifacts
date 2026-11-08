# Software Development 6 - Laboratory 6

**Equipo:** Dream Team, P1: Cristian Galeano, P2: Cato
**Materia:** Software Development 6
**Documento:** Database per Service and Semantic Search PoC
**Estado:** Organización inicial
**Fecha:** 8 de noviembre de 2026

Este documento organiza el trabajo del laboratorio. No contiene una decisión tecnológica final, un contrato API definitivo ni implementación: esos resultados se agregan únicamente cuando cada responsable complete su parte.

## 1. División de responsabilidades

| Actividad del laboratorio | Responsable principal | Apoyo o revisión | Resultado esperado |
| --- | --- | --- | --- |
| PoC con Elasticsearch | Cristian | Cato revisa evidencia | PoC independiente con indexación y consultas requeridas. |
| Investigación y selección de la segunda tecnología | Cato | Cristian revisa la recomendación | Tecnología alternativa justificada para el segundo PoC. |
| PoC con la segunda tecnología | Cato | Cristian revisa evidencia | PoC independiente con el mismo alcance funcional. |
| API preliminar: `/search` y `/suggest` | Cristian | Cato revisa | Una sola definición API first para ambos PoCs. |
| Modelado, indexación, consistencia eventual y CAP | Cato | Cristian revisa | Propuesta preliminar única y trazable. |
| Tabla comparativa y recomendación tecnológica | Ambos | Ambos | Decisión basada en la evidencia de los dos PoCs. |
| PDF y entrega final | Ambos | Ambos | Documento autocontenido con enlaces a los PoCs. |

## 2. Forma de trabajo

- Cristian puede iniciar Elasticsearch y la API preliminar sin esperar a Cato.
- Cato puede investigar la segunda tecnología y preparar su PoC sin esperar a Cristian.
- Cada PoC se desarrolla en su propio directorio dentro de `search-service`; no se modifica el PoC del otro.
- Las secciones compartidas se editan solo por su responsable y se revisan antes de consolidarlas.
- La selección final se realiza cuando ambos PoCs tengan evidencia comparable.

## 3. Secciones de la entrega

### 3.1 Evaluación tecnológica

**Responsables:** Cristian, Elasticsearch; Cato, segunda tecnología.

| Tecnología | Responsable | Ventajas | Desventajas | CAP y ajuste al Capstone | Estado |
| --- | --- | --- | --- | --- | --- |
| Elasticsearch | Cristian | Pendiente | Pendiente | Pendiente | Pendiente |
| Segunda tecnología | Cato | Pendiente | Pendiente | Pendiente | Pendiente |

### 3.2 PoC Elasticsearch

**Responsable:** Cristian

- [ ] Preparar entorno aislado.
- [ ] Indexar entre 50 y 100 registros.
- [ ] Probar full-text y filtros básicos.
- [ ] Probar búsqueda semántica si aplica.
- [ ] Registrar comandos, resultados y limitaciones.

**Evidencia y resultados:** Pendiente.

### 3.3 PoC segunda tecnología

**Responsable:** Cato

- [ ] Seleccionar y justificar la tecnología alternativa.
- [ ] Preparar entorno aislado.
- [ ] Indexar entre 50 y 100 registros.
- [ ] Probar full-text y filtros básicos.
- [ ] Probar búsqueda semántica si aplica.
- [ ] Registrar comandos, resultados y limitaciones.

**Evidencia y resultados:** Pendiente.

### 3.4 Tabla comparativa y decisión

**Responsables:** Cristian y Cato

| Criterio | Elasticsearch | Segunda tecnología | Conclusión |
| --- | --- | --- | --- |
| Full-text y filtros | Pendiente | Pendiente | Pendiente |
| Búsqueda semántica | Pendiente | Pendiente | Pendiente |
| Modelado e indexación | Pendiente | Pendiente | Pendiente |
| Operación y complejidad | Pendiente | Pendiente | Pendiente |
| Consistencia y reconciliación | Pendiente | Pendiente | Pendiente |
| Ajuste al Capstone | Pendiente | Pendiente | Pendiente |

**Decisión tecnológica:** Pendiente de ambos PoCs.

### 3.5 API preliminar, API first

**Responsable:** Cristian

- [ ] Definir `/search`.
- [ ] Definir `/suggest`.
- [ ] Agregar paginación y filtros básicos.
- [ ] Publicar una única especificación OpenAPI cuando esté lista.

**Enlace a la especificación:** [`lab06-search-api.openapi.yaml`](lab06-search-api.openapi.yaml).

La especificación es neutral a Elasticsearch y a la segunda tecnología. Define consultas, filtros, paginación, resaltado y respuesta; no define la sintaxis interna del motor ni reemplaza la autorización que permanece en el límite del monolito y su ACL.

### 3.6 Modelado, indexación y consistencia

**Responsable:** Cato

- [ ] Proponer mappings o esquema preliminar.
- [ ] Describir pipeline de indexación.
- [ ] Describir consistencia eventual.
- [ ] Documentar trade-offs CAP.
- [ ] Proponer reconciliación conceptual.

**Propuesta y evidencias:** Pendiente.

### 3.7 Consolidación y entrega

**Responsables:** Cristian y Cato

- [ ] Verificar que ambos PoCs usen evidencia comparable.
- [ ] Completar la tabla comparativa.
- [ ] Acordar la recomendación tecnológica.
- [ ] Preparar el PDF único autocontenido.
- [ ] Enlazar el repositorio y commit de los PoCs.
