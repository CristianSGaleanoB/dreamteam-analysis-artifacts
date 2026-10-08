# Software Development 6: Laboratory 1

**Estudiantes / Equipo:** Dream Team (Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra)  
**Institución:** Jala University  
**Materia:** Software Development 6  
**Documento:** Análisis Inicial del Sistema Legado y Configuración del Entorno  
**Fecha:** 4 de octubre, 2026  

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

  Se siguió la sección *Docker Compose Install* de la documentación oficial (`docs/setup.md`, publicada en docs.paperless-ngx.com), trabajando directamente en la carpeta `docker/compose` del repositorio, donde ya están `docker-compose.postgres.yml`, `docker-compose.env` y `.env`. Se eligió la variante PostgreSQL, que la documentación recomienda para instalaciones nuevas. En `docker-compose.env` se editó a mano la clave secreta (`PAPERLESS_SECRET_KEY`, obligatoria, con un valor de prueba) y, para que el superusuario quede creado al arrancar, se agregaron las variables `PAPERLESS_ADMIN_USER`, `PAPERLESS_ADMIN_PASSWORD` y `PAPERLESS_ADMIN_MAIL` (usuario `Cris26`, contraseña de prueba). Entorno: Windows 11, Docker Desktop (Docker 28.4.0, Compose v2.39.2) y Paperless-ngx v3.2.1.

  ```powershell
  # 1. Ubicarse en la carpeta de Docker Compose del repositorio
  cd docker\compose

  # 2. Editar docker-compose.env con un editor de texto:
  #    - PAPERLESS_SECRET_KEY=<valor de prueba>  (reemplaza el valor por defecto change-me)
  #    - agregar al final del archivo:
  #        PAPERLESS_ADMIN_USER=Cris26
  #        PAPERLESS_ADMIN_PASSWORD=123
  #        PAPERLESS_ADMIN_MAIL=cris26@example.com

  # 3. Descargar las imágenes y levantar los contenedores
  docker compose -f docker-compose.postgres.yml pull
  docker compose -f docker-compose.postgres.yml up -d
  docker compose -f docker-compose.postgres.yml ps
  ```

  Se levantan tres contenedores: `db` (PostgreSQL 18), `broker` (Valkey, compatible con Redis) y `webserver`, que ejecuta en un mismo contenedor el servidor web, el worker de Celery, el planificador y el consumidor de la carpeta `consume`. La aplicación queda publicada en el puerto 8000. Se usó la imagen publicada `ghcr.io/paperless-ngx/paperless-ngx:latest`; no se construyó desde el código fuente.

  ![Config Cristian](images/lab01/config-Cristian.png)

  ![Pull Cristian](images/lab01/pull-Cristian.png)

  ![Up y ps Cristian](images/lab01/up-ps-Cristian.png)

- **Evidencia del despliegue:**

  Al abrir `http://localhost:8000` aparece la pantalla de inicio de sesión. El superusuario `Cris26` se creó automáticamente al arrancar el contenedor, a partir de las variables definidas en `docker-compose.env`. Por eso no se muestra el formulario de registro de la primera cuenta que aparece cuando no existe ningún usuario.

  ![Login Cristian](images/lab01/login-Cristian.png)

  ![Dashboard Cristian](images/lab01/dashboard-Cristian.png)

- **Identificación de menús y funcionalidades en la UI:**

  - **Módulo / Sección de OCR:** no es una pantalla independiente, se compone de tres partes:
    - **Configuración → Ajustes de OCR** (sección Administración): permite ajustar Tipo de Salida, Idioma, Páginas, Modo, Archive File Generation, Imagen DPI, Limpiar, Corregir sesgo, Rotar páginas, Umbral de rotación de páginas, Máx. píxeles de imagen, Estrategia de Conversión de Color y Parámetros OCR. Más abajo hay opciones para un motor de OCR remoto (Remote OCR Engine, API Key, Endpoint y Mode). No se modificó ningún valor.
    - **Tasks** (sección Administración): muestra el estado de cada procesamiento.
    - Pestaña **Contenido** del documento: muestra el texto extraído.

    ![Módulo OCR Cristian](images/lab01/modulo-OCR-Cristian.png)

    ![Tasks Cristian](images/lab01/ocr-tasks-Cristian.png)

  - **Módulo / Sección de Búsqueda:** se encuentra en dos lugares:
    - La barra **Búsqueda** del encabezado, que muestra los documentos coincidentes mientras se escribe.
    - El menú **Documentos**, que tiene un selector de modo de búsqueda (*Título*, *Título y contenido*, *NSF*, *Tipo archivo*, *Duplicates* y *Búsqueda avanzada*) y filtros por Etiquetas, Interlocutor, Tipo de documento, Ruta de almacenamiento, Fechas y Permisos. También hay un botón **Vistas** y una entrada **Vistas guardadas** en la barra lateral, que no se probaron en este laboratorio.

    ![Búsqueda Cristian](images/lab01/search-Cristian.png)

    ![Filtros de búsqueda Cristian](images/lab01/search-module-Cristian.png)

