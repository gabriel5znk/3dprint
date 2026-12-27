# Guía Práctica de Calibración y Mantenimiento: Ender 3 S1 Plus

## 1. Orden de Calibración de la Cama
Para lograr una primera capa perfecta, se debe seguir estrictamente este orden:
1. **Calibración Manual (Papel):** Se realiza con la cama y la boquilla calientes. Sirve para dejar la estructura lo más recta posible a nivel físico.
2. **Auto-Leveling (CR-Touch):** Crea una malla digital en 3D para corregir las micro-imperfecciones o curvaturas de la superficie.
3. **Z-Offset:** Es el toque final. Ajusta la distancia exacta de altura entre la punta de la boquilla y la cama usando el papel en el centro.

---

## 2. Dirección de Giro de las Tuercas (Mirando desde arriba)
Según el manual oficial de Creality para este modelo:
* **Sentido Reloj (Clockwise):** ACERCA la cama a la boquilla (Sube la cama). *Usa esto si el papel pasa muy suelto.*
* **Sentido Contrarreloj (Counterclockwise):** ALEJA la cama de la boquilla (Baja la cama). *Usa esto si el papel está atrapado o la boquilla raspa.*

---

## 3. Configuración Esencial en OrcaSlicer
El comando de inicio `G28` (Home) desactiva el auto-leveling por seguridad en el firmware. Para obligar a la impresora a usar la malla guardada en cada impresión, se debe modificar el código:
* **Ruta:** Ajustes de la impresora -> `Machine G-code` -> `Change start G-code`.
* **Modificación:** Añadir justo debajo de la línea `G28` lo siguiente:
```text
  M420 S1 ; Activar nivelacion automatica guardada