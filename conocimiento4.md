# Resumen de Optimización y Filosofía de Calibración en Impresión 3D

## 1. Impacto en Tiempos de Impresión (Ahorros Estimados)
Optimizar la velocidad y el flujo es la forma más drástica de reducir el tiempo en máquina:

*   **Velocidad Volumétrica Máxima (MVS):** Ahorro del **20% al 50%**. Es clave en piezas grandes, rellenos densos o al usar boquillas de alto flujo (como las CHT). No genera impacto en piezas muy pequeñas o detalladas.
*   **Aceleración Máxima:** Ahorro del **15% al 40%**. Permite al cabezal alcanzar su velocidad objetivo casi instantáneamente. Es fundamental en piezas complejas con muchos cambios de dirección (ej. un Benchy); apenas influye en líneas rectas gigantes.
*   **Combo (Ambas Optimizadas):** Ahorro del **40% al 70%**. Es el estándar de las impresoras modernas de alta velocidad (CoreXY / Klipper).

---

## 2. El Peso Real de las Calibraciones
No todas las configuraciones del laminador influyen de la misma manera en el resultado:

*   **Fundamentales (Calidad y Cohesión):** *Temperatura* y *Retracciones*. Evitan fallas catastróficas y eliminan los molestos hilos (*stringing*).
*   **Precisión Geométrica:** *Flujo (Multiplicador de Extrusión)* y *Pressure Advance*. Si se ignoran al imprimir a alta velocidad, las piezas mecánicas no encajarán debido a tolerancias erróneas y las esquinas saldrán abultadas o deformes.
*   **Velocidad Pura:** *Velocidad Volumétrica* y *Aceleración*. No cambian drásticamente la estética, pero determinan si la impresora tarda 10 horas o 4 horas en terminar.

---

## 3. Filosofía del Uso del Filamento: ¿Calibrar o Imprimir?
Para evitar el desperdicio innecesario de material en infinitos test de calibración que terminan en la basura, se propone la siguiente mentalidad:

> **"La calibración debe ser reactiva, no preventiva."**

*   **El propósito define el esfuerzo:** Las piezas estéticas (figuras, cosplay) solo requieren temperatura y retracción controladas. Las piezas mecánicas (engranajes, encajes) sí justifican calibrar el flujo a fondo.
*   **El filamento como seguro de vida:** Gastar 10 gramos en un test rápido es aceptable si eso previene el fallo de una impresión real de 300 gramos. 
*   **La regla del "Suficientemente Bueno" (*Good Enough*):** Si la pieza cumple su función, se ve bien a un metro de distancia y las tolerancias se resuelven con un poco de lija, la configuración ya es perfecta. No busques la perfección matemática a costa de vaciar tus bobinas en cubos de prueba.

### Protocolo de Decisión:
1. Imprime una pieza real pequeña que necesites.
2. Si tiene hilos ➡️ Calibración estética (*Retracción/Temperatura*).
3. Si no encaja o mide mal ➡️ Calibración dimensional (*Flujo*).
4. Si las esquinas se deforman a alta velocidad ➡️ Calibración dinámica (*Pressure Advance*).
5. Si sale bien de entrada ➡️ **No toques nada y disfruta de tu impresora.**