##### 1.A.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**
  1. Se inició sesión en `http://localhost:8000` con el usuario `Cris26`.
  2. En el **Panel de control** se usó el botón **Cargar documentos** y se seleccionó la imagen `invoice-acme.png`, una factura de prueba con el texto "INVOICE 2026-001, Customer: Acme Corporation, Service: Software migration consulting, Total amount: 1500 dollars".
  3. Una tarjeta en la esquina inferior derecha mostró "Procesando documento…" mientras se ejecutaba la tarea en segundo plano.
  4. En **Tasks → Recently completed** la tarea aparece como "Procesar Archivo" con origen "Interfaz de usuario web" y el resultado "Success. New document id 1 created". Junto a ella aparece la tarea programada "Buscar correo", que Paperless ejecuta por su cuenta.
  5. El documento apareció en **Documentos** con el título `invoice-acme`.

  Según la documentación y el código, la misma tarea de consumo también se ejecuta cuando se copia un archivo a la carpeta `consume`, cuando llega un correo (menú **Correo**) o cuando se envía un archivo por la API REST. En este laboratorio solo se probó la carga desde la interfaz web.

  La captura muestra el selector de archivos con `invoice-acme.png` seleccionado, después de hacer clic en **Cargar documentos**.

  ![Carga de documento](images/lab01/upload-document-Cristian.png)

  ![Lista de documentos](images/lab01/documentos-lista-Cristian.png)

- **Documentación del flujo de OCR:**
  - **Mecanismo de activación:** el OCR se ejecuta de forma automática durante el consumo del documento, sin ninguna acción adicional del usuario. En los registros del contenedor (`docker compose logs webserver`) se observó que OCRmyPDF detectó que el archivo era una imagen, la convirtió a PDF, ejecutó el reconocimiento de texto y generó un PDF/A-2b. La tarea terminó en unos 4 segundos con el mensaje `consumption finished`.
  - **Visualización del resultado:** al abrir el documento desde **Documentos** y seleccionar la pestaña **Contenido**, se muestra el texto extraído junto a la vista previa. El texto coincidió con el de la factura: "INVOICE 2026-001 / Customer: Acme Corporation / Service: Software migration consulting / Total amount: 1500 dollars / Date: 2 October 2026".

  ![Contenido OCR Cristian](images/lab01/ocr-doc-contenido-Cristian.png)

- **Documentación del flujo de Búsqueda de Documentos:**
  - **Búsqueda simple:** se escribió `consu`, el inicio de la palabra `consulting`, en la barra **Búsqueda** del encabezado. Esa palabra no está en el título (`invoice-acme`) ni en etiquetas, solo existe en el texto extraído por el OCR. El sistema devolvió el documento mientras se escribía, lo que confirma que la búsqueda se hace sobre el contenido y no solo sobre los títulos.
  - **Búsqueda y filtros en la lista de documentos:** el menú **Documentos** ofrece el selector de modo (*Título*, *Título y contenido*, *NSF*, *Tipo archivo*, *Duplicates*, *Búsqueda avanzada*) y los filtros por Etiquetas, Interlocutor, Tipo de documento, Ruta de almacenamiento, Fechas y Permisos. En este laboratorio no se probó el modo *Búsqueda avanzada* ni se guardó una vista.

