# Actividad #1: Kilo Code + Gemini CLI (función `formatTicket`)

Para esta actividad elegí la función aislada formatTicket(eventName, date), que devuelve un ticket formateado y valida entradas inválidas. Usaré Kilo Code, una extensión de código abierto para VS Code que actúa como agente de IA dentro del editor, y Antigravity CLI (agy), el agente de terminal de Google. Sustituí Gemini CLI porque Google lo retiró para cuentas personales el 18 de junio de 2026 y lo reemplazó por Antigravity CLI. Ambas herramientas recibirán el mismo prompt y compararé sus resultados con mi implementación manual.

---

## 1. Prompt usado en ambas herramientas

- **Prompt principal:**

``` text
Crea una función aislada en JavaScript (Node.js, ES Modules) llamada
formatTicket(eventName, date) que devuelva una cadena formateada.

Requisitos:
- Formato de salida: "<eventName> - <DD/MM/YYYY>"  (ej: "Concierto - 25/12/2026")
- Validar entradas: eventName debe ser string no vacío (ignorar espacios);
  date debe ser un Date válido o un string parseable.
- Si la entrada es inválida, lanzar un Error con mensaje claro.
- Sin dependencias externas en el código de producción.

Entrega estos archivos:
1. formatTicket.js
2. formatTicket.test.js con 2 pruebas automatizadas con Jest
   (un caso válido y uno inválido)
3. README.md breve (2-5 líneas) con cómo ejecutar y probar
4. package.json con el script "test"
```

- **Prompts de seguimiento (si hubo):**
  - Kilo Code: "..."
  - Gemini CLI: "..."

---

## 2. Proceso de ejecucion

### Primero instalo ambas herramientas

En el caso de Kilo Code al instalar la extension:

![Kilo Code Estension](./images/kiloCodeExtension.png)

Y ya en uso:

![Kilo Code Use](./images/kiloCodeOnVsc.png)

Para antigravity CLI, el reemplazo de Gemini CLI, ya lo tenia instalado previamente

![Agy en uso](./images/agyInUse.png)

### Ejecucion del prompt

Ejecutare el prompt en ambas herramientas, y las soluciones que me den estaran en carpetas diferentes que se encontraran en el repo de analysis artifacts, en la carpeta de pocs, asi:

```bash
catriel
├── actividad1
│   ├── agy-cli
│   ├── images
│   ├── INFORME.md
│   ├── kilo-code
│   └── manual
```

### Agy CLI

![Agy in Action](./images/agyInAction.png)

![Agy Asking](./images/agyAsking.png)

![Agy Response](./images/agyResponse.png)

---

### Ajustes necesarios

| Herramienta | Problema encontrado | Corrección aplicada |
| ----------- | ------------------- | ------------------- |
| Kilo Code   |                     |                     |
| Agy CLI     | Commentarios en spa | Prompt adicional    |

## Implementación manual

**Detalle útil para el informe:** si pasas un string como `"2026-12-25"`, JavaScript lo interpreta en UTC y en zonas horarias como La Paz (UTC-4) puede mostrar el **día anterior**. Es un error típico que la IA suele pasar por alto, así que revisa si ocurrió en tus pruebas.

### 2. Tabla comparativa

| Ítem | Kilo Code | Gemini CLI | Manual |
| ---- | --------- | ---------- | ------ |
| Tiempo (min, incluyendo ajustes) | | | |
| Claridad (código, tests, README: 1-5) | | | |
| Errores encontrados (cantidad y tipo) | | | |
| Rendimiento (ej. ms en 100 000 llamadas) | | | |

## 4. Aprendizajes personales

1. ...
2. ...
3. ...

## 5. Aplicación al Capstone

Beneficios y limitaciones que ves para tu proyecto.

---
