# 📌 Guía y Conclusiones: Gestión de Temperaturas en Ender 3 S1 Plus (OrcaSlicer)

Este documento resume las conclusiones técnicas clave sobre el manejo de temperaturas, cuidado del hardware y optimización de tiempos de impresión basándonos en las pruebas con **ABS**, **PLA** y **PETG**.

---

## 1. Límites de Hardware y Seguridad (El Extrusor Sprite)
* **El peligro de los 270 °C:** La Ender 3 S1 Plus de fábrica (stock) tiene un tubo de teflón (PTFE) interno en la garganta. Imprimir a 270 °C derretirá/carbonizará el teflón, liberará gases tóxicos y provocará atascos graves.
* **El límite silencioso (260 °C):** La impresora permite electrónicamente llegar a 260 °C (por eso OrcaSlicer no da error), pero usarla ahí de forma prolongada cocina el teflón aceleradamente.
* **Límite de la cama:** La cama soporta de forma segura hasta **100 °C**. Configurar 105 °C en el laminador sobreesfuerza la electrónica y suele ser capado automáticamente por el firmware.

> 🛠️ **Solución Definitiva:** Para imprimir a más de 250 °C de forma constante, se debe instalar un **Bi-Metal Heatbreak** (garganta All-Metal) y actualizar el firmware.

---

## 2. Configuración Segura de Prueba (ABS)
Para proteger la impresora de stock sin perder adherencia, los valores óptimos modificados en OrcaSlicer son:
* **Boquilla:** `245 °C` (Punto medio ideal: excelente fusión de capas sin dañar el PTFE).
* **Cama:** `95 °C` (Suficiente para el ABS sin forzar la fuente de poder al 100%).
* **Ventilador de capa:** `0% - 10%` (El aire frío raja el ABS).

---

## 3. El Secreto del "Preheat" Inteligente
Los perfiles de OrcaSlicer hacen bajar la temperatura de la boquilla (ej. a 140 °C) mientras la cama sube para **evitar que el filamento se queme o gotee (*oozing*)** durante la larga espera de la cama.

### 📊 Tabla de Precalentamiento Manual (Pantalla de la Impresora)
Para ahorrar tiempo, enciende manualmente la cama **5-10 minutos antes** de mandar el archivo usando estos valores:

| Material | Temp. Cama | Temp. Boquilla | Razón Técnica |
| :--- | :---: | :---: | :--- |
| **PLA** | 55 °C - 60 °C | 140 °C | Evita goteos; la boquilla sube a ~200 °C en segundos. |
| **PETG** | 75 °C - 80 °C | 150 °C | Mantiene el material listo sin volverse pegajoso. |
| **ABS** | 95 °C | 150 °C | Te ahorra la espera más larga (la de la cama). |

*Nota: Durante el preheat, mantén la boquilla elevada a 5-10 cm de la cama para no transferir calor estático al bloque.*

---

## 4. Flujo de Trabajo para Impresiones Continuas (Sin perder tiempo)
No es necesario enfriar la impresora a 0 °C entre piezas. El flujo eficiente es:

1. **Termina la Impresión 1:** La boquilla se apaga automáticamente; la cama empieza a bajar.
2. **Enfriamiento Parcial (Clave):** Dejar enfriar la cama solo hasta **50 °C - 60 °C** (para ABS/PETG) o **35 °C - 40 °C** (para PLA). A esta temperatura el plástico se contrae y se despega de forma segura sin deformarse ni quemarte.
3. **Retirar y Limpiar:** Retirar la lámina PEI, flexionar, quitar la pieza y limpiar con alcohol isopropílico (se evaporará rápido por el calor remanente).
4. **Preheat de la Impresión 2:** Colocar la lámina vacía y activar inmediatamente el *Preheat Inteligente* (Cama a Temp. Objetivo / Boquilla a 140 °C). Como la cama ya estaba a 50 °C, recuperará el calor en la mitad de tiempo.
5. **Laminar y Enviar:** Mandar el siguiente archivo desde OrcaSlicer.