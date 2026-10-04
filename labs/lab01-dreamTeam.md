# Software Development 6: Laboratory 1

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Análisis Inicial del Sistema Legado y Configuración del Entorno  
**Fecha:** 3 de octubre, 2026  

---

## Objetivos del Laboratorio

1. **Comprender el funcionamiento de Paperless-ngx**, sus módulos principales y puntos críticos para extracción/migración.
2. **Realizar el despliegue local del sistema** usando contenedores (Docker Compose).
3. **Identificar y registrar los flujos principales:** carga, OCR, búsqueda, autenticación (IAM).
4. **Organizar el repositorio del grupo** y comenzar la documentación del proyecto.
5. **Modelar la arquitectura visualmente** mediante diagramas C4 (Contexto y Contenedores).
6. **Establecer la organización ágil del equipo**, el backlog inicial y canales de comunicación.

---

## Actividad 1: Análisis y Configuración

Para realizar el análisis inicial del sistema legado y configuración del entorno garantizar la práctica individual de despliegue y análisis, los puntos **1. Despliegue local** y **2. Mapeo de Flujos Críticos** son completados de forma individual por cada uno de los 4 integrantes del equipo.

---

### 1. Secciones Individuales

#### 1.A. Cristian Galeano

##### 1.A.1. Despliegue local de Paperless-ngx

- **Comandos ejecutados y configuración:**

  ```bash
  # Registrar aquí los comandos utilizados para clonar, configurar y levantar con Docker Compose
  ```

- **Evidencia del despliegue:**
  - *Captura del sistema en ejecución (pantalla principal, login, dashboard):*  
    `[Insertar captura de pantalla de Cristian Galeano]`

- **Identificación de menús y funcionalidades en la UI:**
  - **Módulo / Sección de OCR:** `[Describir ubicación en UI y opciones encontradas]`
  - **Módulo / Sección de Búsqueda:** `[Describir ubicación en UI y filtros/opciones observadas]`

##### 1.A.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**  
  `[Descripción detallada del paso a paso de carga realizado por Cristian]`
- **Documentación del flujo de OCR:**  
  `[Mecanismo de activación y visualización del resultado del texto extraído]`
- **Documentación del flujo de Búsqueda de Documentos:**  
  `[Funcionamiento de la búsqueda simple y avanzada, y resultados obtenidos]`
- **Documentación del flujo de Autenticación y Permisos (IAM):**  
  `[Gestión de usuarios, roles, permisos y acceso observados en la plataforma]`
- **Diagrama de Flujo (Cristian Galeano):**  
  `[Insertar imagen o diagrama de flujo diseñado por Cristian]`

---

#### 1.B. Catriel Pereira

##### 1.B.1. Despliegue local de Paperless-ngx

- **Comandos ejecutados y configuración:**

  ![Clone Catriel](images/clone-Catriel.png)

  ![Config Catriel](images/config-Catriel.png)

  ![Pull Catriel](images/pull-Catriel.png)

- **Evidencia del despliegue:**

  ![alt text](images/login-Catriel.png)

  ![alt text](images/dashboard-Catriel.png)

- **Identificación de menús y funcionalidades en la UI:**

  OCR

  ![alt text](images/modulo-OCR-Catriel.png)
  
  ![alt text](images/upload-Document-Catriel.png)

  Search

  ![alt text](images/search-Catriel.png)
  
  ![alt text](images/search-module-Catriel.png)

##### 1.B.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**  
  El proceso de carga esta utilizando dos métodos disponibles en la plataforma:

  1. **Carga mediante la interfaz Web (UI):** Acceso a `http://localhost:8000`, inicio de sesión con el usuario administrador y uso del botón *"Cargar documento"* (Upload Document) en la barra superior para subir archivos en formatos PDF y PNG.
  2. **Carga mediante carpeta de consumo (Ingestion Directory):** Copia directa de archivos físicos al directorio montado `./consume` en el sistema de archivos del host.
  Al recibir el archivo, la API REST del backend (`/api/documents/post_document/`) valida el formato, genera un registro inicial en estado pendiente y encola la tarea de procesamiento asíncrono en Redis/Valkey para ser procesada por el worker de Celery.

