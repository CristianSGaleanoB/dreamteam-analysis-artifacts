# INFORME — Actividad 1: Comparación de herramientas de IA

## 1. Objetivo

Evaluar el uso de herramientas de IA en el desarrollo de una API sencilla con Node.js y Express, comparando la generación asistida mediante Kilo Code y Antigravity CLI frente a una implementación manual. Se analizaron el tiempo empleado, la claridad del código, los errores encontrados y el comportamiento funcional.

## 2. Herramientas y metodología

Se utilizó Node.js, Express, Jest y Supertest. Se desarrollaron tres implementaciones independientes de `GET /hello`, con validación del parámetro `name`, dos pruebas automatizadas y un README breve.

- **Kilo Code:** modelo Kilo Auto Free, integrado en VS Code.
- **Antigravity CLI:** versión 1.3.2, modelo Gemini 3.8 Flash (High), configuración de verbosidad media.
- **Manual:** implementación sin asistencia de IA.

Inicialmente se intentó utilizar Gemini CLI, pero la autenticación con Google fue rechazada por una restricción de compatibilidad del cliente para cuentas individuales. Se utilizó Antigravity CLI como sustituto, conforme a las instrucciones del laboratorio.

Ambas herramientas recibieron el mismo prompt y las implementaciones se desarrollaron en directorios independientes.

## 3. Prompt utilizado

Se utilizó el mismo prompt en ambas herramientas:

```
Create a minimal Node.js API using Express and JavaScript (CommonJS).

Requirements:
- GET /hello?name=<name> returns HTTP 200 with { "message": "Hello, <name>" }.
- The name query parameter is required, must be a string, and must not be empty after trimming whitespace.
- Invalid or missing names return HTTP 400 with { "error": "Invalid name" }.
- Add exactly 2 automated tests using Jest and Supertest: one valid case and one invalid case.
- Include package.json with start and test scripts.
- Create a README.md of 2–5 lines explaining how to install, run, and test the API.
- Keep the project simple, with no TypeScript, database, or unnecessary dependencies.

Create all required files in the current project directory.
```

**Kilo Code**

![alt text](../../../../labs/images/lab02/prompt-for-kilocode-Emanuel.png)

**Antigravity - Agy**

![alt text](../../../../labs/images/lab02/prompt-for-antigravity-Emanuel.png)

## 4. Resultados obtenidos

### 4.1. Kilo Code

Kilo Code generó la aplicación Express, las pruebas automatizadas, `package.json` y un README corto. Ambas pruebas de Jest fueron satisfactorias.

Durante la verificación se encontró que el puerto 3000 estaba ocupado. Se requirió configurar el puerto 3001 para ejecutar la aplicación localmente.

Tiempo inicial: **2 min 42 s**. Corrección: **30 s**.

**Captura de Resultado**

![alt text](../../../../labs/images/lab02/response-from-kilocode-Emanuel.png)

### 4.2. Antigravity CLI

Antigravity generó una solución separando la aplicación Express (`app.js`) del inicio del servidor (`server.js`), además de las pruebas y la documentación. Las dos pruebas automatizadas fueron satisfactorias.

También se presentó el conflicto del puerto 3000. El agente realizó verificaciones utilizando el puerto 3001, aunque la configuración habitual de inicio requirió intervención.

Durante la generación intentó consultar archivos de la implementación de Kilo Code. Se denegó el acceso para mantener la independencia de los experimentos.

Tiempo inicial: **5 min 37 s**. Corrección: **20 s**.

**Captura de Resultado**

![alt text](../../../../labs/images/lab02/response-from-antigravity-Emanuel.png)

### 4.3. Implementación manual

Se desarrolló una API equivalente utilizando Express y una separación entre `app.js` y `server.js`. Se configuraron manualmente las dependencias, las pruebas automatizadas y la documentación.

Las dos pruebas de Jest pasaron y las peticiones HTTP manuales devolvieron las respuestas esperadas. Durante el desarrollo se corrigió un pequeño detalle de formato en el mensaje de respuesta.

Tiempo inicial: **12 min 31 s**. Corrección: **1 min 20 s**.

**Captura de codigo principal (manual)**

