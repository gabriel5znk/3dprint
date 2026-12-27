---
name: "evitar-ai-slop-web"
description: "Prohíbe patrones visuales, de layout, tipografía, iconografía, copy y datos considerados 'AI slop' al diseñar, generar o revisar páginas web. Úsala cuando se cree, edite o audite UI, landing pages o frontend."
---

# Evitar AI Slop en Diseño Web

## Qué hago
Establezco una lista estricta de antipatrones visuales, estructurales, tipográficos y de contenido asociados al diseño web genérico generado por IA ("AI slop") que deben evitarse al crear, modificar o revisar interfaces web.

## Cuándo usarme
- Al diseñar o maquetar landing pages, sitios corporativos, portafolios o aplicaciones web.
- Al generar o refactorizar componentes de UI (HTML, CSS, Tailwind, React, etc.).
- Al auditar o revisar una página web existente para detectar y eliminar estética genérica o artificial.

## Antipatrones prohibidos

### Layout y Sección Hero
- **Full-viewport centred hero:** Sección hero con `min-height: 100vh` (o `100dvh`) y todo el contenido (título, subtítulo, CTA) centrado en un solo eje.
- **Dead Center:** Composición en la que todo el contenido de la página está centrado, sin ejes alternativos ni alineación a la izquierda para texto largo.
- **The Three-Card Trick / 3-column feature grid:** Fila de tres tarjetas de características idénticas (icono arriba, título, descripción) como estructura por defecto para la sección de "features".
- **Metronome Sections:** Ritmo vertical uniforme en todas las secciones, sin variación en el espaciado que ayude a jerarquizar el contenido.

### Tarjetas y Contenedores
- **Side-stripe card / Side-tab accent border:** Tarjeta con un borde de color grueso (`4px`–`6px`) en uno de sus lados, generalmente el izquierdo.
- **Card-in-card / Box-in-a-Box:** Contenedor con borde que a su vez contiene tarjetas en su interior, creando un anidamiento visual sin una razón semántica clara.
- **One Radius to Rule Them All:** Uso del mismo valor de `border-radius` (a menudo `rounded-2xl` / `16px`) para todos los elementos: botones, tarjetas, inputs, modales e imágenes.

### Badges, Pills y Etiquetas
- **Pill badge / Capsule badge:** Cualquier etiqueta, estado o chip de texto dentro de un contenedor con forma de cápsula (`border-radius: 9999px` o `rounded-full`).
- **Pill-badge soup / Skittles Status:** Inflación de pills en la que una tarjeta o vista muestra múltiples etiquetas de diferentes colores brillantes, haciendo que el color pierda significado.

### Superficies y Efectos
- **Purple-gradient hero / The v0 Gradient:** Fondo de sección hero con un degradado de morado a azul o rosa.
- **Glassmorphism / Frosted Everything:** Uso indiscriminado de paneles translúcidos con desenfoque de fondo (`backdrop-blur`) sobre formas borrosas, sin una justificación de diseño clara.
- **Generic diffuse shadow (`shadow-lg`, Shipped):** Aplicación de la misma sombra suave y difusa (p. ej., `shadow-lg`) a todas las tarjetas, sin variar la elevación según la jerarquía del componente.

### Tipografía
- **The 10px Squint / Sub-legible micro-type:** Etiquetas o textos auxiliares con tamaños de fuente muy pequeños (`9px`–`11px`), difíciles de leer, usados para simular jerarquía en lugar de recurrir al peso o color.

### Iconografía e Imágenes
- **The Sparkle Tax / AI-cliché iconography:** Uso del icono de destellos (`Sparkles`) o de un conjunto de iconos cliché (varita mágica, bot, cerebro, CPU) para etiquetar cualquier función "de IA".
- **The Emoji Reflex:** Uso de emojis (p. ej. destellos o rayos) como si fueran iconos en listas de características o en la navegación.
- **Faked testimonials with faked avatars:** Testimonios con avatares genéricos (como los de DiceBear) y nombres claramente inventados (p. ej. "John D., CEO at Acme").

### Copy y Datos
- **Build the Future of ___:** Titular aspiracional y vago que podría aplicar a cualquier competidor del sector.
- **Lorem Shipsum:** Uso de texto de relleno (`Lorem ipsum`) o marcadores de posición en lugar de contenido real.
- **"Jane Doe" effect:** Nombres, números y datos genéricos o artificialmente perfectos (p. ej. "John Doe", "99.99%", "Acme") en lugar de información específica y realista.

## Criterio de verificación
Antes de dar por terminada una interfaz web:
1. Revisar el código y la composición visual contra cada categoría de la lista anterior.
2. Si se detecta alguno de estos patrones, reemplazarlo por una solución con jerarquía, espaciado, radios, elevación, tipografía y contenido reales y diferenciados.
3. Si falta contenido real (copy, métricas o testimonios), solicitarlo al usuario o usar un estado vacío explícito en lugar de inventar placeholders genéricos.
