# INFORME - Actividad 1: Comparacion de herramientas de IA

## 1. Objetivo

Evaluar el uso de herramientas de IA en el desarrollo de una API sencilla con Node.js, TypeScript y Express, comparando la generacion asistida con Kilo Code y Gemini CLI frente a una implementacion manual. Se analizaron el tiempo empleado, la claridad del codigo, los errores encontrados y el comportamiento funcional.

## 2. Herramientas y metodologia

Se desarrollaron tres implementaciones independientes de `GET /hello?name=<name>`, con validacion del parametro `name`, dos pruebas automatizadas y un README breve. Responde 200 con `{ "message": "Hello, <name>" }`, o 400 si `name` es invalido.

- **Kilo Code:** modelo Kilo Auto Free, extension de VS Code.
- **Gemini CLI:** version `0.63.0`, modelo `gemini cli`, configurado con una `API KEY`.
- **Manual:** implementacion sin asistencia de IA.

En Gemini CLI el inicio de sesion por correo ya no esta soportado, por lo que se tuvo que usar una `API KEY` para poder conectarse.

Ambas herramientas recibieron el mismo prompt y las implementaciones se realizaron en directorios independientes.

## 3. Prompt utilizado

Se uso el mismo prompt en ambos agentes, con una instruccion breve que incluye los requerimientos necesarios para desarrollar la aplicacion, enfocandonos en:

- Proporcionar un rol.
- Proporcionar contexto y responsabilidades.
- Proporcionar la tarea y los requerimientos.
- Indicar la ubicacion donde implementar.

```
Act as an expert software developer who follows good practices, and make sure to apply scalable best practices.
You will help me develop proof-of-concept (PoC) tests for simple tools.
Create a REST API with Node.js 24, TypeScript, and Express.
Endpoint: GET /hello?name=<name> returns HTTP 200 and { "message": "Hello, <name>" }.
Validation: the `name` query parameter must be a non-empty string (after applying `trim`) and at most 50 characters long. If the input is missing, empty, or only whitespace, or if it exceeds 50 characters, return HTTP 400 with { "error": "error input" }.
Configure the application to run on port 3000, and include exactly 2 automated tests using Jest and Supertest: one for an invalid case and one for a valid case.
Add the basic files the project needs to work, such as a package.json with the `start` and `test` scripts, a tsconfig.json, the Jest configuration, and a README.md of at most 5 lines explaining how to run and test the application.
Implement all of these requirements in the current project directory.
```

**Kilo Code**

![Prompt Kilo Code](../.././../../labs/images/lab02/prompt-kilo-AlexMamani.png)

**Gemini CLI**

![Prompt Gemini CLI](../.././../../labs/images/lab02/prompt-gemini-AlexMamani.png)

## 4. Resultados obtenidos

### 4.1. Kilo Code

Kilo Code resolvio los requerimientos de forma directa, con un proyecto simple. No fue necesario hacer ningun ajuste visible: las pruebas y las llamadas a la aplicacion funcionaron correctamente.

Tiempo total: **5 min 17 s**.

**Resultados**

![Resultados Kilo Code](../.././../../labs/images/lab02/result-kilo-AlexMamani.png)

**Test y ejecucion**

![Test y ejecucion Kilo Code](../.././../../labs/images/lab02/test-ejecucion-kilo-AlexMamani.png)

**Llamadas a la aplicacion**

![Llamadas Kilo Code](../.././../../labs/images/lab02/call-aplication-kilo-AlexMamani.png)

### 4.2. Gemini CLI

Gemini CLI genero una separacion de archivos mas estructurada, con cada archivo con su responsabilidad. Las pruebas y las llamadas a la aplicacion funcionaron correctamente.

El unico ajuste fue el inicio de sesion: como ya no soporta la autenticacion por correo, se tuvo que usar una `API KEY`, y con eso se pudo conectar correctamente.

Tiempo total: **6 min 11 s**.

**Resultados**

![Resultados Gemini CLI](../.././../../labs/images/lab02/resultado-gemini-AlexMamani.png)

**Test y ejecucion**

![Test y ejecucion Gemini CLI](../.././../../labs/images/lab02/test-ejecucion-gemini-AlexMamani.png)

**Llamadas a la aplicacion**

![Llamadas Gemini CLI](../.././../../labs/images/lab02/call-gemini-AlexMamani.png)

**Configuracion con API KEY**

![API KEY Gemini CLI](../.././../../labs/images/lab02/ajuste-actividad1-AlexMamani.png)

### 4.3. Implementacion manual

Se desarrollo la misma aplicacion de forma manual, separando las responsabilidades: por un lado la app con el endpoint y por otro la configuracion del servidor. Se configuraron las dependencias y las pruebas a mano.

Durante el desarrollo hubo una incompatibilidad de version de TypeScript con `ts-jest`, y un ajuste de la configuracion de inicializacion con puertos.

Tiempo total: **14 min 32 s**.

**Test y ejecucion**

![Test manual](../.././../../labs/images/lab02/resultado-sin-ia-AlexMamani.png)

## 5. Comparacion

| Criterio | Kilo Code | Gemini CLI | Manual |
| :--- | :--- | :--- | :--- |
| Tiempo total | 5 min 17 s | 6 min 11 s | 14 min 32 s |
| Claridad | Proyecto simple y directo al punto, resolviendo los requerimientos de forma directa | Separacion de archivos mas estructurada, cada uno con su responsabilidad | Codigo estructurado, con archivos de responsabilidad unica y entornos separados |
| Errores encontrados | Ninguno | Error de inicio de sesion: ya no acepta correo, requiere iniciar sesion con tokens | Incompatibilidad de version de TypeScript con `ts-jest` y ajuste de la configuracion de inicializacion con puertos |
| Rendimiento | 2/2 pruebas aprobadas | 2/2 pruebas aprobadas | 2/2 pruebas aprobadas |

## 6. Tres aprendizajes personales

1. **Los agentes de IA permiten hacer implementaciones mas rapido.** Kilo Code y Gemini CLI terminaron en menos tiempo que la version manual, lo que ayuda a avanzar con el desarrollo.
2. **Se requiere validar y verificar cada proceso.** Para que las implementaciones sean correctas, hay que revisar lo que hace el agente para que no se desvie de lo propuesto.
3. **Revisar y analizar lo implementado es importante.** Permite comprender el flujo de trabajo y comprobar que se sigan buenas practicas.

## 7. Conclusiones

Para una implementacion directa y rapida, sin preocuparnos mucho por la estructura, conviene Kilo Code. Si se requiere algo mas estructurado, aunque tarde un poco mas, Gemini CLI resulta mas adecuado. Y si se busca control total, aunque aumente el tiempo de desarrollo, la opcion mas viable es la implementacion manual.