- **Documentación del flujo de Autenticación y Permisos (IAM):**
  - **Autenticación:** el superusuario `Cris26` se crea al arrancar el contenedor con las variables `PAPERLESS_ADMIN_USER` y `PAPERLESS_ADMIN_PASSWORD`. Si no se definen esas variables, el primer acceso a la aplicación solicita registrar la primera cuenta, que queda como superusuario. Después se accede con usuario y contraseña desde la pantalla de inicio de sesión. La API REST admite además autenticación con token. La documentación oficial recomienda crear una cuenta de usuario separada para el uso diario, porque el superusuario tiene acceso total a todos los objetos y documentos. No se probaron inicio de sesión con proveedores externos ni doble factor de autenticación.
  - **Usuarios y grupos:** se gestionan desde **Usuarios & Grupos**, en la sección Administración, con los botones *Añadir usuario* y *Añadir grupo*. En una instalación nueva solo existe el superusuario inicial (`Cris26`) y no hay grupos.
  - **Permisos:** cada documento tiene una pestaña **Permisos** con un *Propietario* (en la prueba, `Cris26`) y listas de usuarios y grupos con permiso de *Vista* y de *Edición*. Los permisos de edición también conceden permisos de visualización. La pantalla indica que los objetos sin propietario pueden ser vistos y editados por todos los usuarios.

  ![Usuarios y grupos](images/lab01/usuarios-grupos-Cristian.png)

  ![Permisos del documento](images/lab01/permisos-doc-Cristian.png)

- **Diagrama de Flujo (Cristian Galeano):**

  ```mermaid
  flowchart TD
      U([Usuario]) -->|Inicia sesión| UI[Interfaz web]
      UI -->|Credenciales| API[API del monolito]
      API -->|Valida usuario y permisos| DB[(PostgreSQL)]

      U -->|Sube documento| UI
      UI -->|Envía archivo| API
      API -->|Encola tarea de consumo| BR[(Broker Valkey)]
      CF[Carpeta consume] -->|Archivo nuevo| BR
      BR -->|Entrega la tarea| W[Worker Celery]
      W -->|Ejecuta OCRmyPDF| OCR[Texto extraído y PDF/A]
      OCR -->|Resultado| W
      W -->|Guarda documento y contenido| DB
      W -->|Actualiza el índice| IDX[(Índice de búsqueda)]

      U -->|Busca o filtra| UI
      UI -->|Consulta| API
      API -->|Busca texto| IDX
      API -->|Filtra por permisos| DB
      API -->|Resultados y pestaña Contenido| UI
      UI -->|Muestra resultados| U
  ```

---

#### 1.B. Catriel Pereira

##### 1.B.1. Despliegue local de Paperless-ngx

- **Comandos ejecutados y configuración:**

  ![Clone Catriel](images/lab01/clone-Catriel.png)

  ![Config Catriel](images/lab01/config-Catriel.png)

  ![Pull Catriel](images/lab01/pull-Catriel.png)

- **Evidencia del despliegue:**

  ![alt text](images/lab01/login-Catriel.png)

  ![alt text](images/lab01/dashboard-Catriel.png)

- **Identificación de menús y funcionalidades en la UI:**

  OCR

  ![alt text](images/lab01/modulo-OCR-Catriel.png)
  
  ![alt text](images/lab01/upload-Document-Catriel.png)

  Search

  ![alt text](images/lab01/search-Catriel.png)
  
  ![alt text](images/lab01/search-module-Catriel.png)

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

  ![alt text](images/lab01/despliegue-local-Alex.png)

  ![alt text](images/lab01/contenedores-config-Alex.png)

- **Evidencia del despliegue:**

  ![alt text](images/lab01/evidencia-despliegue1-Alex.png)

  ![alt text](images/lab01/evidencia-despliegue2-Alex.png)

- **Identificación de menús y funcionalidades en la UI:**

  - **Módulo / Carga de documentos:** se encuentra en el **Panel de control**, con el botón **Cargar documentos**. También se pueden arrastrar y soltar archivos en cualquier parte de la aplicación. El progreso se observa en la notificación de la campana y en **Tasks**.

  ![alt text](images/lab01/upload-doc-Alex.png)

  - **Módulo / Sección de OCR:** no es una pantalla independiente, se compone de la sección de **Tasks** (estado del procesamiento) y de la pestaña **Contenido** del documento, donde se muestra el texto extraído.

  ![alt text](images/lab01/ocr-doc-contenido-Alex.png)

  ![alt text](images/lab01/ocr-tasks-Alex.png)

  - **Módulo / Sección de Búsqueda:** se encuentra en la barra **Búsqueda** del encabezado. Realiza búsqueda de texto completo con autocompletado, ordena los resultados por relevancia y resalta las coincidencias.

  ![alt text](images/lab01/search-Alex.png)
  
  - **Módulo / Filtrado de documentos:** se encuentra en el menú **Documentos**. Permite filtrar por etiquetas, interlocutores, tipos de documento, rutas de almacenamiento, fechas y campos personalizados. Los filtros pueden guardarse como **Vistas guardadas**.

  ![alt text](images/lab01/filter-alex.png)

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

  Para el despliegue local se utilizó la configuración Docker Compose con PostgreSQL incluida en el repositorio de Paperless-ngx descargado desde la rama `main`. Por último, se generó una clave secreta propia para la aplicación.

  Se utilizó `docker-compose.postgres.yml` como configuración base del despliegue. Esta configuración levanta los servicios de PostgreSQL, Valkey como broker y el servidor principal de Paperless-ngx.

  ```bash
  # Ubicarse en la configuración Docker
  cd docker/compose

  # Crear el archivo Compose utilizado para el despliegue
  cp docker-compose.postgres.yml docker-compose.yml

  # Descargar las imágenes requeridas
  docker compose pull

  # Levantar los servicios
  docker compose up -d

  # Verificar el estado de los contenedores
  docker compose ps
  ```