- **Documentación del flujo de OCR:**  
  - **Mecanismo de activación:** Se ejecuta de forma **automática y asíncrona** en segundo plano inmediatamente después de que un documento es ingresado al sistema. El worker de Celery toma el trabajo de la cola y ejecuta la tubería de análisis (`documents.parsers`), haciendo uso de herramientas como *Tesseract OCR* y *OCRmyPDF*. El sistema procesa las imágenes/páginas del PDF, aplica filtros de limpieza visual y extrae el texto según el idioma configurado (`PAPERLESS_OCR_LANGUAGE=spa/eng`).
  - **Visualización del resultado:** Al abrir el detalle del documento en la interfaz web, el texto extraído por el OCR se puede inspeccionar y copiar directamente desde la pestaña **"Contenido"** (*Content*). Asimismo, el texto procesado queda almacenado en la base de datos PostgreSQL en el campo `content` y se incrusta en una capa transparente sobre el PDF original.

- **Documentación del flujo de Búsqueda de Documentos:**  
  - **Búsqueda Simple:** Se realiza a través de la barra de búsqueda global ubicada en el encabezado de la plataforma. Al ingresar términos clave (ej. *"Factura"*, *"Servicios"* o palabras extraídas del OCR), el sistema consulta el motor de búsqueda indexado (`Whoosh` / backend de consulta) devolviendo los resultados coincidentes en tiempo real con resaltado del texto.
  - **Búsqueda Avanzada y Vistas Guardadas:** Permite filtrar documentos aplicando criterios combinados como Etiquetas (*Tags*), Tipos de Documentos (*Document Types*), Corresponsales (*Correspondents*), rangos de fechas y campos personalizados. Estos filtros avanzados se pueden guardar en la barra lateral como *"Vistas Guardadas"* (*Saved Views*) para consultas recurrentes.

- **Documentación del flujo de Autenticación y Permisos (IAM):**  
  La plataforma utiliza el módulo de autenticación de Django junto a `django-guardian` para implementar control de acceso basado en roles (RBAC) y permisos a nivel de objeto (*Object-level permissions*):
  - **Autenticación:** Acceso mediante inicio de sesión basado en formularios con cookies de sesión seguras o mediante encabezados de autorización HTTP (`Authorization: Token <token>`) para consumo de la API REST.
  - **Permisos y Roles:** Se observó la distinción entre el *Superusuario (Admin)* —con control absoluto sobre la plataforma, creación de usuarios y ajustes de sistema— y los *Usuarios Estándar*, cuyos accesos a lectura, edición o eliminación están estrictamente delimitados según los propietarios del documento (*Owner*) y las listas de control de acceso (ACL) asignadas individualmente o por grupos.

- **Diagrama de Flujo (Catriel Pereira):**

  ```mermaid
  flowchart TD
      A[Usuario / Carpeta Consume] -->|Carga de Documento| B[API Monolito Paperless-ngx]
      B -->|Guarda metadatos iniciales| C[(PostgreSQL)]
      B -->|Encola tarea de procesamiento| D[Redis / Valkey Broker]
      D -->|Consume tarea asíncrona| E[Worker de Celery / OCR]
      E -->|Ejecuta Tesseract / OCRmyPDF| F[Extracción de Texto y PDF procesado]
      F -->|Guarda texto extraído e índice| C
      F -->|Indexa para búsquedas| G[Motor de Búsqueda / Index]
      H[Usuario] -->|Consulta/Búsqueda| B
      B -->|Recupera coincidencias| G
      B -->|Retorna vista y texto OCR| H
  ```

---

#### 1.C. Alex Mamani

##### 1.C.1. Despliegue local de Paperless-ngx

- **Comandos ejecutados y configuración:**
  Para el despliegue local se descargó el proyecto desde GitHub como archivo `.zip`, se descomprimió y se verificó que el proyecto se hubiera descargado correctamente y que su estructura estuviera completa.

```bash
  # Verificación de la estructura del proyecto descomprimido
  ls
  tree docker/compose/

  # Levantamiento de los contenedores desde docker/compose
  docker compose pull
  docker compose up -d
  docker compose ps
```

  ![alt text](images/despliegue-local-Alex.png)
  ![alt text](images/contenedores-config-Alex.png)