![alt text](../../../../labs/images/lab02/main-manual-code-Emanuel.png)

## 5. Comparación

| Criterio            | Kilo Code                                     | Antigravity CLI                               | Manual                                                 |
| ------------------- | --------------------------------------------- | --------------------------------------------- | ------------------------------------------------------ |
| Tiempo total        | 3 min 12 s                                    | 5 min 57 s                                    | 13 min 51 s                                            |
| Claridad            | Código compacto, con revisión final pendiente | Separación entre aplicación y servidor        | Estructura sencilla, pero con revision final necesaria |
| Errores encontrados | Conflicto de puerto local                     | Conflicto de puerto local                     | Corrección menor en el mensaje                         |
| Rendimiento         | 2/2 pruebas aprobadas, sin benchmark de carga | 2/2 pruebas aprobadas, sin benchmark de carga | 2/2 pruebas aprobadas, sin benchmark de carga          |

## 6. Validación independiente

Para comprobar la calidad funcional de las implementaciones, se realizaron cuatro peticiones HTTP adicionales utilizando `curl`, aplicando los mismos escenarios a Kilo Code, Antigravity CLI y la implementación manual.

| Escenario                          | Resultado esperado | Kilo Code | Antigravity CLI | Manual   |
| ---------------------------------- | ------------------ | --------- | --------------- | -------- |
| Nombre válido (`name=Emanuel`)     | HTTP 200           | Correcto  | Correcto        | Correcto |
| Nombre ausente                     | HTTP 400           | Correcto  | Correcto        | Correcto |
| Nombre con espacios                | HTTP 400           | Correcto  | Correcto        | Correcto |
| Nombre inválido (`name[]=Emanuel`) | HTTP 400           | Correcto  | Correcto        | Correcto |

**Resultados:** Las tres implementaciones superaron los cuatro escenarios, obteniendo un total de 12 verificaciones satisfactorias. Adicionalmente, las dos pruebas automatizadas de Jest pasaron correctamente en cada proyecto.

Esta validación permitió comprobar que las soluciones no solo satisfacían los casos incluidos en sus pruebas originales, sino también los escenarios adicionales evaluados. Ademas, no se observaron diferencias funcionales entre las implementaciones en los casos probados. Sin embargo, estos resultados no garantizan una cobertura exhaustiva de todas las posibles entradas inválidas.

### Resultados Capturados

**Kilo Code**

![alt text](../../../../labs/images/lab02/results-tests-kilocode-Emanuel.png)

**Antigravity**

![alt text](../../../../labs/images/lab02/results-tests-antigravity-Emanuel.png)

**Manual**

![alt text](../../../../labs/images/lab02/results-tests-manual-Emanuel.png)

## 7. Tres aprendizajes personales

1. **La IA puede acelerar significativamente tareas pequeñas y bien especificadas.** Ambas herramientas completaron el desarrollo en menos tiempo que la implementación manual, incluyendo las correcciones realizadas.

2. **La supervisión humana sigue siendo necesaria.** Aunque las pruebas automatizadas pasaron, fue necesario revisar problemas del entorno. Además, Antigravity intentó acceder a otra implementación, lo que demostró la importancia de controlar el contexto disponible para los agentes.

3. **El desarrollo manual favorece la comprensión directa de la implementación.** Aunque requirió más tiempo, permitió trabajar personalmente con la configuración del proyecto, la validación de entradas, las pruebas y la resolución de errores.

## 8. Conclusiones

Para tareas pequeñas de generación de código, Kilo Code obtuvo el menor tiempo de ejecución en este experimento. Antigravity CLI también completó correctamente la actividad, con una estructura modular y mayor tiempo de generación. La implementación manual requirió más tiempo, pero ofreció una experiencia directa de desarrollo y depuración.

Los resultados sugieren que las herramientas de IA pueden utilizarse como apoyo en la generación de componentes, pruebas y documentación del Capstone. Sin embargo, el código producido debe ser revisado y validado antes de incorporarse al proyecto. Las diferencias observadas corresponden a una única ejecución por alternativa y no permiten establecer conclusiones generales sobre el rendimiento de los modelos.