- **Evidencia del despliegue:**

  El sistema fue desplegado localmente mediante Docker Compose. Se verificó la ejecución de los servicios broker, db y webserver, quedando la aplicación disponible mediante el puerto 8000.
  
  ![alt text](images/lab01/despliegue-local-Emanuel.png)

  Al acceder a <http://localhost:8000> se mostró la interfaz de autenticación de Paperless-ngx y posteriormente el panel principal de la aplicación.

  ![`\[Insertar captura de pantalla de Emanuel Gamarra\]`](images/lab01/evidencia-dashboard-Emanuel.png)

  ![`\[Insertar captura de pantalla de Emanuel Gamarra\]`](images/lab01/evidencia-login-Emanuel.png)

- **Identificación de menús y funcionalidades en la UI:**

  - **Módulo / Sección de OCR:**
    El OCR no se presenta como un único módulo independiente dentro de la interfaz. Su configuración se encuentra en **Configuración -> Ajustes de OCR**, donde se pueden observar opciones relacionadas con el idioma, modo de procesamiento, rotación, limpieza y generación del archivo procesado. El estado del procesamiento puede consultarse desde **Tasks**, mientras que el texto extraído se visualiza posteriormente desde la pestaña **Contenido** de cada documento.

    ![alt text](images/lab01/ocr-settings-Emanuel.png)

  - **Módulo / Sección de Búsqueda:** La funcionalidad de búsqueda está integrada principalmente en la sección **Documentos**, donde se muestra búsqueda textual y diferentes opciones de filtrado. La interfaz permite combinar la búsqueda con criterios como etiquetas, interlocutores, tipos de documento, fechas y otros atributos del documento.

    ![alt text](images/lab01/search-module-Emanuel.png)

##### 1.D.2. Mapeo de Flujos Críticos

- **Documentación del flujo de Carga de Documentos:**  
  Se inició sesión en Paperless-ngx y se utilizó la opción **Cargar documentos** para subir un archivo de prueba desde la interfaz web. Una vez seleccionado el archivo, el sistema inició automáticamente su procesamiento en segundo plano. El estado de la operación pudo observarse desde la sección **Tasks** y, al finalizar, el documento quedó disponible en la sección **Documentos**.

  ![alt text](images/lab01/doc-uploaded-Emanuel.png)

  ![alt text](images/lab01/ocr-tasks-Emanuel.png)

- **Documentación del flujo de OCR:**  
  El OCR se activó automáticamente después de cargar el documento, sin necesidad de iniciar manualmente el reconocimiento. El procesamiento se realizó en segundo plano y su estado pudo verificarse desde **Tasks**. Una vez completado, el texto extraído quedó disponible al abrir el documento y acceder a la pestaña **Contenido**.

  La prueba permitió comprobar que Paperless-ngx transforma el contenido del archivo en texto consultable dentro de la plataforma.

  ![alt text](images/lab01/ocr-content-Emanuel.png)

- **Documentación del flujo de Búsqueda de Documentos:**  
  
  Para comprobar la búsqueda se utilizó una palabra presente dentro del contenido extraído por OCR y que no formaba parte del título del archivo. Específicamente, se buscó el término `kill`, visible dentro del contenido del documento procesado. Al introducir este término, Paperless-ngx devolvió el documento correspondiente, confirmando que la búsqueda puede trabajar sobre el contenido extraído mediante OCR.

  ![alt text](images/lab01/search-result-Emanuel.png)

