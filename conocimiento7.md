# Minuta de Calibración: Misterio de la Torre de Temperatura (PLA)

## 📌 Contexto
Se realizó una prueba de torre de temperatura en **Orca Slicer** utilizando una **Ender 3 S1 Plus** con filamento **PLA**. El resultado fue contraintuitivo: la mejor calidad (letras definidas y sin hilos) se obtuvo a la temperatura máxima de la torre (**230°C**), empeorando la calidad a medida que la temperatura bajaba.

---

## 🔍 Posibles Causas del Fenómeno
1. **Subextrusión por frío / Límite de velocidad:** A bajas temperaturas y altas velocidades, el extrusor *Sprite* directo no logra derretir el plástico lo suficientemente rápido, haciendo que patine, pierda presión y genere hilos "falsos" o letras deformadas.
2. **Termistor descalibrado:** Es muy probable que el sensor de la impresora tenga un margen de error y esté leyendo por encima de la realidad (ej. marca 230°C pero la boquilla está realmente a ~210°C).
3. **Propiedades del filamento:** El PLA puede contener aditivos (como en el PLA+ o Silk) o haber absorbido humedad, alterando su comportamiento térmico.

---

## 🛠️ Plan de Acción y Conclusiones

* **Temperatura seleccionada:** Se acuerda probar con un punto medio de **225°C** para equilibrar fluidez y estabilidad.
* **Prueba de fuego (Fuerza mecánica):** Se recomienda intentar romper la torre en la zona de 230°C/225°C. Si es la sección más resistente, la temperatura es la correcta. Si se rompe como galleta, el plástico se degradó por exceso de calor real y habrá que bajar la temperatura y la velocidad.
* **Dónde configurar el cambio:** El ajuste de 225°C se debe hacer **únicamente en Orca Slicer** (en el perfil del filamento). El archivo G-code resultante ordenará automáticamente a la impresora a qué temperatura trabajar, ignorando los menús internos de la pantalla.
* **Uso del menú de la impresora:** La sección "PLA Settings" de la Ender 3 se dejará exclusivamente para precalentamiento manual (cambio de filamento, limpieza o nivelación), no para imprimir.