document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  initCopyGCode();
  initBedScrewsAssistant();
  initFilamentWizard();
  initMvsCalculator();
  initSearch();
});

/**
 * 1. SPA ROUTER
 * Maneja el cambio de secciones mediante el menú lateral
 */
function initRouter() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.section-panel');
  const headerTitle = document.getElementById('current-section-title');

  function navigateTo(targetId) {
    // Desactivar todos los enlaces y secciones
    navItems.forEach(item => item.classList.remove('active'));
    sections.forEach(sec => sec.classList.remove('active'));

    // Activar el enlace seleccionado y su sección correspondiente
    const activeItem = document.querySelector(`.nav-item[data-target="${targetId}"]`);
    const activeSection = document.getElementById(targetId);

    if (activeItem && activeSection) {
      activeItem.classList.add('active');
      activeSection.classList.add('active');
      
      // Actualizar el título del header
      const titleSpan = activeItem.textContent.trim();
      headerTitle.textContent = titleSpan;
    }
  }

  // Escuchar clics en los enlaces
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('data-target');
      window.location.hash = targetId;
      navigateTo(targetId);
    });
  });

  // Manejar hash inicial o navegación del historial
  function handleHash() {
    const hash = window.location.hash.substring(1);
    if (hash) {
      navigateTo(hash);
    } else {
      navigateTo('dashboard');
    }
  }

  window.addEventListener('hashchange', handleHash);
  handleHash(); // Ejecución inicial
}

/**
 * 2. COPIADOR DE G-CODE
 * Copia el comando M420 S1 seguro al portapapeles
 */
function initCopyGCode() {
  const btn = document.getElementById('btn-copy-gcode');
  const codeBlock = document.getElementById('gcode-block');

  if (!btn || !codeBlock) return;

  btn.addEventListener('click', () => {
    const codeText = codeBlock.textContent;
    navigator.clipboard.writeText(codeText).then(() => {
      const originalText = btn.textContent;
      btn.textContent = '¡Copiado!';
      btn.classList.add('btn-accent');
      
      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('btn-accent');
      }, 2000);
    }).catch(err => {
      console.error('Error al copiar al portapapeles: ', err);
    });
  });
}

/**
 * 3. ASISTENTE DE AJUSTE DE TUERCAS DE CAMA
 * Ayuda al usuario a saber hacia dónde girar las tuercas de nivelación
 */
function initBedScrewsAssistant() {
  const selectCorner = document.getElementById('bed-corner-select');
  const btnLoose = document.getElementById('btn-paper-loose');
  const btnTight = document.getElementById('btn-paper-tight');
  const instructionBox = document.getElementById('bed-instruction');
  const bedPlate = document.getElementById('bed-plate-visual');
  const screws = {
    tl: document.getElementById('screw-tl'),
    tr: document.getElementById('screw-tr'),
    bl: document.getElementById('screw-bl'),
    br: document.getElementById('screw-br')
  };

  let activeCorner = 'tl';

  function updateActiveScrew() {
    // Remover clase activa de todos los tornillos
    Object.values(screws).forEach(s => {
      if (s) s.classList.remove('active');
    });
    // Activar el tornillo seleccionado
    const selectedScrew = screws[activeCorner];
    if (selectedScrew) {
      selectedScrew.classList.add('active');
    }
  }

  selectCorner.addEventListener('change', (e) => {
    activeCorner = e.target.value;
    updateActiveScrew();
    instructionBox.textContent = 'Selecciona el comportamiento del papel para ver la instrucción de giro.';
    if (bedPlate) {
      bedPlate.classList.remove('clockwise', 'counter');
    }
  });

  function calculateDirection(isLoose) {
    if (bedPlate) {
      bedPlate.classList.remove('clockwise', 'counter');
    }

    let directionText = '';
    let directionCode = '';
    
    // Reglas basadas en el manual:
    // Clockwise (reloj) -> ACERCA cama a boquilla (sube cama) -> Usar si el papel está suelto.
    // Counterclockwise (contrarreloj) -> ALEJA cama de boquilla (baja cama) -> Usar si el papel está apretado/raspa.
    if (isLoose) {
      directionText = 'Gira en SENTIDO HORARIO (Clockwise) la tuerca seleccionada. Esto SUBIRÁ la cama acercándola a la boquilla.';
      directionCode = 'clockwise';
    } else {
      directionText = 'Gira en SENTIDO CONTRARRELOJ (Counterclockwise) la tuerca seleccionada. Esto BAJARÁ la cama alejándola de la boquilla.';
      directionCode = 'counter';
    }

    const cornerNames = {
      tl: 'Superior Izquierda (Frontal/Trasera)',
      tr: 'Superior Derecha',
      bl: 'Inferior Izquierda',
      br: 'Inferior Derecha'
    };

    // Usar textContent seguro para evitar XSS
    instructionBox.textContent = `Para la esquina ${cornerNames[activeCorner]}: ${directionText}`;
    
    if (bedPlate && directionCode) {
      bedPlate.classList.add(directionCode);
    }
  }

  btnLoose.addEventListener('click', () => calculateDirection(true));
  btnTight.addEventListener('click', () => calculateDirection(false));

  // Inicialización
  updateActiveScrew();
}