- **Documentación del flujo de Autenticación y Permisos (IAM):**  
  El acceso a Paperless-ngx se realiza mediante autenticación con usuario y contraseña. Para la prueba se utilizó el usuario administrador creado durante la configuración inicial.

  La gestión de usuarios y grupos se encuentra en la sección **Usuarios & Grupos**, donde es posible crear y administrar cuentas y grupos de acceso.

  A nivel de documentos, Paperless-ngx permite definir un propietario y asignar permisos de visualización o edición a usuarios y grupos específicos. Esto permite controlar qué usuarios pueden consultar o modificar cada documento dentro del sistema.

  ![alt text](images/lab01/users-groups-Emanuel.png)

  ![alt text](images/lab01/document-permissions-Emanuel.png)

- **Diagrama de Flujo (Emanuel Gamarra):**  
  
```mermaid
flowchart TD
    U([Usuario]) -->|Inicia sesión| UI[Interfaz Web Paperless-ngx]

    UI -->|Valida acceso| AUTH[Autenticación y permisos]
    AUTH -->|Usuario<br> autorizado| UI

    U -->|Carga documento| UI
    UI -->|Envía archivo| API[Backend Paperless-ngx]

    API -->|Registra procesamiento| BR[(Broker)]
    BR -->|Entrega tarea| WK[Worker de procesamiento]

    WK -->|Ejecuta OCR| OCR[Extracción de texto]
    OCR -->|Texto<br> procesado| WK

    WK -->|Guarda documento<br> y contenido| DB[(PostgreSQL)]
    WK -->|Actualiza índice| IDX[(Índice de búsqueda)]

    U -->|Realiza<br> búsqueda| UI
    UI -->|Consulta término| API
    API -->|Busca<br> coincidencias| IDX
    API -->|Valida acceso<br> al documento| DB

    API -->|Retorna resultados| UI
    UI -->|Muestra documento<br> y contenido| U
  ```

---

### 2. Configuración del Repositorio y Organización del Equipo

Para garantizar un flujo de trabajo desacoplado, mantenible y alineado con los estándares del patrón de microservicios, definimos una estrategia de **cuatro repositorios independientes en GitLab**:

1. **Repositorio de Documentación y Artefactos (`analisys-artifacts`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / Analisys Artifacts](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analisys-artifacts)
   - **Propósito:** Alojar la documentación técnica del proyecto Capstone, informes de laboratorio, especificaciones de arquitectura, investigaciones (*spikes*), pruebas de concepto (*POCs*) y modelos LikeC4.
2. **Repositorio del Monolito Legado (`paperless-ngx`):**
   - **Enlace al Repositorio:** [GitLab - DreamTeam / Paperless-ngx Legacy](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/paperless-ngx)
   - **Propósito:** Alojar la base de código del monolito legado de Paperless-ngx (fijado en la versión estable `v3.2.1`), configuraciones de Docker Compose y adaptaciones de la Capa Anticorrupción (ACL) para redirigir peticiones.
3. **Repositorio del Microservicio de OCR (`ocr-service`):**
   - **Futuro Enlace al Repositorio:** [GitLab - DreamTeam / OCR Microservice](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/ocr-service)
   - **Propósito:** Código fuente independiente del microservicio de OCR (Fase 1), containerizado, con su propio Dockerfile, pipeline CI/CD y pruebas unitarias/integradas.
