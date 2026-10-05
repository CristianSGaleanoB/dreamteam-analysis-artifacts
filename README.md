# Capstone Project - Software Development 6 (Dream Team)

**Team:** Dream Team  
**Institution:** Jala University  
**Course:** Software Development 6  

---

## Capstone Objective Summary

The primary objective of this project is the **incremental modernization of the monolithic Paperless-ngx document management system (DMS)**.

By applying the **Strangler Fig** architectural pattern and implementing an **Anti-Corruption Layer (ACL)**, the team will extract and containerize two high-value critical business modules in isolation:

1. **Phase 1:** Extraction of the **OCR** subsystem as an independent microservice.
2. **Phase 2:** Extraction of the **Search and Indexing** subsystem as an independent microservice.

The entire solution is developed under a **Polyrepo** architecture composed of 4 independent repositories in GitLab to maximize decoupling, maintainability, and continuous integration (CI/CD).

---

## Legacy System Documentation Links

- **Official Paperless-ngx Documentation:** [https://docs.paperless-ngx.com/](https://docs.paperless-ngx.com/)
- **Legacy Code Repository (`paperless-ngx`):** [GitLab - DreamTeam / Paperless-ngx Legacy](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx)

---

## Repository Strategy (Polyrepo Architecture)

| Repository | Description | Link |
| --- | --- | --- |
| **`analisys-artifacts`** | Technical documentation, lab reports, LikeC4 models, and POCs. | [View Repository](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analisys-artifacts) |
| **`paperless-ngx`** | Legacy monolith (v3.2.1), Docker Compose, and Anti-Corruption Layer (ACL). | [View Repository](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx) |
| **`ocr-service`** | Containerized independent OCR microservice (Phase 1). | [View Repository](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service) |
| **`search-service`** | Independent Search and Indexing microservice (Phase 2). | [View Repository](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service) |

---

## Completed Initial Tasks (Week 1)

1. **[US-001] Local Deployment of the Monolith:** Successful configuration using Docker Compose (PostgreSQL, Valkey/Redis, and Paperless-ngx), pinning the stable and immutable `v3.2.1` version.
2. **[US-002] Mapping Critical Flows:** Detailed inspection and documentation of Document Upload, OCR, Search, and Authentication/Permissions (IAM) processes.
3. **[US-003] C4 Visual Modeling:** Design of Context (Level 1) and Container (Level 2) diagrams using LikeC4.
4. **[US-004] Agile Environment and Repositories Setup:** Creation of the multi-repository (Polyrepo) strategy, initialization of the documented Wiki (DoR/DoD), and Scrum board structuring.

---

## Team Members and Initial Roles

| Full Name | Initial Role |
| --- | --- |
| **Cristian Galeano** | `Fullstack Dev / DevOps & Infrastructure` |
| **Catriel Pereira** | `Fullstack Dev / DevOps & Infrastructure` |
| **Alex Mamani** | `Fullstack Dev & Software Architect` |
| **Emanuel Gamarra** | `Fullstack Dev & Software Architect` |