/**
 * 4. WIZARD / SELECTOR DE IDENTIFICACIÓN DE FILAMENTOS
 */
function initFilamentWizard() {
  const wizardBox = document.getElementById('wizard-result-box');
  const detectedName = document.getElementById('wizard-detected-name');
  const detectedDesc = document.getElementById('wizard-detected-desc');
  const btnReset = document.getElementById('btn-reset-wizard');
  
  // Guardar respuestas seleccionadas
  let selections = {
    flex: null,
    float: null,
    burn: null,
    solvent: null
  };

  // Referencia a las preguntas para mostrarlas/ocultarlas
  const questions = {
    2: document.querySelector('.wizard-question[data-step="2"]'),
    3: document.querySelector('.wizard-question[data-step="3"]'),
    4: document.querySelector('.wizard-question[data-step="4"]')
  };

  const materials = [
    {
      name: 'PLA',
      properties: { flex: 'pla-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      desc: 'Filamento biodegradable estándar y fácil de imprimir. Se caracteriza por ser muy rígido y romperse con un "clic" limpio al doblarse bruscamente, se hunde en agua salada y arde con olor dulce a azúcar/palomitas.'
    },
    {
      name: 'TPU',
      properties: { flex: 'tpu-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      desc: 'Filamento elástico de consistencia gomosa. Totalmente flexible y deformable mecánicamente, se hunde en agua salada y no reacciona al contacto con acetona.'
    },
    {
      name: 'PETG',
      properties: { flex: 'petg-abs-flex', float: 'sink', burn: 'heavy-sweet', solvent: 'no-reaction' },
      desc: 'Filamento de ingeniería brillante y translúcido. Se dobla blanqueando la zona pero no se rompe, se hunde en agua salada, arde despacio formando hilos largos con olor químico dulce pesado y resiste la acetona pura.'
    },
    {
      name: 'ABS',
      properties: { flex: 'petg-abs-flex', float: 'float', burn: 'chemical-soot', solvent: 'dissolve' },
      desc: 'Filamento ligero y mate. Se dobla blanqueando, flota en agua salada saturada, arde rápidamente produciendo humo negro y hollín con olor a plástico quemado fuerte, y se disuelve en acetona pura.'
    },
    {
      name: 'Nylon (PA)',
      properties: { flex: 'petg-abs-flex', float: 'sink', burn: 'hair-wax', solvent: 'no-reaction' },
      desc: 'Filamento de gran tenacidad y flexibilidad. Al doblarse blanquea, se hunde en agua salada, arde con olor a pelo quemado/lana y gotea como cera de vela.'
    }
  ];

  // Configurar event listeners para los botones de opciones
  const wizardButtons = document.querySelectorAll('.wizard-btn');
  wizardButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const parentQuestion = btn.closest('.wizard-question');
      const step = parseInt(parentQuestion.getAttribute('data-step'), 10);
      const value = btn.getAttribute('data-value');
      
      const keyMap = { 1: 'flex', 2: 'float', 3: 'burn', 4: 'solvent' };
      const key = keyMap[step];

      if (btn.classList.contains('selected')) {
        // Toggle: Si ya estaba seleccionado, se deselecciona y limpia este paso y los siguientes
        btn.classList.remove('selected');
        selections[key] = null;
        clearSubsequentSteps(step);
      } else {
        // Seleccionar este botón y desmarcar sus hermanos
        parentQuestion.querySelectorAll('.wizard-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selections[key] = value;
        clearSubsequentSteps(step); // al cambiar una respuesta intermedia, limpiamos los siguientes pasos
      }

      updateWizardFlowAndDiagnostics(step, value);
    });
  });

  // Limpia selecciones de pasos superiores al actual
  function clearSubsequentSteps(currentStep) {
    const keyMap = { 1: 'flex', 2: 'float', 3: 'burn', 4: 'solvent' };
    for (let i = currentStep + 1; i <= 4; i++) {
      const key = keyMap[i];
      selections[key] = null;
      if (questions[i]) {
        questions[i].querySelectorAll('.wizard-btn').forEach(b => b.classList.remove('selected'));
        questions[i].style.display = 'none';
      }
    }
  }

  function updateWizardFlowAndDiagnostics(step, value) {
    // 1. Controlar flujo del cuestionario (unlocked/visibility)
    if (selections.flex === 'pla-flex' || selections.flex === 'tpu-flex') {
      // PLA o TPU no requieren más preguntas
      questions[2].style.display = 'none';
      questions[3].style.display = 'none';
      questions[4].style.display = 'none';
    } else if (selections.flex === 'petg-abs-flex') {
      // Revelar paso 2
      questions[2].style.display = 'block';

      if (selections.float !== null) {
        // Revelar paso 3
        questions[3].style.display = 'block';

        if (selections.burn !== null) {
          if (selections.float === 'float' && selections.burn === 'chemical-soot') {
            // Requiere acetona para confirmar ABS puro vs mezcla
            questions[4].style.display = 'block';
          } else {
            questions[4].style.display = 'none';
          }
        }
      }
    }

    // 2. Realizar diagnóstico
    let candidates = materials.filter(mat => {
      for (const [key, value] of Object.entries(selections)) {
        if (value !== null && mat.properties[key] !== value) {
          return false;
        }
      }
      return true;
    });

    const activeFiltersCount = Object.values(selections).filter(v => v !== null).length;

    if (activeFiltersCount === 0) {
      detectedName.textContent = 'Todos los Materiales';
      detectedName.style.color = 'var(--text-muted)';
      detectedDesc.textContent = 'Selecciona una o más de las pruebas físicas y químicas anteriores para filtrar los posibles materiales del rollo sin etiqueta.';
      return;
    }

    if (candidates.length === 1) {
      detectedName.textContent = candidates[0].name;
      detectedName.style.color = 'var(--accent)';
      detectedDesc.textContent = candidates[0].desc;
    } else if (candidates.length > 1) {
      const namesList = candidates.map(c => c.name).join(', ');
      detectedName.textContent = `Posibles: ${namesList}`;
      detectedName.style.color = 'var(--accent)';
      detectedDesc.textContent = `Hay ${candidates.length} materiales compatibles con tus respuestas. Realiza la siguiente prueba desbloqueada para descartar opciones y llegar al definitivo.`;
    } else {
      // Diagnósticos especiales de descarte cuando el árbol difiere
      if (selections.flex === 'petg-abs-flex' && selections.float === 'float' && selections.burn !== null) {
        detectedName.textContent = 'ABS (Inconsistente / Modificado)';
        detectedName.style.color = 'var(--accent)';
        detectedDesc.textContent = 'Flota como el ABS pero su prueba de llama o disolvente no coincide de forma exacta. Podría tratarse de un copolímero modificado.';
      } else {
        detectedName.textContent = 'Sin Coincidencia Clara';
        detectedName.style.color = '#ef4444';
        detectedDesc.textContent = 'La combinación de respuestas no coincide exactamente con ningún filamento estándar. Podría ser un filamento compuesto especial.';
      }
    }
  }

  btnReset.addEventListener('click', () => {
    selections = { flex: null, float: null, burn: null, solvent: null };
    wizardButtons.forEach(b => b.classList.remove('selected'));
    
    // Ocultar pasos 2, 3 y 4
    for (let i = 2; i <= 4; i++) {
      if (questions[i]) {
        questions[i].style.display = 'none';
      }
    }

    updateWizardFlowAndDiagnostics(1, null);
  });
}