- **Evidencia del despliegue:**
  ![alt text](images/evidencia-despliegue1-Alex.png)
  ![alt text](images/evidencia-despliegue2-Alex.png)


- **Identificación de menús y funcionalidades en la UI:**
  - **Módulo / Carga de documentos:** se encuentra en el **Panel de control**, con el botón **Cargar documentos**. También se pueden arrastrar y soltar archivos en cualquier parte de la aplicación. El progreso se observa en la notificación de la campana y en **Tasks**.    
   
  ![alt text](images/upload-doc-Alex.png)   

  - **Módulo / Sección de OCR:** no es una pantalla independiente, se compone de la sección de **Tasks** (estado del procesamiento) y de la pestaña **Contenido** del documento, donde se muestra el texto extraído.    
   
  ![alt text](images/ocr-doc-contenido-Alex.png)     
  ![alt text](images/ocr-tasks-Alex.png)    

  - **Módulo / Sección de Búsqueda:** se encuentra en la barra **Búsqueda** del encabezado. Realiza búsqueda de texto completo con autocompletado, ordena los resultados por relevancia y resalta las coincidencias.   
     
  ![alt text](images/search-Alex.png)   
  

  - **Módulo / Filtrado de documentos:** se encuentra en el menú **Documentos**. Permite filtrar por etiquetas, interlocutores, tipos de documento, rutas de almacenamiento, fechas y campos personalizados. Los filtros pueden guardarse como **Vistas guardadas**.    
   
  ![alt text](images/filter-alex.png)


##### 1.C.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**
  1. Se inició sesión en `http://localhost:8000` con el usuario `paperless`.
  2. En el **Panel de control** se usó el botón **Cargar documentos** para subir el archivo "Comunidad protegida".
  3. La interfaz web envía el archivo a la API del sistema, que lo recibe y lo registra para su procesamiento.
  4. Se verificó el avance del procesamiento en la sección **Tasks**.
  5. Al finalizar, el documento apareció en la sección **Documentos**, donde se validó que quedara registrado correctamente.

- **Documentación del flujo de OCR:**
  - **Mecanismo de activación:** el OCR se activa al cargar el documento. Para este análisis se revisó la sección **Tasks**, donde se consulta el estado de cada procesamiento.
  - **Visualización del resultado:** se abre el documento desde **Documentos** y se accede a la pestaña **Contenido**, donde aparece el texto extraído (URL `localhost:8000/documents/1/content`).
  - **Resultado obtenido:** el documento "Comunidad protegida", de 14 páginas, se procesó completamente y se extrajo su contenido de texto.

- **Documentación del flujo de Búsqueda de Documentos:**
  - **Búsqueda simple:** se escribió un término en la barra **Búsqueda** del encabezado y el sistema devolvió los documentos cuyo contenido coincidía, ordenados por relevancia y con el texto resaltado.

- **Documentación del flujo de Autenticación y Permisos (IAM):**
  - **Autenticación:** se accede con usuario y contraseña desde la pantalla de inicio de sesión. Las aplicaciones externas pueden acceder mediante la API con un token, el cual se consulta en **Mi Perfil**.
  - **Usuarios y grupos:** se gestionan desde **Usuarios & Grupos**, en la sección Administración. Se utilizó el usuario administrador `paperless` y se creó el usuario estándar.
  - **Permisos:** el sistema maneja permisos globales por tipo de objeto y permisos por documento, que se configuran en la pestaña **Permisos**.    

- **Diagrama de Flujo (Alex Mamani):**

```mermaid
  flowchart TD
      U([Usuario]) -->|Sube documento| UI[Interfaz Web]
      UI -->|Envía archivo| API[API del monolito]
      API -->|Registra la tarea| BR[(Broker)]
      BR -->|Entrega la tarea| W[Worker]
      W -->|Aplica OCR| OCR[OCR]
      OCR -->|Texto extraído| W
      W -->|Guarda datos y contenido| DB[(Base de datos)]
      W -->|Actualiza índice| IDX[(Índice de búsqueda)]

      U -->|Revisa estado en Tasks| UI
      U -->|Ve contenido, busca o filtra| UI
      UI -->|Consulta| API
      API -->|Lee contenido / Filtra| DB
      API -->|Busca texto| IDX
      API -->|Resultados| UI
      UI -->|Muestra resultados| U
```
---