4. **Futuro Repositorio del Microservicio de Búsqueda (`search-service`):**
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
  - Consulta el [README.md principal del repositorio de documentacion](https://gitlab.com/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/analysis-artifacts/-/blob/main/README.md?ref_type=heads) para el detalle del objetivo del Capstone, enlace a la documentación del sistema legado, tareas completadas y la tabla con nombres y roles iniciales del equipo.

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
  | --- | --- | --- | --- |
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
  | --- | --- | --- | --- |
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
  | --- | --- | --- |
  | Future OCR Microservice | Se encargará de la extracción de texto de los escaneos. El monolito conserva los documentos y metadatos. | Event Broker, OCR ACL, IAM, File Storage y Observability Stack. |

- **Fase 2 (To-Be - Extracción de la Búsqueda):** muestra la arquitectura con OCR y Búsqueda extraídos como microservicios. Una segunda capa anticorrupción envía las consultas de la API al servicio de búsqueda junto con el contexto del usuario. El servicio devuelve los identificadores coincidentes y el monolito los filtra por permisos antes de responder. La indexación se dispara con el evento que publica el servicio de OCR al terminar. El monolito conserva los documentos, los metadatos y los permisos, mientras que el IAM y la observabilidad son transversales a todos los servicios.

  ![C4 Nivel 2 - Fase 2](../architecture/images/containers_phase2.png)

  | Elemento | Tipo | Cambio | Conexiones |
  | --- | --- | --- | --- |
  | Web Application & REST API | Contenedor (modificado) | Las búsquedas las delega a la Search ACL. | Se agrega: Search ACL. |
  | Database y Full-text Index | Contenedor (modificado) | La base de datos ahora también la usa la Search ACL para filtrar por permisos. | Se agrega: Search ACL (base de datos). |
  | Search Anti-Corruption Layer | Capa anticorrupción (nuevo) | Módulo Python dentro del monolito que reemplaza las llamadas al índice en disco. Envía las consultas al microservicio de búsqueda y aplica el filtro de permisos. | API, microservicio de búsqueda, base de datos e IAM. |
  | Future Search Microservice | Microservicio futuro (nuevo) | Servicio independiente que se encargará de la indexación y las consultas. | Search ACL, Event Broker, IAM y observabilidad. |
  | Event Broker | Mensajería futura (modificado) | Ahora también transporta `IndexRequested`. | Se agrega: microservicio de búsqueda. |
  | Observability Stack | Plataforma futura (modificado) | Ahora también recibe los datos del microservicio de búsqueda. | Se agrega: microservicio de búsqueda. |
  | IAM | Sistema externo (modificado) | Ahora también valida los tokens de la Search ACL y del microservicio de búsqueda. | Se agrega: Search ACL y microservicio de búsqueda. |

  Se mantienen sin cambios: Web UI (SPA), Task Worker & Scheduler, Folder Consumer, Message Broker, OCR ACL, Future OCR Microservice, File Storage y Mail Servers, Scanners, Tika y Gotenberg. Microservicios extraídos hasta esta fase:

  | Microservicio | Descripción | Se comunica con |
  | --- | --- | --- |
  | Future OCR Microservice | Se mantiene igual que en la Fase 1. | Event Broker, OCR ACL, IAM, File Storage y Observability Stack. |
  | Future Search Microservice | Se encargará de la indexación y las consultas. El monolito conserva los permisos y las reglas de filtrado. | Search ACL, Event Broker, IAM y Observability Stack. |

---

### 2.3. Documentación de Decisiones de Arquitectura

- **Explicación de las elecciones realizadas:**  

  - **Migración incremental en lugar de reescritura completa**
  
    La estrategia propuesta sigue una modernización incremental del sistema legado, evitando reemplazar todo Paperless-ngx de una sola vez. El monolito continúa siendo responsable de los documentos, metadatos, usuarios y permisos, mientras que las funcionalidades de OCR y búsqueda se extraen progresivamente como servicios independientes. Esta separación permite reducir el riesgo de la migración y conservar el funcionamiento actual del sistema durante cada etapa.

  - **OCR y Búsqueda como límites de microservicios**

    Se seleccionaron **OCR y Búsqueda** como las fronteras iniciales de microservicios porque representan responsabilidades específicas y claramente diferenciadas dentro del procesamiento documental.

    En la **Fase 1**, el OCR se extrae primero como una tarea de procesamiento especializada que se delega a un nuevo microservicio de extracción de texto sin trasladar la lógica, documentos o metadatos de Paperless-ngx; de manera similar, en la **Fase 2** la funcionalidad de Búsqueda se desacopla para responsabilizarse de la indexación y consultas, permitiendo que este nuevo servicio devuelva coincidencias sin asumir directamente las reglas de autorización y permisos que todavía pertenecen al monolito legado.

  - **Uso de Anti-Corruption Layers**

    Para integrar los nuevos servicios se definieron **capas anticorrupción (Anti-Corruption Layers)** dentro del monolito. Estas capas funcionan como una frontera entre Paperless-ngx y los microservicios, traduciendo las operaciones y datos del modelo legado hacia las interfaces de los nuevos componentes. En el caso del OCR, esta reemplaza progresivamente el paso de reconocimiento ejecutado dentro del worker, mientras que la ACL de búsqueda intercepta las consultas que anteriormente se dirigían directamente al índice local.

    Esta separación evita que los microservicios dependan directamente de la estructura interna del monolito y permite que Paperless-ngx mantenga temporalmente sus modelos, reglas y contratos existentes. Así, los nuevos servicios pueden evolucionar de manera independiente mientras la migración avanza de forma controlada.

  - **Estrategias de comunicación según el tipo de operación**

    No todas las funciones extraídas requieren el mismo tipo de integración. Para OCR se plantea una comunicación principalmente asíncrona, adecuada para tareas de procesamiento que pueden ejecutarse en segundo plano sin bloquear al usuario. En cambio, la búsqueda requiere una respuesta más inmediata, por lo que la consulta se envía al microservicio y el resultado retorna al monolito para aplicar permisos y responder al usuario.

  - **Responsabilidades que permanecen en el monolito**

    Durante las primeras fases, Paperless-ngx conserva la propiedad de los documentos, metadatos, usuarios, permisos y reglas de autorización. Esta decisión reduce el alcance de la migración y evita duplicar lógica sensible mientras los microservicios de OCR y búsqueda todavía están siendo extraídos. En especial, la búsqueda devuelve coincidencias, pero el monolito mantiene el filtrado final según permisos.

- **Tecnologías observadas en el sistema legado:**

  - **Backend:** Python, Django, Django REST Framework y Celery.
  - **Frontend:** Angular con TypeScript, implementado como SPA.
  - **Base de Datos y Broker:** PostgreSQL como base de datos, Valkey como broker de tareas y Tantivy para el índice de búsqueda de texto completo.
  - **Contenedorización:** Docker y Docker Compose para el despliegue y ejecución de los servicios.

- **Desafíos previstos por el grupo para la migración:**  

  1. **Mantener compatibilidad durante la extracción del OCR:**  
     El nuevo microservicio deberá integrarse sin alterar el flujo actual de carga y procesamiento de documentos. La capa anticorrupción deberá traducir correctamente las solicitudes y resultados para que el monolito continúe trabajando con su modelo existente.

  2. **Mantener consistencia entre OCR, indexación y búsqueda:**  
     Al separar estas responsabilidades entre distintos servicios, será necesario coordinar correctamente los eventos y resultados para evitar documentos procesados pero no indexados, datos desactualizados o inconsistencias entre el contenido extraído y los resultados de búsqueda.

  3. **Preservar autenticación y permisos entre servicios:**  
     La migración deberá garantizar que los nuevos microservicios respeten el contexto de seguridad existente. El monolito continuará administrando usuarios y permisos, por lo que las integraciones deberán validar identidad y evitar que los servicios externos expongan información sin autorización.

---

## Actividad 3: Agile y Backlog Inicial

### 3.1. Configuración del Tablero de Tareas

- **Herramienta utilizada:**  Gitlab Issues
- **Enlace al Tablero Gitlab Issues:** <https://gitlab.com/groups/jala-university1/cohort-3/ES.CSSD-365.GA.T2.26.M2/SC/dreamteam/-/boards#/>
- **Captura del Tablero en Ejecución:**

![alt text](images/lab01/issue-board.png)

Con las issues de este sprint 0

![alt text](images/lab01/board-issues-sprint-0.png)

- **Estructura del Backlog Inicial:**

| ID Tarea | Descripción de la Tarea | Responsable | Estado | Plazo Inicial |
| :--- | :--- | :--- | :--- | :--- |
| **US-001** | Despliegue local del monolito legado Paperless-ngx con Docker Compose | Equipo | Done | Semana 1 |
| **US-002** | Mapeo de flujos críticos del sistema (Upload, OCR, Búsqueda, IAM) | Equipo | Done | Semana 1 |
| **US-003** | Modelado visual C4 de la arquitectura As-Is y las Fases To-Be 1 y 2 | Alex / Emanuel | Done | Semana 1 |
| **US-004** | Configuración de la estrategia Polyrepo y el tablero Scrum en GitLab | Cristian / Catriel | Done | Semana 1 |
| **US-005** | Redacción de los portales de calidad (DoR INVEST y DoD SMART) | Cristian / Catriel | Done | Semana 1 |

---

### 3.2. Primera Reunión de Alineación

- **Modalidad y Fecha:** Online / Semana 1 (Octubre 2026)
- **Canal de Comunicación Oficial del Equipo:** WhatsApp (comunicación interna diaria) y Microsoft Teams (reuniones con el Practitioner/PO)
- **Acta Resumida de la Reunión:**

> #### Acta de Reunión 1: Alineación Inicial Dream Team
>
> **Asistentes:** Cristian Galeano, Catriel Pereira, Alex Mamani, Emanuel Gamarra  
> **Objetivo:** Definir la metodología de trabajo, acordar los horarios de las ceremonias Scrum y organizar la distribución de tareas del Sprint 0.
>
> **Puntos Tratados:**
>
> 1. Selección de los canales de comunicación oficiales (WhatsApp para bloqueos rápidos, Teams para ceremonias).
> 2. Definición de horarios (UTC-4): Dailies (Martes a Viernes 10:30), Sprint Planning (Lunes 17:00) y Review/Retro (Viernes 17:00).
> 3. Discusión sobre el enfoque de migración y la decisión de utilizar una arquitectura Multi-repositorio (Polyrepo).
>
> **Acuerdos y Próximos Pasos:**
>
> - Desplegar localmente la versión `v3.2.1` inmutable para que todos los miembros tengan el entorno base.
> - Separar la documentación en un repositorio Wiki dedicado, utilizando estrictamente el idioma inglés.
> - Adoptar sprints de 1 semana finalizando con entregas demostrables.
>
> *Evidencia o Captura de la Reunión:*

![alt text](images/lab01/end-call.png)

![alt text](images/lab01/start-call.png)

---

## Reflexión Grupal e Individual

### Aprendizajes Clave

- **Cristian Galeano:** Con este laboratorio entendí cómo se organiza internamente Paperless-ngx al desplegarlo con Docker Compose: tres contenedores (db, broker y webserver) donde el webserver concentra la aplicación web, el worker de Celery, el planificador y el consumidor de la carpeta consume. Al subir una factura de prueba y revisar los registros del contenedor, comprobé que el OCR se ejecuta de forma automática durante el consumo del documento, y que la búsqueda trabaja sobre el texto extraído y no solo sobre los títulos (por ejemplo, encontrar consulting escribiendo consu). También vi cómo los permisos se asignan por documento mediante un propietario y listas de usuarios y grupos, y por qué conviene usar una cuenta separada del superusuario para el uso diario. Mapear estos flujos me ayudó a identificar dónde conviene cortar el monolito (OCR primero, búsqueda después) y por qué las capas anticorrupción permiten migrar sin romper el modelo actual.
- **Catriel Pereira:** Durante este laboratorio comprendí el funcionamiento interno y la arquitectura monolítica de Paperless-ngx mediante su despliegue con Docker Compose. Pude analizar la interacción entre el servidor web en Django, la base de datos PostgreSQL y el broker Redis/Valkey para delegar las tareas pesadas de OCR y procesamiento a workers asíncronos de Celery sin bloquear la interfaz. Mapear los flujos críticos de ingesta, extracción de texto y búsqueda me permitió identificar con claridad los puntos de integración y los principales desafíos técnicos para desacoplar estos módulos en futuros microservicios independientes.
- **Alex Mamani:** Con este laboratorio aprendí cómo funciona internamente un sistema legado y qué estrategias de escalamiento se pueden aplicar para trabajar con él. También pude analizar su estructura y cómo está construido en contenedores con Docker, además de estudiar las funcionalidades de la aplicación. Asimismo, comprendí sus flujos críticos, que son muy importantes para avanzar con el nuevo sistema, el cual nos servirá para escalar y mejorar de manera óptima el sistema que ya teníamos.  
- **Emanuel Gamarra:** En este laboratorio pude comprender mejor como analizar un sistema legado antes de realizar una migración. El despliegue de la aplicación me permitio identificar sus princiaples componentes y seguir de forma práctica los flujos de carga, OCR, búsqueda y permisos. Además, al revisar la arquitectura propuesta entendí la importancia de realizar una migración incremental, definir correctamente las fronteras de los microservicios y mantener desacoplados los nuevos servicios mediante capas anticorrupción.

### Próximos Desafíos Identificados

- Definir y validar el contrato de comunicación entre el monolito y el microservicio de OCR (eventos DocumentReceived y OcrCompleted, formato de mensajes y manejo de errores y reintentos), y elegir la tecnología del Event Broker, hoy marcada como TBD, de modo que la OCR ACL traduzca los datos sin alterar el flujo actual de carga y consumo de documentos.

- Garantizar la consistencia entre OCR, indexación y búsqueda, y la seguridad entre servicios, evitando documentos procesados pero no indexados, y asegurando que el IAM valide los tokens de cada servicio mientras el monolito conserva el filtrado final por permisos.
