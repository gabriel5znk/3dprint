# Bitácora de Calibración y Resolución de Problemas - Ender 3 S1 Plus

## 1. Diagnóstico del Problema de Hilos (Stringing)
A pesar de realizar pruebas de temperatura, flujo, *Pressure Advance* y retracción, la impresora seguía generando hilos excesivos. 
* **Caso particular:** El test de retracción mostró ligera mejora en un valor muy corto (**0.5 mm**) y temperaturas altas (**225°C - 230°C**).
* **Conclusión técnica:** Esta combinación no es habitual para un extrusor directo (*Sprite*). A 230°C el PLA está demasiado líquido, lo que genera goteo por gravedad (*oozing*) que una retracción tan corta no puede compensar.

## 2. Plan de Acción contra los Hilos (Culpables Ocultos)

### A. Parámetros del Laminador Recomendados:
* **Distancia de retracción:** Subir al rango ideal de extrusión directa: **0.8 mm a 1.2 mm** (comenzar probando con 1.0 mm).
* **Velocidad de retracción:** Mantenerla entre **35 mm/s y 45 mm/s** (evitar velocidades excesivas como +60 mm/s que hacen patinar el filamento).
* **Velocidad de desplazamiento (Travel Speed):** Subirla a **150 mm/s - 200 mm/s** para que la boquilla se mueva rápido entre piezas y no le dé tiempo de gotear.
* **Modo Peinado / Evitar cruzar perímetros:** Activarlo para que los viajes se hagan por el interior de la pieza.
* **Z-Hop (Salto en Z al retraer):** **DESACTIVARLO**. En muchas configuraciones, el micro-levantamiento alivia la presión de forma incorrecta y crea hilos verticales perfectos.

### B. Factor Humedad y Entorno:
* **Contexto Geográfico:** Al estar en **La Paz, Bolivia**, el clima es predominantemente seco (humedad baja ~20%), lo que reduce drásticamente el riesgo de que el filamento se degrade rápidamente por el ambiente.
* **Humedad de Fábrica:** A pesar del clima seco local, los filamentos pueden venir húmedos de origen (por el agua de enfriamiento en su fabricación). Si se escuchan chasquidos al imprimir, el filamento requiere secado (50°C por 4-6 horas).

### C. Ajustes Mecánicos:
* Revisar la **tensión del extrusor** mediante el tornillo lateral del *Sprite* para asegurar que los engranajes no patinen en las retracciones.
* Verificar el desgaste físico de la boquilla de latón.

---

## 3. Procedimiento ante Fin de Filamento a Mitad de Impresión

La Ender 3 S1 Plus cuenta con sensor de filamento que pausa la máquina automáticamente. El protocolo de acción es:

1. **Mantener la cama caliente:** Asegurar que la cama no baje de sus 50°C - 60°C para que la pieza no se despegue mientras se hace el cambio.
2. **Preparar el nuevo filamento:** Cortar la punta en un **ángulo de 45 grados** para facilitar el recorrido.
3. **Purgar e Introducir:** Retirar el excedente viejo, presionar la palanca del extrusor e introducir el nuevo filamento manualmente hasta que salga plástico limpio por la boquilla (cambio de color completo si aplica).
4. **Limpieza y Reinicio:** Limpiar la punta de la boquilla con pinzas y seleccionar **"Resume" (Reanudar)** en la pantalla.
5. *Nota en caso de fallo del sensor:* Si la impresora imprimió "en el aire", pausar de inmediato. Si la pérdida fue de pocas capas, reanudar (dejará una marca estética); si fue de más de 1 mm, es mejor abortar la impresión.

---

## 4. Próximos Pasos (Hoja de Ruta)
Tras cambiar a un rollo de filamento nuevo:
1. **REPETIR el test de torre de temperatura** con el nuevo filamento. Cada marca y color (pigmentación) reacciona distinto, y se debe hallar el nuevo "punto dulce" térmico (idealmente apuntando a bajar de los 225°C hacia el rango de 210°C - 215°C si el filamento lo permite).
2. Con la temperatura óptima definida, aplicar los parámetros de movimiento e hilos detallados en el punto 2.