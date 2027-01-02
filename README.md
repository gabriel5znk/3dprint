# Ender 3 S1 Plus - Guía Práctica

Guía interactiva pensada para usarse desde el celular frente a la impresora: qué botones presionar en la pantalla táctil, nivelación sin confusiones, diagnóstico de primera capa, perfiles reales de OrcaSlicer y utilidades rápidas.

Sitio publicado en GitHub Pages: `https://gabriel5znk.github.io/3dprint/`

## Aviso importante

Este repositorio y su página web están adaptados a mi **caso personal**, para mi propia impresora (**Creality Ender 3 S1 Plus** de fábrica / stock, con extrusor Sprite Direct Drive con garganta PTFE y CR-Touch), mi flujo en **OrcaSlicer** y mis condiciones ambientales (clima seco de La Paz, Bolivia).

**No debe tomarse como una guía universal ni general** para otras impresoras 3D, otros firmwares, extrusores modificados (por ejemplo, hotend All-Metal o boquillas de alto flujo) ni otros entornos de humedad o altitud. Verifica siempre los límites físicos y recomendaciones del fabricante de tu propio equipo y filamento antes de aplicar cualquier parámetro.

## Contenido del sitio

- **Imprimir hoy:** checklist rápida persistente antes de imprimir, límites de hardware stock, diferencia entre el precalentado en pantalla y el Start G-code automático de OrcaSlicer, encadenado de impresiones y protocolo ante fin de filamento.
- **Nivelar cama:** guía de decisión rápida, nombres exactos de los botones en pantalla (`Settings` -> `Leveling` -> `AUX. LVL` / `AUTO. LVL` -> `Start` y `Adjust` -> `Z-Offset`), aclaración entre el punto 1 (Centro / Z-Offset) y los puntos 2–5 (esquinas / tuercas), asistente interactivo vista superior, checklist paso a paso y respuestas directas sobre papel, boquilla fría vs. cama caliente y ABS a 95 °C.
- **Fallos y 1ra capa:** comparación visual de altura de boquilla (muy lejos, ideal, muy cerca), tabla de síntomas (burbujas/ondas, despegue, warping, hilos/espagueti, humedad), limpieza real de PEI con lavaplatos neutro, parámetros contra stringing y límites térmicos reales del PTFE stock.
- **OrcaSlicer:** Start G-code real con botón de copiado (`M420 S1`), resumen de los 5 perfiles de filamento y 4 de proceso instalados, y criterios de preparación de modelos.
- **Herramientas:** calculadora de flujo volumétrico (MVS) con presets basados en los perfiles del repositorio (`PLA`, `PETG`, `ABS 235 °C`, `TPU 95A`), identificador de filamento sin etiqueta y filosofía de calibración reactiva.

## Estructura del proyecto

- `index.html` — estructura principal de la aplicación web (navegación inferior fija en móvil y barra lateral en escritorio).
- `style.css` — hoja de estilos mobile-first en modo oscuro técnico.
- `app.js` — enrutador SPA (con compatibilidad para hashes antiguos), checklists en `localStorage`, asistente `AUX. LVL`, copiador de G-code, calculadora MVS, identificador de filamento y buscador (overlay móvil + atajo `/` en escritorio).
- `orcaslicer-profiles/` — respaldo de los perfiles de máquina, filamento y proceso para OrcaSlicer.
- `web.md` — referencia del sistema de diseño.
- `conocimiento1.md` – `conocimiento8.md` — notas originales de referencia.

## Uso local

No requiere dependencias ni paso de compilación. Puedes abrir `index.html` directamente en el navegador o servir el directorio con Python:

```bash
python3 -m http.server 8000
```