#### 1.D. Emanuel Gamarra

##### 1.D.1. Despliegue local de Paperless-ngx

- **Comandos ejecutados y configuración:**

  ```bash
  # Registrar aquí los comandos utilizados para clonar, configurar y levantar con Docker Compose
  ```

- **Evidencia del despliegue:**
  - *Captura del sistema en ejecución (pantalla principal, login, dashboard):*  
    `[Insertar captura de pantalla de Emanuel Gamarra]`

- **Identificación de menús y funcionalidades en la UI:**
  - **Módulo / Sección de OCR:** `[Describir ubicación en UI y opciones encontradas]`
  - **Módulo / Sección de Búsqueda:** `[Describir ubicación en UI y filtros/opciones observadas]`

##### 1.D.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**  
  `[Descripción detallada del paso a paso de carga realizado por Emanuel]`
- **Documentación del flujo de OCR:**  
  `[Mecanismo de activación y visualización del resultado del texto extraído]`
- **Documentación del flujo de Búsqueda de Documentos:**  
  `[Funcionamiento de la búsqueda simple y avanzada, y resultados obtenidos]`
- **Documentación del flujo de Autenticación y Permisos (IAM):**  
  `[Gestión de usuarios, roles, permisos y acceso observados en la plataforma]`
- **Diagrama de Flujo (Emanuel Gamarra):**  
  `[Insertar imagen o diagrama de flujo diseñado por Emanuel]`

---

### 2. Configuración del Repositorio y Organización del Equipo

Para garantizar un flujo de trabajo altamente desacoplado, mantenible y alineado con los estándares del patrón de **Microservicios (Polyrepo)**, el equipo **Dream Team** definió una estrategia de **cuatro repositorios independientes en GitLab**:

1. **Repositorio de Documentación y Artefactos (`analisys-artifacts`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / Analisys Artifacts](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analisys-artifacts)
   - **Propósito:** Alojar la documentación técnica del proyecto Capstone, informes de laboratorio, especificaciones de arquitectura, investigaciones (*spikes*), pruebas de concepto (*POCs*) y modelos LikeC4.
2. **Repositorio del Monolito Legado (`paperless-ngx`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / Paperless-ngx Legacy](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx)
   - **Propósito:** Alojar la base de código del monolito legado de Paperless-ngx (fijado en la versión estable `v3.2.1`), configuraciones de Docker Compose y adaptaciones de la Capa Anticorrupción (ACL) para redirigir peticiones.
3. **Repositorio del Microservicio de OCR (`ocr-service`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / OCR Microservice](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service)
   - **Propósito:** Código fuente independiente del microservicio de OCR (Fase 1), containerizado, con su propio Dockerfile, pipeline CI/CD y pruebas unitarias/integradas.
4. **Repositorio del Microservicio de Búsqueda (`search-service`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / Search Microservice](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/search-service)
   - **Propósito:** Código fuente independiente del microservicio de Búsqueda e Indexación (Fase 2), containerizado, con motor de búsqueda optimizado, Dockerfile y pipeline CI/CD.

---

