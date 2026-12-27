# Ender 3 S1 Plus - Centro Técnico de Control

Guía interactiva de referencia rápida y utilidades web para operación diaria, nivelación de cama, diagnóstico térmico, identificación de filamentos, control de stringing y cálculo de flujo volumétrico (MVS).

Sitio publicado en GitHub Pages: `https://gabriel5znk.github.io/3dprint/`

## Aviso importante

Este repositorio y su página web están adaptados a mi **caso personal**, para mi propia impresora (**Creality Ender 3 S1 Plus** de fábrica / stock, con extrusor Sprite Direct Drive y CR-Touch), mi flujo en **OrcaSlicer** y mis condiciones ambientales (clima seco de La Paz, Bolivia).

**No debe tomarse como una guía universal ni general** para otras impresoras 3D, otros firmwares, extrusores modificados (por ejemplo, hotend All-Metal o boquillas de alto flujo) ni otros entornos de humedad o altitud. Verifica siempre los límites físicos y recomendaciones del fabricante de tu propio equipo y filamento antes de aplicar cualquier parámetro.

## Contenido del sitio

- **Operación Diaria:** secuencia de trabajo, tabla de precalentamiento manual, límites rápidos de hardware y protocolo ante fin de filamento.
- **Nivelación de Cama:** orden de calibración, asistente interactivo para giro de perillas (vista superior) y comando G-code `M420 S1` para OrcaSlicer.
- **Diagnósticos Térmicos:** límites físicos del hardware stock, perfil seguro para ABS y análisis de torres de temperatura.
- **Identificar Filamento:** asistente por descarte físico y químico para rollos sin etiqueta, tabla comparativa y causas de extrusión defectuosa.
- **Calidad y Stringing:** parámetros de retracción para extrusión directa, notas sobre humedad y revisiones mecánicas.
- **Flujo Volumétrico (MVS):** calculadora interactiva con perfiles rápidos y velocidad máxima segura según ancho de línea y altura de capa.
- **Laminación y Modelos:** criterios de orientación, bloqueo de soportes en huecos funcionales e impresión en lote.

## Estructura del proyecto

- `index.html` — estructura principal de la aplicación web.
- `style.css` — hoja de estilos (modo oscuro técnico y diseño responsivo para escritorio y celular).
- `app.js` — navegación SPA, buscador con atajo `/`, copiador de G-code, asistentes interactivos y calculadora MVS.
- `web.md` — referencia de sistema de diseño.
- `conocimiento1.md` – `conocimiento8.md` — notas fuente utilizadas para construir el contenido.

## Uso local

No requiere dependencias ni paso de compilación. Puedes abrir `index.html` directamente en el navegador o servir el directorio con Python:

```bash
python3 -m http.server 8000
```