/**
 * 5. CALCULADORA DE FLUJO VOLUMÉTRICO (MVS)
 */
function initMvsCalculator() {
  const materialSelect = document.getElementById('mvs-material');
  const widthInput = document.getElementById('mvs-width');
  const heightInput = document.getElementById('mvs-height');
  const speedInput = document.getElementById('mvs-speed');
  const output = document.getElementById('mvs-output');
  const gaugeFill = document.getElementById('mvs-gauge-fill');
  const statusText = document.getElementById('mvs-status-text');
  const gaugeLabel = document.getElementById('mvs-gauge-label');

  if (!widthInput || !heightInput || !speedInput || !output || !gaugeFill || !statusText) return;

  function calculateMvs() {
    const w = parseFloat(widthInput.value) || 0;
    const h = parseFloat(heightInput.value) || 0;
    const s = parseFloat(speedInput.value) || 0;
    const isTpu = materialSelect ? materialSelect.value === 'tpu' : false;

    // Límite MVS según material
    const maxLimit = isTpu ? 4.0 : 12.0;

    // Fórmula: MVS = Ancho * Altura * Velocidad
    const mvs = w * h * s;

    // Actualizar valor con textContent seguro
    output.textContent = `${mvs.toFixed(2)} mm³/s`;

    if (gaugeLabel) {
      gaugeLabel.textContent = isTpu 
        ? `Estado vs Extrusor Sprite (Límite TPU: 4.0 mm³/s)` 
        : `Estado vs Extrusor Sprite Stock (Límite: 12 mm³/s)`;
    }

    // Porcentaje relativo al límite estándar
    const percentage = Math.min((mvs / maxLimit) * 100, 100);
    gaugeFill.style.width = `${percentage}%`;

    // Actualizar estados visuales y textos
    gaugeFill.className = 'mvs-gauge-fill'; // reset clase
    
    if (isTpu) {
      if (mvs <= 3.0) {
        statusText.textContent = 'Rango Seguro para TPU. Evita sobrecargar el extrusor directo.';
        statusText.style.color = 'var(--text-muted)';
      } else if (mvs <= 4.0) {
        statusText.textContent = 'Rango de Transición para TPU. Atención a posibles atascos o enredos de filamento.';
        statusText.style.color = '#f59e0b'; // Amarillo
      } else {
        gaugeFill.classList.add('warning');
        statusText.textContent = '🚨 ¡Exceso de Límite para TPU! El filamento flexible se doblará en los engranajes. Reduce velocidad o altura de capa.';
        statusText.style.color = '#ef4444'; // Rojo
      }
    } else {
      if (mvs <= 9.0) {
        statusText.textContent = 'Rango Seguro. El extrusor Sprite estándar trabajará holgadamente.';
        statusText.style.color = 'var(--text-muted)';
      } else if (mvs <= 12.0) {
        statusText.textContent = 'Rango de Transición. Cerca del límite del extrusor stock. Asegura 245°C+ para ABS.';
        statusText.style.color = '#f59e0b'; // Amarillo
      } else {
        gaugeFill.classList.add('warning');
        statusText.textContent = '🚨 ¡Exceso de Límite! Requiere boquilla CHT (+flujo) o mayor temperatura para evitar clack-clack.';
        statusText.style.color = '#ef4444'; // Rojo
      }
    }
  }

  // Escuchar cambios
  const inputs = [widthInput, heightInput, speedInput];
  if (materialSelect) inputs.push(materialSelect);
  inputs.forEach(input => {
    input.addEventListener('input', calculateMvs);
    input.addEventListener('change', calculateMvs);
  });

  // Ejecución inicial
  calculateMvs();
}