- **Estructura de Carpetas de los Repositorios:**

  **a) Repositorio `analisys-artifacts` (Documentación & Spikes):**
  ```text
  analisys-artifacts/
  ├── README.md                 # Guía principal del repositorio de artefactos
  ├── architecture/             # Especificaciones arquitectónicas y modelos LikeC4
  │   └── images/               # Diagramas de Contexto y Contenedores exportados (PNG/SVG)
  ├── docs/                     # Investigaciones, especificaciones técnicas y spikes
  ├── labs/                     # Informes de laboratorio semanales (ej. lab01-dreamTeam.md)
  └── pocs/                     # Pruebas de concepto iniciales para microservicios
  ```

  **b) Repositorio `paperless-ngx` (Sistema Monolítico Legado):**
  ```text
  paperless-ngx/
  ├── Dockerfile                # Dockerfile de producción del monolito
  ├── README.md                 # Documentación técnica de desarrollo y despliegue
  ├── docker/
  │   └── compose/              # Orquestación con Docker Compose (docker-compose.yml y .env)
  ├── src/                      # Código fuente del Backend (Django)
  └── src-ui/                   # Código fuente del Frontend (Angular SPA)
  ```

  **c) Repositorio `ocr-service` (Microservicio de OCR - Fase 1):**
  ```text
  ocr-service/
  ├── .gitlab-ci.yml            # Pipeline CI/CD de compilación y publicación
  ├── Dockerfile                # Imagen containerizada del servicio OCR
  ├── README.md                 # Especificaciones de la API REST/gRPC de OCR
  ├── src/                      # Código fuente del motor de OCR
  └── tests/                    # Pruebas unitarias e integradas del microservicio
  ```

  **d) Repositorio `search-service` (Microservicio de Búsqueda - Fase 2):**
  ```text
  search-service/
  ├── .gitlab-ci.yml            # Pipeline CI/CD de compilación y publicación
  ├── Dockerfile                # Imagen containerizada del servicio de búsqueda
  ├── README.md                 # Especificaciones de la API de indexación/búsqueda
  ├── src/                      # Código fuente del motor de búsqueda e índice
  └── tests/                    # Pruebas de rendimiento e integración
  ```

---

