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
| Kilo Code   | Falta de validacion | Prompt adicional    |
| Agy CLI     | Commentarios en spa | Prompt adicional    |

## Implementación manual

Implemente tomando en cuenta que si pasas un string como `"2026-12-25"`, JavaScript lo interpreta en UTC y en zonas horarias como La Paz (UTC-4) puede mostrar el **día anterior**. Es un error típico que la IA suele pasar por alto.

### 2. Tabla comparativa

| Ítem | Kilo Code | Gemini CLI | Manual |
| ---- | --------- | ---------- | ------ |
| Tiempo (min, incluyendo ajustes) | 7 | 7 | 50 |
| Claridad (código, tests, README: 1-5) | 4 | 4 | 5 |
| Errores encontrados (cantidad y tipo) | 1 | 1 | 0 |

Benchmarks:

![benchmarks](./images/benchmarks.png)

## 4. Aprendizajes personales

1. **La validación estricta no cuesta nada.** agy-cli y manual sumaron ~4 líneas extra (validación de overflow de día/mes y trim del event name) y apenas影响aron el rendimiento (~5% más lento). Validar no es sinónimo de lento; es sinónimo de robustez.

2. **Los detalles de parsing marcan la diferencia.** kilo-code usa `date.match()` y acepta `number` como input, lo que la hace ligeramente más rápida y flexible. agy-cli/manual usan `exec()` y un flujo más explícito. Pequeñas decisiones de implementación tienen impacto medible.

3. **La consistencia de código es más valiosa que la velocidad.** agy-cli y manual son idénticas línea por línea, lo que facilita mantenimiento y revisión. kilo-code es más corta pero menos estricta. En producción, prefiro la versión que se entiende a la que es 0.01 µs más rápida.

---
