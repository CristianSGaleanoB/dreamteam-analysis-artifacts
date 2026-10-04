# Capstone Project - Software Development 6 (Dream Team)

**Equipo:** Dream Team  
**Institución:** Jala University  
**Materia:** Software Development 6  

---

## 🎯 Resumen del Objetivo del Capstone

El objetivo principal de este proyecto es la **modernización incremental del sistema de gestión documental (DMS) monolítico Paperless-ngx**. 

Mediante la aplicación del patrón arquitectónico **Strangler Fig** (higo estrangulador) y la implementación de una **Capa Anticorrupción (ACL)**, el equipo extraerá de forma aislada y containerizada dos módulos críticos de alto valor para el negocio:
1. **Fase 1:** Extracción del subsistema de **OCR** como un microservicio independiente.
2. **Fase 2:** Extracción del subsistema de **Búsqueda e Indexación** como un microservicio independiente.

Toda la solución se desarrolla bajo una arquitectura **Polyrepo** compuesta por 4 repositorios independientes en GitLab para maximizar el desacoplamiento, la mantenibilidad y la integración continua (CI/CD).

---

## 📚 Enlace a la Documentación del Sistema Legado

* **Documentación Oficial de Paperless-ngx:** [https://docs.paperless-ngx.com/](https://docs.paperless-ngx.com/)
* **Repositorio de Código Legado (`paperless-ngx`):** [GitLab - DreamTeam / Paperless-ngx Legacy](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx)

---

## 🌐 Estrategia de Repositorios (Polyrepo Architecture)

| Repositorio | Descripción | Enlace |
| :--- | :--- | :--- |
| **`analisys-artifacts`** | Documentación técnica, informes de laboratorio, modelos LikeC4 y POCs. | [Ver Repositorio](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analisys-artifacts) |
| **`paperless-ngx`** | Monolito legado (v3.2.1), Docker Compose y Capa Anticorrupción (ACL). | [Ver Repositorio](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx) |
| **`ocr-service`** | Microservicio independiente de OCR (Fase 1) containerizado. | [Ver Repositorio](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service) |
| **`search-service`** | Microservicio independiente de Búsqueda e Indexación (Fase 2). | [Ver Repositorio](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service) |

---

## ✅ Tareas Iniciales Completadas (Semana 1)

1. **Despliegue Local del Monolito:** Configuración exitosa con Docker Compose (PostgreSQL, Valkey/Redis y Paperless-ngx) fijando la versión estable e inmutable `v3.2.1`.
2. **Mapeo de Flujos Críticos:** Documentación e inspección detallada de los procesos de Carga de documentos, OCR, Búsqueda y Autenticación/Permisos (IAM).
3. **Organización del Proyecto:** Creación y estructuración de la estrategia multi-repositorio en GitLab.
4. **Modelado Visual C4:** Diseño de diagramas de Contexto (Nivel 1) y Contenedores (Nivel 2) en LikeC4.
5. **Alineación Ágil:** Configuración del tablero Kanban inicial y primera sesión de alineación del equipo.

---

## 👥 Miembros del Grupo y Roles Iniciales

| Nombre Completo | Rol Inicial | Responsabilidad Principal |
| :--- | :--- | :--- |
| **Cristian Galeano** | `Software Architect / Tech Lead` | Definición de límites arquitectónicos, diseño de diagramas C4 y guía técnica del equipo. |
| **Catriel Pereira** | `DevOps & Infrastructure Lead` | Gestión de Docker Compose, estrategia de contenedores, pinning de imágenes y CI/CD en GitLab. |
| **Alex Mamani** | `Backend Developer & Quality Eng.` | Análisis de APIs del monolito, validación de endpoints y diseño de casos de prueba. |
| **Emanuel Gamarra** | `Fullstack Dev & Agile Coordinator` | Gestión del tablero Kanban, coordinación de reuniones de alineación y soporte en flujos UI/UX. |