- **Resumen del README.md Inicial:**
  - **Objetivo del capstone:** Modernización incremental del sistema de gestión documental monolítico Paperless-ngx mediante la aplicación del patrón *Strangler Fig*, extrayendo de forma aislada y containerizada los módulos críticos de **OCR (Fase 1)** y **Búsqueda (Fase 2)** hacia microservicios independientes sin interrumpir la operación del negocio.
  - **Enlace a la documentación del sistema legado:** [Documentación Oficial de Paperless-ngx](https://docs.paperless-ngx.com/)
  - **Tareas iniciales completadas (Semana 1):**
    1. Despliegue local exitoso del monolito con Docker Compose y fijación de versión inmutable `v3.2.1`.
    2. Mapeo individual de los flujos críticos de la plataforma (Carga, OCR, Búsqueda, IAM).
    3. Creación y estructuración de la estrategia multi-repositorio en GitLab.
    4. Modelado de la arquitectura visual mediante diagramas C4 Nivel 1 (Contexto) y Nivel 2 (Contenedores) en LikeC4.
    5. Configuración del tablero Kanban inicial y desarrollo de la primera sesión de alineación del equipo.

  - **Miembros del grupo y roles iniciales:**

| Nombre Completo | Rol Inicial | Responsabilidad Principal |
| :--- | :--- | :--- |
| **Cristian Galeano** | `Software Architect / Tech Lead` | Definición de límites arquitectónicos, diseño de diagramas C4 y guía técnica del equipo. |
| **Catriel Pereira** | `DevOps & Infrastructure Lead` | Gestión de Docker Compose, estrategia de contenedores, pinning de imágenes y CI/CD en GitLab. |
| **Alex Mamani** | `Backend Developer & Quality Eng.` | Análisis de APIs del monolito, validación de endpoints y diseño de casos de prueba. |
| **Emanuel Gamarra** | `Fullstack Dev & Agile Coordinator` | Gestión del tablero Kanban, coordinación de reuniones de alineación y soporte en flujos UI/UX. |

---

## Actividad 2: Documentación y Modelado Inicial

### 2.1. C4 Nivel 1: Diagrama de Contexto

Representación del sistema Paperless-ngx, sus usuarios principales e integraciones externas, incluyendo la proyección futura de microservicios.

- Diagrama de Contexto (Context View):

  ![C4 Nivel 1 - Contexto](../architecture/images/context_view.png)

---

### 2.2. C4 Nivel 2: Diagrama de Contenedores

Detalle de los contenedores principales: Monolito Paperless-ngx, Base de Datos, Frontend, Futuros Microservicios y Autenticación.

- **Estado Actual (As-Is - Monolito puro):** muestra cómo está construido Paperless-ngx actualmente y como esta su flujo de trabajo. El usuario accede a la interfaz web (SPA), que consume la aplicación web y API REST del monolito. La API y el consumidor de la carpeta `consume` encolan tareas en el broker, haciendo que el worker las toma, procesa los documentos, guarda los metadatos en la base de datos, los archivos en el almacenamiento y actualiza el índice de búsqueda. La autenticación, los usuarios y los permisos se gestionan dentro del monolito. También se observan las integraciones externas actuales: servidores de correo, escáneres o carpetas de red, Apache Tika y Gotenberg.      


  ![C4 Nivel 2 - As Is](../architecture/images/containers_asis.png)  
 
  | Elemento | Tipo | Descripción | Conexiones |
  |---|---|---|---|
  | Web UI (SPA) | Contenedor | Aplicación Angular que corre en el navegador. Se sirve como archivos estáticos desde la aplicación web. | API. |
  | Web Application & REST API | Contenedor | Aplicación Django que atiende HTTP y WebSocket, gestiona autenticación, usuarios y permisos, y sirve la SPA y la API REST. | SPA, broker, base de datos, índice, almacenamiento e IAM. |
  | Task Worker & Scheduler | Contenedor | Proceso Celery que procesa los documentos (OCR, clasificación e indexación), descarga correos y ejecuta tareas programadas. | Broker, base de datos, índice, almacenamiento, correo, Tika y Gotenberg. |
  | Folder Consumer | Contenedor | Proceso que vigila la carpeta `consume` y encola una tarea por cada archivo nuevo. | Escáneres, almacenamiento y broker. |
  | Message Broker | Contenedor | Cola de tareas de Celery (Valkey), caché y canal para las actualizaciones de estado por WebSocket. | API, worker y consumidor. |
  | Database y Full-text Index | Contenedor | PostgreSQL guarda metadatos, etiquetas, usuarios, grupos y permisos. Tantivy guarda el índice de texto completo. | API y worker. |
  | IAM | Sistema externo | Servicio de identidad y acceso propuesto a futuro. | API. |
  | File Storage | Sistema externo | Volúmenes con originales, PDF archivados, miniaturas y exportaciones. | API, worker y consumidor. |
  | Mail Servers, Scanners, Tika y Gotenberg | Sistema externo | Los correos y escáneres entregan archivos. Tika y Gotenberg procesan documentos. | Mail Servers, Tika y Gotenberg con el worker. Scanners con el consumidor. |

- **Fase 1 (To-Be - Extracción del OCR):** muestra la primera etapa de la migración donde el OCR deja de ejecutarse dentro del worker y pasa a un microservicio independiente. Una capa anticorrupción dentro del monolito traduce el documento a una solicitud de OCR y la publica en un broker de eventos. El microservicio la procesa, devuelve el resultado y la capa lo guarda en la base de datos con el modelo actual. El servicio valida sus tokens con el IAM y envía sus métricas a la pila de observabilidad. Los elementos futuros se distinguen por el color ámbar y el borde punteado, y las tecnologías por definir se marcan como TBD.    

  ![C4 Nivel 2 - Fase 1](../architecture/images/containers_phase1.png)  

  | Elemento | Tipo | Cambio | Conexiones |
  |---|---|---|---|
  | Web Application & REST API | Contenedor (modificado) | Ahora envía sus métricas, registros y trazas a observabilidad. | Se agrega: observabilidad. |
  | Task Worker & Scheduler | Contenedor (modificado) | El OCR lo delega a la OCR ACL. | Se agrega: OCR ACL y observabilidad. |
  | Database y Full-text Index | Contenedor (modificado) | La base de datos ahora también guarda el texto extraído que entrega la OCR ACL. | Se agrega: OCR ACL (base de datos). |
  | OCR Anti-Corruption Layer | Capa anticorrupción (nuevo) | Módulo Python dentro del monolito que reemplaza el paso de OCR del worker. Traduce un documento a una solicitud de OCR, la publica y guarda el resultado en el modelo actual. | Worker, Event Broker, microservicio de OCR, base de datos e IAM. |
  | Future OCR Microservice | Microservicio futuro (nuevo) | Servicio independiente que se encargará de la extracción de texto de los escaneos. | Event Broker, OCR ACL, almacenamiento, IAM y observabilidad. |
  | Event Broker | Mensajería futura (nuevo) | Mensajería asíncrona entre el monolito y los microservicios (TBD). Transporta `DocumentReceived` y `OcrCompleted`. | OCR ACL y microservicio de OCR. |
  | Observability Stack | Plataforma futura (nuevo) | Plataforma central de métricas, registros y trazas (TBD). | API, worker y microservicio de OCR. |
  | IAM | Sistema externo (modificado) | Ahora también valida los tokens de la OCR ACL y del microservicio de OCR. | Se agrega: OCR ACL y microservicio de OCR. |
  | File Storage | Sistema externo (modificado) | Ahora también lo lee el microservicio de OCR. | Se agrega: microservicio de OCR. |

  Se mantienen sin cambios: Web UI (SPA), Folder Consumer, Message Broker y Mail Servers, Scanners, Tika y Gotenberg. Microservicio extraído en esta fase:

  | Microservicio | Descripción | Se comunica con |
  |---|---|---|
  | Future OCR Microservice | Se encargará de la extracción de texto de los escaneos. El monolito conserva los documentos y metadatos. | Event Broker, OCR ACL, IAM, File Storage y Observability Stack. |

- **Fase 2 (To-Be - Extracción de la Búsqueda):** muestra la arquitectura con OCR y Búsqueda extraídos como microservicios. Una segunda capa anticorrupción envía las consultas de la API al servicio de búsqueda junto con el contexto del usuario. El servicio devuelve los identificadores coincidentes y el monolito los filtra por permisos antes de responder. La indexación se dispara con el evento que publica el servicio de OCR al terminar. El monolito conserva los documentos, los metadatos y los permisos, mientras que el IAM y la observabilidad son transversales a todos los servicios.     

  ![C4 Nivel 2 - Fase 2](../architecture/images/containers_phase2.png)    

  | Elemento | Tipo | Cambio | Conexiones |
  |---|---|---|---|
  | Web Application & REST API | Contenedor (modificado) | Las búsquedas las delega a la Search ACL. | Se agrega: Search ACL. |
  | Database y Full-text Index | Contenedor (modificado) | La base de datos ahora también la usa la Search ACL para filtrar por permisos. | Se agrega: Search ACL (base de datos). |
  | Search Anti-Corruption Layer | Capa anticorrupción (nuevo) | Módulo Python dentro del monolito que reemplaza las llamadas al índice en disco. Envía las consultas al microservicio de búsqueda y aplica el filtro de permisos. | API, microservicio de búsqueda, base de datos e IAM. |
  | Future Search Microservice | Microservicio futuro (nuevo) | Servicio independiente que se encargará de la indexación y las consultas. | Search ACL, Event Broker, IAM y observabilidad. |
  | Event Broker | Mensajería futura (modificado) | Ahora también transporta `IndexRequested`. | Se agrega: microservicio de búsqueda. |
  | Observability Stack | Plataforma futura (modificado) | Ahora también recibe los datos del microservicio de búsqueda. | Se agrega: microservicio de búsqueda. |
  | IAM | Sistema externo (modificado) | Ahora también valida los tokens de la Search ACL y del microservicio de búsqueda. | Se agrega: Search ACL y microservicio de búsqueda. |

  Se mantienen sin cambios: Web UI (SPA), Task Worker & Scheduler, Folder Consumer, Message Broker, OCR ACL, Future OCR Microservice, File Storage y Mail Servers, Scanners, Tika y Gotenberg. Microservicios extraídos hasta esta fase:

  | Microservicio | Descripción | Se comunica con |
  |---|---|---|
  | Future OCR Microservice | Se mantiene igual que en la Fase 1. | Event Broker, OCR ACL, IAM, File Storage y Observability Stack. |
  | Future Search Microservice | Se encargará de la indexación y las consultas. El monolito conserva los permisos y las reglas de filtrado. | Search ACL, Event Broker, IAM y Observability Stack. |

---

### 2.3. Documentación de Decisiones de Arquitectura

- **Explicación de las elecciones realizadas:**  
  `[Justificar la delimitación de responsabilidades y fronteras de microservicios]`
- **Tecnologías observadas en el sistema legado:**  
  - **Backend:** `[Indicar tecnologías observadas]`
  - **Frontend:** `[Indicar tecnologías observadas]`
  - **Base de Datos y Broker:** `[Indicar tecnologías observadas]`
  - **Contenedorización:** `[Indicar tecnologías observadas]`
- **Desafíos previstos por el grupo para la migración:**  
  1. `[Primer desafío técnico identificado]`
  2. `[Segundo desafío técnico identificado]`
  3. `[Tercer desafío técnico identificado]`

---

## Actividad 3: Agile y Backlog Inicial

### 3.1. Configuración del Tablero de Tareas

- **Herramienta utilizada:** `[Trello / Jira / GitLab Issues / GitHub Projects]`
- **Enlace al Tablero Kanban:** `[Insertar URL del tablero]`
- **Captura del Tablero Kanban en Ejecución:**  
  `[Insertar captura de pantalla del tablero]`

- **Estructura del Backlog Inicial:**

| ID Tarea | Descripción de la Tarea | Responsable | Estado | Plazo Inicial |
| :--- | :--- | :--- | :--- | :--- |
| **TSK-01** | `[Descripción de la tarea]` | `[Responsable]` | `[Estado]` | `[Fecha]` |
| **TSK-02** | `[Descripción de la tarea]` | `[Responsable]` | `[Estado]` | `[Fecha]` |
| **TSK-03** | `[Descripción de la tarea]` | `[Responsable]` | `[Estado]` | `[Fecha]` |
| **TSK-04** | `[Descripción de la tarea]` | `[Responsable]` | `[Estado]` | `[Fecha]` |
| **TSK-05** | `[Descripción de la tarea]` | `[Responsable]` | `[Estado]` | `[Fecha]` |

---

### 3.2. Primera Reunión de Alineación

- **Modalidad y Fecha:** `[Presencial / Online / Fecha]`
- **Canal de Comunicación Oficial del Equipo:** `[Slack / Discord / WhatsApp / Telegram]`
- **Acta Resumida de la Reunión:**

> #### Acta de Reunión 1: Alineación Inicial Dream Team
>
> **Asistentes:** Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra  
> **Objetivo:** `[Objetivo de la reunión]`
>
> **Puntos Tratados:**
>
> 1. `[Primer punto tratado]`
> 2. `[Segundo punto tratado]`
> 3. `[Tercer punto tratado]`
>
> **Acuerdos y Próximos Pasos:**
>
> - `[Primer acuerdo o compromiso]`
> - `[Segundo acuerdo o compromiso]`
> - `[Tercer acuerdo o compromiso]`
>
> *Evidencia o Captura de la Reunión:*  
> `[Insertar captura de la reunión online o chat del equipo]`

---

## Reflexión Grupal e Individual

### Aprendizajes Clave

- **Cristian Galeano:** `[Reflexión individual sobre aprendizajes obtenidos]`
- **Catriel Pereira:** Durante este laboratorio comprendí el funcionamiento interno y la arquitectura monolítica de Paperless-ngx mediante su despliegue con Docker Compose. Pude analizar la interacción entre el servidor web en Django, la base de datos PostgreSQL y el broker Redis/Valkey para delegar las tareas pesadas de OCR y procesamiento a workers asíncronos de Celery sin bloquear la interfaz. Mapear los flujos críticos de ingesta, extracción de texto y búsqueda me permitió identificar con claridad los puntos de integración y los principales desafíos técnicos para desacoplar estos módulos en futuros microservicios independientes.
- **Alex Mamani:** Con este laboratorio aprendí cómo funciona internamente un sistema legado y qué estrategias de escalamiento se pueden aplicar para trabajar con él. También pude analizar su estructura y cómo está construido en contenedores con Docker, además de estudiar las funcionalidades de la aplicación. Asimismo, comprendí sus flujos críticos, que son muy importantes para avanzar con el nuevo sistema, el cual nos servirá para escalar y mejorar de manera óptima el sistema que ya teníamos.  
- **Emanuel Gamarra:** `[Reflexión individual sobre aprendizajes obtenidos]`

### Próximos Desafíos Identificados

- `[Primer desafío para las siguientes fases]`
- `[Segundo desafío para las siguientes fases]`
