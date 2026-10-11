# Informe Actividad 1: Kilo Code, Antigravity y Manual

Se implementó la misma API `GET /hello?name=<name>` en las tres variantes. Con nombre responde `200` y `{ "message": "Hello, <name>" }`; sin nombre responde `400`. Cada variante incluye dos pruebas automatizadas y un README breve.

Gemini CLI fue sustituido por Antigravity: Gemini informó que el cliente ya no era soportado durante el inicio de sesión.

## Prompt usado en Kilo Code y Antigravity

```text
Develop a minimal Express API using TypeScript that implements a GET /hello endpoint. The endpoint must accept a 'name' query parameter. If the name is provided, return a 200 OK status with the JSON response {"message": "Hello, <name>"}. If the name parameter is missing, return a 400 Bad Request status with an error message. Include two automated tests using a framework like Jest and Supertest to verify both a successful request with a valid name and a failed request when the name is absent. Provide a complete package.json file with all necessary dependencies and scripts for running the server and executing tests, along with a concise README.md containing instructions on how to install dependencies, start the server, and run the tests.
```

## Evidencia

### Kilo Code

![Prompt de Kilo](../../../../labs/images/lab02/kilo-prompt-Cristian.png)

![Respuesta de Kilo](../../../../labs/images/lab02/kilo-response-Cristian.png)

![Pruebas de Kilo](../../../../labs/images/lab02/kilo-tests-Cristian.png)

![Cronómetro de Kilo](../../../../labs/images/lab02/kilo-timer-Cristian.png)

Kilo generó inicialmente el listener dentro de la aplicación. Jest dejó operaciones abiertas y una segunda ejecución produjo `EADDRINUSE` en el puerto 3000. Se corrigió separando `app.ts` de `server.ts`.

### Antigravity

![Prompt de Antigravity](../../../../labs/images/lab02/antigravity-prompt-Cristian.png)

![Respuesta de Antigravity](../../../../labs/images/lab02/antigravity-response-Cristian.png)

![Cronómetro de Antigravity](../../../../labs/images/lab02/antigravity-timer-Cristian.png)

Antigravity separó `app.ts` y `server.ts` desde el inicio. Sus dos pruebas y la compilación pasaron; el README se redujo a cuatro.

### Implementación manual

![Código y cronómetro manual](../../../../labs/images/lab02/manual-code-timer-Cristian.png)

La implementación manual mantiene `app.ts` y `server.ts` separados. También aplica `trim()` al nombre: `?name=%20Juan%20José%20` responde `Hello, Juan José`, preservando los espacios internos.

## Comparación

| Criterio | Kilo Code | Antigravity | Manual |
| :--- | :--- | :--- | :--- |
| Tiempo | Herramienta: 3 min 45 s; cronómetro: 00:03:53,27. | Cronómetro: 00:04:59,07. | Cronómetro: 00:14:34,10. |
| Claridad | Requirió corregir el ciclo de vida del servidor. | Separó API y listener desde el inicio. | Misma separación y normalización explícita del nombre. |
| Errores | Warning de Jest y `EADDRINUSE`; corregidos. | Sin errores funcionales comprobados; README ajustado. | Sin errores en pruebas ni compilación. |
| Rendimiento | No medido; no aplica a esta validación funcional mínima. | No medido; no aplica a esta validación funcional mínima. | No medido; no aplica a esta validación funcional mínima. |
