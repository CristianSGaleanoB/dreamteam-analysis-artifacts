# Laboratorio 9 - Parte 3: Despliegue funcional

**Documento principal:** [lab09-dreamTeam.md](lab09-dreamTeam.md)
**Actividad:** #3 - Despliegue funcional
**Revisor:** _pendiente_

## 1. Qué pide y dónde está

| Pide | Dónde |
| --- | --- |
| `docs/deployment.md` con los pasos de CI/CD | `ocr-service/docs/deployment.md`: pipeline, reglas de fallo, `deploy-all.sh`, override y healthcheck |
| Evidencias de logs y métricas | [Parte 2](lab09-a2-observabilidad.md), Figuras 1 a 4, y la línea de tiempo del simulacro |
| Servicios accesibles por la ruta expuesta (monolito) | Sección 2 |

## 2. Ruta expuesta

Los microservicios no se publican en el host. Se llega a ellos a través del monolito: frontend `:3000` → API de Paperless `:18000` → ACL → ocr-service o search-api. Las pruebas E2E ([Parte 1](lab09-a1-ci-cd.md), sección 3), el simulacro y el rastreo de punta a punta usaron esa ruta.

## 3. Un despliegue que cualquiera del equipo puede repetir

El despliegue usa la cadena de scripts que el equipo ya conoce (`scripts/docker`). `deploy-all.sh` solo la encadena. Para que funcionara igual en cualquier máquina se corrigieron dos problemas.

**Paperless tardaba de 5 a 7 minutos en arrancar, y una vez más de 20.**

- **Causa.** En modo integrado Paperless corre con el uid 1654, que exigen los permisos compartidos con OCR y la ACL, pero la imagen creaba el usuario con el uid 1000. En cada arranque `usermod` cambiaba el dueño de todo el código de la aplicación, y en overlayfs eso copia miles de archivos. El arranque superaba el tiempo del healthcheck, `up-integrated` fallaba, y cada reintento recreaba el contenedor y volvía a empezar.
- **Arreglo (paperless-ngx MR !16).**
  - El uid se fija al construir la imagen, con los argumentos `PAPERLESS_UID` y `PAPERLESS_GID`.
  - Una sola constante en `integrate.py` alimenta la imagen, `USERMAP_*` y los permisos `setfacl`.
  - El healthcheck tiene un `start_period` realista.
- **Resultado medido.** El log muestra `[init-user] No UID changes`, y el webserver queda sano **50 s** después de arrancar. `up-integrated` pasó al primer intento.

**`deploy-all.sh` reintentaba recreando.** Ahora espera en lugar de recrear; el detalle está en la [Parte 1](lab09-a1-ci-cd.md), sección 3.

Quien ya tenía el stack levantado debe volver a correr `deploy-all.sh`, o `integrate.sh` antes de `build.sh`, para que su imagen tome el uid nuevo.

## 4. Prueba funcional del OCR con un documento difícil

Se subió un PDF de control con 47 frases. Paperless lo guardó como "OCR Test Document". El OCR nuevo lo procesó con el proveedor `local` en 88 s.

| Caso | Resultado |
| --- | --- |
| Tamaños (24 a 8 pt) y estilos de letra | ✅ 10/10 |
| Números, correo, URL y montos | ✅ 8/8 |
| Tabla y párrafo | ✅ 12/12 |
| Blanco sobre negro, 6 pt, dos columnas, rotado, estilo manuscrito | ✅ 6/6 |
| Caracteres confundibles | ⚠️ 1/2: lee la letra `O` como cero |
| **Acentos** | ❌ 0/3 |
| **Texto gris muy claro** | ❌ 0/2: no aparece |
| **Escaneo borroso e inclinado** | ❌ 0/4: sale con errores, incluido el número de cuenta |

**Total: 37 de 47.** La búsqueda encuentra el documento con `photocopy`, `Cochabamba` y `zebras`, y el autocompletado de `pho` sugiere `phone` y `photocopy`.

**Por qué fallan los acentos.** El texto guardado dice `Espafiol`, `afio`, `corazon` y `Strafe`: el OCR lee la ñ como "fi" y la ß como "f". El idioma se configura con variables, pero:

- **El legado.** Su imagen trae `eng`, `deu`, `fra`, `ita` y `spa`. Con `PAPERLESS_OCR_LANGUAGE=spa+eng` leería bien las tildes.
- **El OCR nuevo, con el proveedor local.** Su imagen solo trae `eng.traineddata`, y el motor comprueba un único archivo de idioma contra el hash de su manifiesto. Cambiar la variable no alcanza: hay que agregar los modelos a la imagen y al manifiesto.
- **El OCR nuevo, con el proveedor de nube (Azure).** Ya traduce `spa` a `es`, así que ahí la variable sí bastaría.

Es una **pérdida de capacidad frente al legado**. Queda como pendiente, fuera del alcance de este laboratorio. Para demostraciones conviene usar documentos en inglés y nítidos.

Los demás fallos (gris claro, borroso, `O` contra cero) son límites del motor Tesseract. El legado usa el mismo motor, así que probablemente falle igual, pero no se comprobó.
