# 📓 Notas de Calibración: ABS en Ender 3 S1 Plus

## 1. Diagnóstico del fallo de la Primera Capa
En el test de velocidad volumétrica inicial, la primera capa fallaba debido a que las configuraciones de estos tests suelen forzar velocidades demasiado altas o activar el ventilador de capa, algo crítico para el ABS.

### Soluciones aplicadas para asegurar la adherencia:
* **Temperatura de la Cama:** Subir de 95°C a **100°C - 105°C** (las camas grandes de 300x300 disipan mucho calor; requiere precalentamiento de 5-10 min).
* **Temperatura de Boquilla:** Fijar en **250°C** para mejorar la fluidez inicial.
* **Velocidad de primera capa:** Forzar a un máximo de **15 - 20 mm/s** en el laminador.
* **Ventilador de capa:** **0%** de manera estricta durante las primeras 3 a 4 capas.
* **Z-Offset:** Ligeramente más bajo (más "aplastado") en comparación con el PLA.
* **Preparación:** Limpieza con alcohol isopropílico al 99% en frío y uso de adherente (laca o pegamento en barra).

---

## 2. El Límite Volumétrico del Extrusor *Sprite Pro*
* El perfil por defecto de **12 mm³/s** representa el límite teórico superior seguro para el bloque de calor estándar de fábrica con ABS a 245°C.
* Aumentar este valor a ciegas puede provocar **delaminación** (las capas no se fusionan bien por falta de calor) y fallos mecánicos (*clack-clack* del extrusor).

### Cómo superar el límite de 12 mm³/s (Opciones):
1. **Subir Temperatura:** Imprimir a **255°C - 260°C** para licuar más rápido el filamento (el extrusor es All-Metal y lo soporta).
2. **Mejora de Hardware:** Instalar una boquilla de alto flujo tipo **CHT** (puede elevar el flujo real a **18-20 mm³/s** sin cambiar el bloque de calor).

---

## 3. Optimización del Test en OrcaSlicer (Método Rápido)
Para no gastar filamento ni tiempo en rangos bajos que el extrusor ya domina, se determinó un test "hackeado" y acotado para buscar directamente el límite superior real:

* **Velocidad volumétrica inicial:** `11 mm³/s`
* **Velocidad volumétrica final:** `17 mm³/s`
* **Paso:** `0.5 mm³/s`

### 🔍 Qué evaluar visualmente en la pieza impresa:
* **Zona Perfecta (Base):** Acabado brillante/satinado y sólido.
* **Punto de Quiebre (Límite):** La pared se vuelve **mate u opaca**. Ese milímetro exacto marca el límite donde el plástico ya no absorbe suficiente calor.
* **Fallo Crítico:** Aparición de líneas discontinuas, subextrusión o saltos en el motor del extrusor. El valor justo antes de este punto será el flujo máximo real para ese filamento.