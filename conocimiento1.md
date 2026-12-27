# Resumen de Aprendizaje: Optimización de Impresión 3D

## 1. Orientación de las Piezas (¿Echadas o Paradas?)
* **Regla General:** Casi siempre es mejor imprimir las piezas **echadas (horizontales)** en lugar de paradas (verticales).
* **Beneficios de imprimir piezas planas:**
  * **Mayor estabilidad:** Mayor superficie de contacto con la cama, evitando que se despegue.
  * **Resistencia mecánica:** Las capas se alinean de forma continua, haciendo la pieza más resistente a la tracción.
  * **Ahorro de tiempo y material:** Se reduce la altura en el eje Z, lo que acelera la impresión y minimiza la necesidad de soportes.

## 2. Cómo Saber las Medidas de la Pieza
* El código G-Code (líneas de comandos numéricos) no sirve para medir el total del objeto.
* **Conversión Clave:** Los laminadores miden en milímetros (mm). Para pasarlo a centímetros (cm), se divide entre 10 ($10\text{ mm} = 1\text{ cm}$).
* **En Creality Print:** Se puede ver en el cuadro blanco de información (esquina inferior derecha) o seleccionando la pieza y abriendo la herramienta de **Escala** en la barra lateral derecha.

## 3. Impresión en Lote (Varias figuras a la vez)
* Se pueden imprimir múltiples figuras pequeñas en una sola sesión para ahorrar tiempo de preparación.
* **Proceso:** Se usa la opción **Multiplicar/Clonar** (clic derecho sobre la pieza) o se arrastran varios STL.
* **Herramienta Clave:** Usar la función **Organizar todo** (*Arrange All*) para que el laminador distribuya las piezas automáticamente manteniendo una distancia segura (mínimo $1\text{ cm}$) para evitar que se fusionen.

## 4. Orientación de Modelos Complejos (Caso: Capuchón de Lápiz / Mano)
* Al importar archivos, muchas veces vienen en posiciones incorrectas (flotando o con mínimo apoyo).
* **Herramienta "Lay on Face" / "Colocar cara en la cama":** 
  * En **Orca Slicer**, se activa seleccionando la pieza y presionando la tecla **`F`** (o el icono del plato con la flecha hacia abajo). Permite hacer clic en la zona más plana del objeto para asentarlo perfectamente en la base.

## 5. El Dilema de los Soportes en Piezas Huecas
* Las advertencias de "regiones flotantes" aparecen cuando partes externas (como los dedos del modelo) quedan en el aire tras acostar la pieza.
* **Problema:** Los soportes automáticos en "Todas partes" rellenan los huecos funcionales (como el agujero donde entra el lápiz), siendo imposibles de quitar después.
* **Soluciones en Orca Slicer:**
  1. **Solo desde la cama (*Only on build plate*):** Evita que se generen soportes dentro del agujero del lápiz, creando torres de soporte únicamente desde el suelo para las partes externas.
  2. **Bloqueador de soporte (*Support Blocker*):** Usar la herramienta de pintura (icono de pincel) en modo "Bloquear" (color rojo) para pintar manualmente el interior del hueco y prohibir que el programa ponga material allí.