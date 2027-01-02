# Perfiles de OrcaSlicer — Creality Ender 3 S1 Plus (Stock)

Conjunto de perfiles de usuario (`from: "User"`) diseñados y validados para **OrcaSlicer 2.5.4** sobre una **Creality Ender 3 S1 Plus de fábrica** (extrusor Sprite Direct Drive con garganta PTFE stock, CR-Touch, cama 300 x 300 x 300 mm, lámina PEI, entorno seco de La Paz, Bolivia).

Los archivos están instalados directamente en:
`~/.var/app/com.orcaslicer.OrcaSlicer/config/OrcaSlicer/user/default/`

Y respaldados en este directorio (`orcaslicer-profiles/`) para portabilidad o restauración.

## 1. Perfil de Impresora (`machine/`)

- `Ender 3 S1 Plus Stock (Sprite Direct + CR-Touch).json`
  - Hereda de: `Creality Ender-3 S1 Plus 0.4 nozzle`
  - `machine_start_gcode`: precalentamiento inteligente (`M104 S150`) mientras sube la cama para evitar goteo, `G28` seguido obligatoriamente de `M420 S1` para activar la malla guardada del CR-Touch, y doble línea de purga.
  - Retracción base Direct Drive: `1.0 mm` a `40 mm/s` (retracción y desretracción), `z_hop: 0` (desactivado para evitar hilos verticales) y `wipe: 1` (`70%` retracción antes de limpieza).

## 2. Perfiles de Filamento (`filament/`)

Todos los perfiles fijan las temperaturas de cama en los cuatro tipos de placa de OrcaSlicer (`cool_plate`, `eng_plate`, `hot_plate`, `textured_plate`) para evitar discrepancias al cambiar de placa en la interfaz.

| Perfil | Boquilla (1ra / Resto) | Cama (1ra / Resto) | Ventilador (Sin aire / Rango) | MVS (mm3/s) | Retracción | Uso recomendado |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `E3S1P - PLA Estandar (210C)` | 215 C / 210 C | 60 C / 60 C | 1 capa / 100% | 12 | 1.0 mm @ 40 mm/s | PLA estándar tras torre de temperatura en rango normal. |
| `E3S1P - PLA Calibrado Alto Flujo (225C)` | 225 C / 225 C | 60 C / 60 C | 1 capa / 100% | 12 | 1.0 mm @ 40 mm/s | PLA+/Silk o rollos que rinden mejor a 225 C según pruebas locales. |
| `E3S1P - PETG Anti-Hilos (235C)` | 240 C / 235 C | 80 C / 75 C | 3 capas / 30% - 50% | 9 | 1.0 mm @ 35 mm/s | Piezas funcionales con baja formación de hilos y buena adhesión entre capas. |
| `E3S1P - ABS Conservador Stock PTFE (235C)` | 235 C / 235 C | 95 C / 95 C | 4 capas / 0% - 10% | 8 | 0.8 mm @ 40 mm/s | ABS conservador con margen de seguridad para la garganta PTFE stock (evita acercarse a 245 C ante picos de PID). |
| `E3S1P - TPU 95A Direct Drive (220C)` | 220 C / 220 C | 50 C / 45 C | 1 capa / 50% - 80% | 3.5 | 0.2 mm @ 20 mm/s | Filamento flexible; el límite MVS de 3.5 mm3/s evita enredos y atascos en el Sprite. |

## 3. Perfiles de Proceso (`process/`)

Todos los perfiles incluyen:
- **Soportes en árbol orgánicos** (`tree(auto)` / `organic`) activados con `support_on_build_plate_only: 1` (solo desde la cama, protegiendo huecos funcionales internos).
- **Relleno Gyroid** (evita que la boquilla golpee cruces de relleno y mejora resistencia isotrópica).
- **Control de hilos:** `travel_speed` de `170–180 mm/s`, `reduce_crossing_wall: 1` (evita cruzar perímetros) y compensación de pata de elefante de `0.15 mm`.

| Perfil | Capa | Paredes / Relleno | 1ra Capa | Soportes (Top Z / XY / Interfaz) | Cuándo usarlo |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `0.20mm E3S1P Estandar + Soportes Arbol` | 0.20 mm | 3 / 15% Gyroid | 25 mm/s | 0.20 mm / 0.60 mm / 2 capas | Uso general diario en PLA o TPU. |
| `0.16mm E3S1P Detalle + Soportes Arbol` | 0.16 mm | 3 / 15% Gyroid | 20 mm/s | 0.18 mm / 0.60 mm / 3 capas | Figuras, miniaturas y acabados finos (`precise_outer_wall: 1`). |
| `0.20mm E3S1P ABS Anti-Warping + Soportes` | 0.20 mm | 3 / 20% Gyroid | 18 mm/s | 0.20 mm / 0.60 mm / 2 capas | ABS en cama 300x300; añade `brim` exterior de 8 mm y primera capa lenta. |
| `0.20mm E3S1P Funcional + Soportes PETG` | 0.20 mm | 4 / 25% Gyroid | 20 mm/s | 0.24 mm / 0.70 mm / 2 capas (0.3 mm) | Piezas mecánicas en PETG; mayor holgura Z/XY para que los soportes no se suelden. |

## 4. Notas importantes de uso

1. **Primera apertura de OrcaSlicer:** Al abrir OrcaSlicer por primera vez en este equipo, selecciona **Creality Ender-3 S1 Plus (0.4 nozzle)** en el asistente inicial. Luego tus perfiles personalizados aparecerán automáticamente bajo los presets de usuario.
2. **Piezas con huecos funcionales:** Los perfiles ya bloquean soportes internos mediante `Solo en la cama`. Si una geometría compleja aún intenta generar soporte en un hueco, usa la herramienta de pintura de soportes (modo bloquear).
3. **ABS en cama 300x300 y garganta PTFE stock:** El tubo PTFE interno de la Ender 3 S1 Plus comienza a degradarse y liberar gases si se supera 240 C de forma continua (o con picos de PID a 245–250 C). Por seguridad, el perfil está configurado en 235 C y MVS de 8 mm3/s para dejar margen térmico. Usa siempre buena ventilación (sin aves en la habitación), precalienta la cama 5 a 10 minutos a 95 C y aplica laca o pegamento en barra sobre el PEI limpio. Si planeas imprimir ABS con frecuencia por encima de 240 C, instala un heatbreak Bi-Metal / All-Metal.
4. **PETG en PEI texturizado o liso:** Si se adhiere en exceso, usa una capa fina de pegamento en barra como agente desmoldante.