/**
 * 6. BUSCADOR INTERACTIVO Y AMIGABLE
 * Busca palabras clave en un índice y redirige a la sección con destello visual.
 */
function initSearch() {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  if (!searchInput || !searchResults) return;

  // Base de datos de conceptos indexados para búsqueda
  const docsIndex = [
    {
      title: "Límites Físicos de Garganta (PTFE) y Boquilla",
      category: "Hardware",
      keywords: ["ptfe", "teflon", "temperatura", "boquilla", "260", "270", "atasco", "gases", "bimetal", "bi-metal"],
      sectionId: "dashboard",
      snippet: "La impresora stock soporta hasta 260°C de forma prolongada y 270°C dañará el teflón."
    },
    {
      title: "Límite de la Cama Caliente",
      category: "Hardware",
      keywords: ["cama", "caliente", "temperatura", "100", "firmware", "electronica"],
      sectionId: "dashboard",
      snippet: "El firmware limita la cama a 100°C para proteger la fuente y componentes."
    },
    {
      title: "Precalentamiento Inteligente (Preheat)",
      category: "Temperatura",
      keywords: ["preheat", "precalentar", "oozing", "goteo", "temperatura", "boquilla", "cama", "pla", "abs", "petg", "tpu"],
      sectionId: "dashboard",
      snippet: "Valores para evitar el goteo (oozing) del filamento en la cama calentando la boquilla a 140°C."
    },
    {
      title: "Flujo de Trabajo Continuo",
      category: "Operacion",
      keywords: ["continuo", "impresiones", "tiempo", "enfriamiento", "flexionar", "pei", "alcohol"],
      sectionId: "dashboard",
      snippet: "Método para encadenar impresiones sin enfriar la máquina a 0°C."
    },
    {
      title: "Protocolo de Fin de Filamento (Pausa por Sensor)",
      category: "Operacion",
      keywords: ["fin", "sensor", "pausa", "corte", "purgar", "recargar", "angulo", "cama", "Sprite"],
      sectionId: "dashboard",
      snippet: "Cómo cambiar de bobina a mitad de impresión sin arruinar la pieza."
    },
    {
      title: "Nivelación de Cama Paso a Paso",
      category: "Calibracion",
      keywords: ["cama", "nivelar", "nivelacion", "cr-touch", "z-offset", "papel", "auto-leveling"],
      sectionId: "cama",
      snippet: "Flujo: Nivelación manual con papel, auto-leveling con CR-Touch y ajuste fino del Z-Offset."
    },
    {
      title: "Activación de Nivelación en OrcaSlicer (M420 S1)",
      category: "G-Code",
      keywords: ["m420", "s1", "gcode", "g-code", "orcaslicer", "laminador", "g28", "home"],
      sectionId: "cama",
      snippet: "Cómo forzar el uso de la malla de nivelación después de hacer Home (G28) usando M420 S1."
    },
    {
      title: "Asistente de Ajuste de Tuercas de Cama",
      category: "Calibracion",
      keywords: ["tuercas", "tornillos", "giro", "cama", "sentido horario", "contrarreloj", "papel", "suelto", "apretado"],
      sectionId: "cama",
      snippet: "Calculadora interactiva que indica hacia dónde girar las perillas físicas de la cama."
    },
    {
      title: "Prefiles Térmicos y ABS Seguro",
      category: "Temperatura",
      keywords: ["abs", "boquilla", "cama", "ventilador", "capa", "delaminacion", "temperatura"],
      sectionId: "temperaturas",
      snippet: "Parámetros seguros para ABS en Ender 3 S1 Plus de stock: 245°C boquilla, 95°C cama y 0-10% ventilador."
    },
    {
      title: "Misterio de la Torre de Temperatura PLA",
      category: "Temperatura",
      keywords: ["torre", "temperatura", "pla", "230", "calidad", "subextrusion", "termistor", "descalibrado"],
      sectionId: "temperaturas",
      snippet: "Por qué tu torre de temperatura puede dar mejores resultados a 230°C."
    },
    {
      title: "Identificador de Filamentos Misteriosos",
      category: "Materiales",
      keywords: ["identificar", "filamento", "descarte", "quemado", "flotacion", "flexion", "acetona", "agua", "sal"],
      sectionId: "filamento",
      snippet: "Asistente paso a paso para descubrir si tu bobina sin etiqueta es PLA, PETG, ABS, TPU o Nylon."
    },
    {
      title: "Diagnóstico de Error de Hilos Sueltos y Rulos",
      category: "Materiales",
      keywords: ["hilos", "rulos", "enredo", "espagueti", "temperatura", "primera capa", "diametro"],
      sectionId: "filamento",
      snippet: "Diagnóstico detallado si al extruir el plástico sale enrollado y no se adhiere."
    },
    {
      title: "Plan de Acción contra el Hilado (Stringing)",
      category: "Problemas",
      keywords: ["hilos", "stringing", "hilado", "retraccion", "velocidad", "travel", "zhop", "z-hop", "peinado"],
      sectionId: "calidad",
      snippet: "Ajustes óptimos de retracción (0.8-1.2mm) y recorrido para extrusor Sprite directo."
    },
    {
      title: "Humedad del Filamento y Entorno (La Paz, Bolivia)",
      category: "Problemas",
      keywords: ["humedad", "secado", "clima", "seco", "bolivia", "burbujas", "chasquidos"],
      sectionId: "calidad",
      snippet: "Impacto del clima seco de La Paz en el almacenamiento y cómo secar filamentos con humedad de origen."
    },
    {
      title: "Ajustes Mecánicos y Tensión del Extrusor",
      category: "Hardware",
      keywords: ["tension", "extrusor", "engranajes", "patina", "boquilla", "laton", "desgaste"],
      sectionId: "calidad",
      snippet: "Verificación de la tensión lateral del Sprite y del desgaste físico de la boquilla."
    },
    {
      title: "Calculadora de Flujo Volumétrico (MVS)",
      category: "Optimizacion",
      keywords: ["flujo", "mvs", "volumetrico", "velocidad", "ancho", "capa", "calculo", "tpu"],
      sectionId: "optimizacion",
      snippet: "Calcula los mm³/s de extrusión reales exigidos por tu perfil en OrcaSlicer."
    },
    {
      title: "Límite MVS de TPU Flexible",
      category: "TPU",
      keywords: ["tpu", "flexible", "mvs", "limite", "engranajes", "atasco", "enredo", "velocidad"],
      sectionId: "optimizacion",
      snippet: "El TPU requiere un límite de flujo inferior (3.5 - 5.0 mm³/s) para evitar atascos en el extrusor."
    },
    {
      title: "Optimización de Tiempos y Aceleración",
      category: "Velocidad",
      keywords: ["tiempo", "ahorro", "velocidad", "aceleracion", "mvs", "corexy", "klipper"],
      sectionId: "optimizacion",
      snippet: "Optimizar MVS y aceleración ahorra entre 40% y 70% de tiempo en impresiones."
    },
    {
      title: "Filosofía de Calibración: ¿Calibrar o Imprimir?",
      category: "Optimizacion",
      keywords: ["filosofia", "calibrar", "imprimir", "reactiva", "preventiva", "good enough", "decision"],
      sectionId: "optimizacion",
      snippet: "Calibración reactiva frente a preventiva. Regla del Suficientemente Bueno."
    },
    {
      title: "Orientación de las Piezas (Echadas vs Paradas)",
      category: "Laminacion",
      keywords: ["orientacion", "plana", "vertical", "resistencia", "estabilidad", "capas", "soporte", "lay on face"],
      sectionId: "laminacion",
      snippet: "Reglas para colocar tus modelos en la cama a fin de optimizar fuerza y soportes."
    },
    {
      title: "Soportes en Piezas Huecas y Bloqueadores",
      category: "Laminacion",
      keywords: ["soportes", "huecas", "only on build plate", "support blocker", "bloqueador", "pintura", "voladizos"],
      sectionId: "laminacion",
      snippet: "Cómo evitar que los soportes automáticos rellenen huecos funcionales usando bloqueadores y pintura."
    },
    {
      title: "Dimensiones, Escala e Impresión en Lote",
      category: "Laminacion",
      keywords: ["escala", "dimensiones", "medidas", "mm", "cm", "lote", "multiplicar", "arrange", "organizar"],
      sectionId: "laminacion",
      snippet: "Conversión de milímetros a centímetros, escala y distribución automatizada de múltiples piezas."
    }
  ];

  function performSearch(query) {
    // Limpiar resultados previos usando replaceChildren (seguro XSS)
    searchResults.replaceChildren();

    if (!query) {
      searchResults.classList.remove('active');
      return;
    }

    const cleanQuery = query.toLowerCase().trim();
    const matches = docsIndex.filter(doc => {
      return doc.title.toLowerCase().includes(cleanQuery) ||
             doc.snippet.toLowerCase().includes(cleanQuery) ||
             doc.keywords.some(kw => kw.includes(cleanQuery));
    });

    if (matches.length === 0) {
      const noResult = document.createElement('div');
      noResult.className = 'search-result-item';
      noResult.style.color = 'var(--text-muted)';
      noResult.style.fontSize = '12px';
      noResult.textContent = 'No se encontraron resultados.';
      searchResults.appendChild(noResult);
      searchResults.classList.add('active');
      return;
    }

    matches.slice(0, 5).forEach(match => {
      const item = document.createElement('div');
      item.className = 'search-result-item';
      
      const titleWrapper = document.createElement('div');
      titleWrapper.className = 'search-result-title';
      
      const titleSpan = document.createElement('span');
      titleSpan.textContent = match.title;
      
      const categorySpan = document.createElement('span');
      categorySpan.className = 'search-result-category';
      categorySpan.textContent = match.category;
      
      titleWrapper.appendChild(titleSpan);
      titleWrapper.appendChild(categorySpan);

      const snippetDiv = document.createElement('div');
      snippetDiv.className = 'search-result-snippet';
      snippetDiv.textContent = match.snippet;

      item.appendChild(titleWrapper);
      item.appendChild(snippetDiv);

      // Evento al hacer click en el resultado
      item.addEventListener('click', () => {
        // Ocultar resultados y limpiar input
        searchResults.classList.remove('active');
        searchInput.value = '';

        // Cambiar sección vía hash (SPA Router)
        window.location.hash = match.sectionId;

        // Breve retraso para esperar que la sección cargue en pantalla y aplicar el destello
        setTimeout(() => {
          const targetSection = document.getElementById(match.sectionId);
          if (targetSection) {
            // Desplazar la sección a la vista
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // Destello visual (flash) en las tarjetas de la sección
            const cards = targetSection.querySelectorAll('.card');
            cards.forEach(card => {
              card.classList.add('flash-highlight');
              setTimeout(() => {
                card.classList.remove('flash-highlight');
              }, 1500);
            });
          }
        }, 200);
      });

      searchResults.appendChild(item);
    });

    searchResults.classList.add('active');
  }

  // Event listener para el teclado
  searchInput.addEventListener('input', (e) => {
    performSearch(e.target.value);
  });

  // Ocultar dropdown al hacer click fuera del buscador
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      searchResults.classList.remove('active');
    }
  });

  // Prevenir que se oculte al hacer click dentro del input
  searchInput.addEventListener('click', () => {
    if (searchInput.value) {
      searchResults.classList.add('active');
    }
  });
}
