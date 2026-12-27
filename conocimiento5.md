# Guía de Identificación y Diagnóstico de Filamentos Misteriosos en Impresión 3D

Este documento compendia los métodos de identificación para un filamento desconocido y el diagnóstico de fallas cuando la impresión produce hilos sueltos y enredos ("efecto espagueti").

---

## 1. Protocolo de Identificación del Material

Cuando se desconoce el tipo de filamento, se debe seguir el siguiente orden de descarte físico y químico:

### A. Inspección Visual y Mecánica (Flexión)
* **PLA:** Acabado brillante, muy rígido. Al doblarse bruscamente **se rompe haciendo un "clic" limpio**.
* **PETG:** Ligeramente translúcido o brillante, más elástico. Al doblarse **se blanquea en la zona de flexión pero no se rompe**.
* **ABS:** Acabado más mate. Al doblarse se blanquea. Es notablemente más ligero que el PLA.
* **TPU:** Completamente flexible, consistencia similar a la goma o caucho.

### B. Prueba de Flotación (Densidad)
* **Método:** Preparar un vaso de agua saturada con sal (añadir un par de cucharadas y mezclar bien).
* **Resultado:** El **ABS flotará** en la superficie debido a su baja densidad, mientras que el **PLA y el PETG se hundirán** al fondo.

### C. Prueba del Quemado (La más definitiva)
*Cortar un trozo de 5 cm, sujetarlo con pinzas y encenderlo con mechero en un área ventilada:*

| Material | Olor al quemarse | Tipo de llama / Humo | Comportamiento |
| :--- | :--- | :--- | :--- |
| **PLA** | Dulce (palomitas de maíz / azúcar) | Llama azul/amarilla, sin humo | Gotea fluido, arde despacio |
| **ABS** | Químico fuerte (plástico quemado) | Llama amarilla, **humo negro y hollín** | Arde rápido, genera ceniza |
| **PETG** | Dulce pero químico pesado | Llama amarilla, casi sin humo | Se derrite lento, forma hilos largos |
| **Nylon** | Pelo quemado o lana | Llama azul con punta amarilla, sin humo | Burbujea y gotea como cera |

### D. Prueba de Disolventes
* **Acetona Pura:** Si el filamento se ablanda inmediatamente y se disuelve (creando una pasta), es **ABS**. El PLA y el PETG no reaccionan.
* **Agua corriente:** Si el filamento se vuelve pegajoso o empieza a deshacerse en agua, es un filamento hidrosoluble de soporte (como el **PVA**).

---

## 2. Diagnóstico del Error: "Hilos sueltos, rulos y falta de unión"

Si al intentar imprimir con parámetros de PLA (ej. 200°C en boquilla / 60°C en cama) el plástico sale como un enredo de hilos sueltos que no conectan, las conclusiones y soluciones son:

### Conclusión A: El filamento requiere mayor temperatura (PETG o ABS)
Si es PETG o ABS, los 200°C del PLA no alcanzan a derretirlo adecuadamente. El plástico sale extremadamente viscoso, se enfría al instante en el aire, se encoge formando rulos y no se adhiere a la cama ni a las capas anteriores.
* **Solución:** Subir la boquilla a **240°C** y la cama a **80°C - 90°C** y realizar una prueba.

### Conclusión B: Altura incorrecta de la primera capa (Cama descalibrada)
Si la boquilla está demasiado lejos de la cama, el filamento cae al vacío sin "aplastarse" contra la superficie. El movimiento del cabezal arrastra el hilo y genera el nido de fideos.
* **Solución:** Volver a nivelar la cama garantizando que el plástico quede ligeramente aplanado en la primera capa.

### Conclusión C: Contaminación o falta de adherencia en la cama
La superficie de impresión tiene grasa o polvo, lo que causa que la pieza se despegue inmediatamente al iniciar.
* **Solución:** Limpiar la cama con alcohol isopropílico. Si es ABS, aplicar adhesivo (laca o pegamento en barra) y preferir impresoras cerradas.

### Conclusión D: Error de diámetro del filamento (Subextrusión severa)
Intentar introducir un filamento de **2.85 mm** en un sistema configurado para **1.75 mm** atascará el extrusor, haciendo que patine y solo expulse hilos mínimos e inconexos.
* **Solución:** Verificar con un calibre que el diámetro del filamento coincida con el estándar de la impresora (normalmente 1.75 mm).

---
## 3. Próximo paso recomendado
Para verificar la fluidez del material sin arruinar una impresión, calentar la boquilla manualmente a **235°C** y ordenar una extrusión libre en el aire. Si el hilo cae recto y constante, el material es apto para trabajar a alta temperatura (PETG/ABS).