document.addEventListener('DOMContentLoaded', () => {
  initMobileSidebar();
  initRouter();
  initCopyGCode();
  initBedScrewsAssistant();
  initFilamentWizard();
  initMvsCalculator();
  initSearch();
});

/**
 * 0. MENÚ MÓVIL (DRAWER)
 */
function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const openBtn = document.getElementById('btn-open-sidebar');
  const closeBtn = document.getElementById('btn-close-sidebar');

  if (!sidebar || !backdrop) return;

  function openSidebar() {
    sidebar.classList.add('open');
    backdrop.classList.add('active');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('active');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  if (openBtn) openBtn.addEventListener('click', openSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
      closeSidebar();
    }
  });

  window.closeMobileSidebar = closeSidebar;
}

/**
 * 1. SPA ROUTER
 */
function initRouter() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.section-panel');
  const headerTitle = document.getElementById('current-section-title');
  const mainEl = document.querySelector('main');

  function navigateTo(targetId) {
    const activeItem = document.querySelector(`.nav-item[data-target="${targetId}"]`);
    const activeSection = document.getElementById(targetId);

    if (!activeItem || !activeSection) return;

    navItems.forEach(item => {
      item.classList.remove('active');
      item.removeAttribute('aria-current');
    });
    sections.forEach(sec => sec.classList.remove('active'));

    activeItem.classList.add('active');
    activeItem.setAttribute('aria-current', 'page');
    activeSection.classList.add('active');

    if (headerTitle) {
      headerTitle.textContent = activeItem.textContent.trim();
    }

    if (mainEl) {
      mainEl.scrollTop = 0;
    }

    if (typeof window.closeMobileSidebar === 'function') {
      window.closeMobileSidebar();
    }
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = item.getAttribute('data-target');
      if (window.location.hash !== `#${targetId}`) {
        window.location.hash = targetId;
      } else {
        navigateTo(targetId);
      }
    });
  });

  function handleHash() {
    const hash = window.location.hash.substring(1);
    navigateTo(hash || 'dashboard');
  }

  window.addEventListener('hashchange', handleHash);
  handleHash();
}

/**
 * 2. COPIADOR DE G-CODE
 */
function initCopyGCode() {
  const btn = document.getElementById('btn-copy-gcode');
  const codeBlock = document.getElementById('gcode-block');

  if (!btn || !codeBlock) return;

  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(codeBlock.textContent).then(() => {
      const originalText = btn.textContent;
      btn.textContent = 'Copiado';
      btn.classList.add('btn-accent');

      setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove('btn-accent');
      }, 1800);
    }).catch(err => {
      console.error('Error al copiar al portapapeles:', err);
    });
  });
}

/**
 * 3. ASISTENTE DE AJUSTE DE TUERCAS DE CAMA
 */
function initBedScrewsAssistant() {
  const selectCorner = document.getElementById('bed-corner-select');
  const btnLoose = document.getElementById('btn-paper-loose');
  const btnTight = document.getElementById('btn-paper-tight');
  const instructionBox = document.getElementById('bed-instruction');
  const bedPlate = document.getElementById('bed-plate-visual');
  const screwButtons = document.querySelectorAll('.bed-screw');

  if (!selectCorner || !btnLoose || !btnTight || !instructionBox) return;

  let activeCorner = 'tl';
  let lastPaperState = null;

  const cornerNames = {
    tl: 'Superior Izquierda (SI)',
    tr: 'Superior Derecha (SD)',
    bl: 'Inferior Izquierda (II)',
    br: 'Inferior Derecha (ID)'
  };

  function updateActiveScrew() {
    screwButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.corner === activeCorner);
    });
    selectCorner.value = activeCorner;
  }

  function renderInstruction() {
    if (bedPlate) bedPlate.classList.remove('clockwise', 'counter');
    instructionBox.classList.remove('clockwise', 'counter');
    btnLoose.classList.toggle('active', lastPaperState === 'loose');
    btnTight.classList.toggle('active', lastPaperState === 'tight');

    if (!lastPaperState) {
      instructionBox.textContent = `Esquina ${cornerNames[activeCorner]} seleccionada. Indica cómo pasa el papel bajo la boquilla.`;
      return;
    }

    if (lastPaperState === 'loose') {
      instructionBox.textContent = `Esquina ${cornerNames[activeCorner]}: gira la perilla en SENTIDO HORARIO (Clockwise) para SUBIR la cama y acercarla a la boquilla.`;
      instructionBox.classList.add('clockwise');
      if (bedPlate) bedPlate.classList.add('clockwise');
    } else {
      instructionBox.textContent = `Esquina ${cornerNames[activeCorner]}: gira la perilla en SENTIDO ANTIHORARIO (Counterclockwise) para BAJAR la cama y alejarla de la boquilla.`;
      instructionBox.classList.add('counter');
      if (bedPlate) bedPlate.classList.add('counter');
    }
  }

  selectCorner.addEventListener('change', (e) => {
    activeCorner = e.target.value;
    updateActiveScrew();
    renderInstruction();
  });

  screwButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCorner = btn.dataset.corner;
      updateActiveScrew();
      renderInstruction();
    });
  });

  btnLoose.addEventListener('click', () => {
    lastPaperState = 'loose';
    renderInstruction();
  });

  btnTight.addEventListener('click', () => {
    lastPaperState = 'tight';
    renderInstruction();
  });

  updateActiveScrew();
}

/**
 * 4. ASISTENTE DE IDENTIFICACIÓN DE FILAMENTOS
 */
function initFilamentWizard() {
  const detectedName = document.getElementById('wizard-detected-name');
  const detectedDesc = document.getElementById('wizard-detected-desc');
  const detectedTemps = document.getElementById('wizard-detected-temps');
  const progressTag = document.getElementById('wizard-progress');
  const btnReset = document.getElementById('btn-reset-wizard');

  if (!detectedName || !detectedDesc || !btnReset) return;

  let selections = {
    flex: null,
    float: null,
    burn: null,
    solvent: null
  };

  const questions = {
    2: document.querySelector('.wizard-question[data-step="2"]'),
    3: document.querySelector('.wizard-question[data-step="3"]'),
    4: document.querySelector('.wizard-question[data-step="4"]')
  };

  const materials = [
    {
      name: 'PLA',
      properties: { flex: 'pla-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 200 - 220 °C | Cama: 55 - 60 °C',
      desc: 'Filamento rígido estándar. Se rompe con un clic limpio al doblarse, se hunde en agua salada y arde con olor dulce a palomitas.'
    },
    {
      name: 'TPU',
      properties: { flex: 'tpu-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 215 - 230 °C | Cama: 50 - 60 °C | MVS <= 4.0 mm³/s',
      desc: 'Filamento elástico de consistencia gomosa. Totalmente flexible, se hunde en agua salada y no reacciona con acetona.'
    },
    {
      name: 'PETG',
      properties: { flex: 'petg-abs-flex', float: 'sink', burn: 'heavy-sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 230 - 245 °C | Cama: 75 - 80 °C',
      desc: 'Filamento brillante y resistente. Blanquea al doblar sin romperse, se hunde en agua salada, funde lento formando hilos largos y resiste la acetona.'
    },
    {
      name: 'ABS',
      properties: { flex: 'petg-abs-flex', float: 'float', burn: 'chemical-soot', solvent: 'dissolve' },
      temps: 'Boquilla: 245 °C (stock) | Cama: 95 °C | Ventilador: 0 - 10%',
      desc: 'Filamento ligero y mate. Blanquea al doblar, flota en agua salada saturada, produce humo negro con olor químico fuerte y se disuelve en acetona.'
    },
    {
      name: 'Nylon (PA)',
      properties: { flex: 'petg-abs-flex', float: 'sink', burn: 'hair-wax', solvent: 'no-reaction' },
      temps: 'Boquilla: 250 - 265 °C (requiere All-Metal) | Cama: 80 - 90 °C',
      desc: 'Filamento muy tenaz. Blanquea al doblar, se hunde en agua salada, arde con olor a pelo quemado y gotea como cera.'
    }
  ];

  const keyMap = { 1: 'flex', 2: 'float', 3: 'burn', 4: 'solvent' };
  const wizardButtons = document.querySelectorAll('.wizard-btn');

  function clearSubsequentSteps(currentStep) {
    for (let i = currentStep + 1; i <= 4; i++) {
      selections[keyMap[i]] = null;
      if (questions[i]) {
        questions[i].querySelectorAll('.wizard-btn').forEach(b => b.classList.remove('selected'));
        questions[i].style.display = 'none';
      }
    }
  }

  function updateWizard() {
    let visibleStep = 1;

    if (selections.flex === 'pla-flex' || selections.flex === 'tpu-flex') {
      questions[2].style.display = 'none';
      questions[3].style.display = 'none';
      questions[4].style.display = 'none';
    } else if (selections.flex === 'petg-abs-flex') {
      questions[2].style.display = 'block';
      visibleStep = 2;

      if (selections.float !== null) {
        questions[3].style.display = 'block';
        visibleStep = 3;

        if (selections.burn !== null && selections.float === 'float' && selections.burn === 'chemical-soot') {
          questions[4].style.display = 'block';
          visibleStep = 4;
        } else {
          questions[4].style.display = 'none';
        }
      }
    }

    if (progressTag) {
      progressTag.textContent = `Paso ${visibleStep} de 4`;
    }

    const candidates = materials.filter(mat => {
      for (const [key, val] of Object.entries(selections)) {
        if (val !== null && mat.properties[key] !== val) return false;
      }
      return true;
    });

    const activeFilters = Object.values(selections).filter(v => v !== null).length;

    if (activeFilters === 0) {
      detectedName.textContent = 'Pendiente de selección';
      detectedName.style.color = 'var(--text-muted)';
      detectedDesc.textContent = 'Selecciona el resultado de la prueba de flexión para comenzar el descarte.';
      if (detectedTemps) detectedTemps.textContent = '';
      return;
    }

    if (candidates.length === 1) {
      detectedName.textContent = candidates[0].name;
      detectedName.style.color = 'var(--accent)';
      detectedDesc.textContent = candidates[0].desc;
      if (detectedTemps) detectedTemps.textContent = candidates[0].temps;
      if (progressTag) progressTag.textContent = 'Identificado';
    } else if (candidates.length > 1) {
      detectedName.textContent = `Posibles: ${candidates.map(c => c.name).join(', ')}`;
      detectedName.style.color = 'var(--accent)';
      detectedDesc.textContent = `Quedan ${candidates.length} materiales compatibles. Realiza la siguiente prueba desbloqueada para confirmar.`;
      if (detectedTemps) detectedTemps.textContent = '';
    } else if (selections.flex === 'petg-abs-flex' && selections.float === 'float' && selections.burn !== null) {
      detectedName.textContent = 'ABS (Modificado / Copolímero)';
      detectedName.style.color = 'var(--warning)';
      detectedDesc.textContent = 'Flota como el ABS, pero su prueba de llama o disolvente no coincide exactamente. Podría tratarse de un copolímero modificado.';
      if (detectedTemps) detectedTemps.textContent = '';
    } else {
      detectedName.textContent = 'Sin coincidencia estándar';
      detectedName.style.color = 'var(--danger)';
      detectedDesc.textContent = 'La combinación de respuestas no coincide con un filamento estándar; podría ser un compuesto especial.';
      if (detectedTemps) detectedTemps.textContent = '';
    }
  }

  wizardButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const parentQuestion = btn.closest('.wizard-question');
      const step = parseInt(parentQuestion.getAttribute('data-step'), 10);
      const value = btn.getAttribute('data-value');
      const key = keyMap[step];

      if (btn.classList.contains('selected')) {
        btn.classList.remove('selected');
        selections[key] = null;
        clearSubsequentSteps(step);
      } else {
        parentQuestion.querySelectorAll('.wizard-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selections[key] = value;
        clearSubsequentSteps(step);
      }

      updateWizard();
    });
  });

  btnReset.addEventListener('click', () => {
    selections = { flex: null, float: null, burn: null, solvent: null };
    wizardButtons.forEach(b => b.classList.remove('selected'));
    for (let i = 2; i <= 4; i++) {
      if (questions[i]) questions[i].style.display = 'none';
    }
    updateWizard();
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
  const maxSpeedEl = document.getElementById('mvs-max-speed');
  const presetBtns = document.querySelectorAll('.mvs-preset');

  if (!widthInput || !heightInput || !speedInput || !output || !gaugeFill || !statusText) return;

  function calculateMvs() {
    const w = Math.max(0, parseFloat(widthInput.value) || 0);
    const h = Math.max(0, parseFloat(heightInput.value) || 0);
    const s = Math.max(0, parseFloat(speedInput.value) || 0);
    const isTpu = materialSelect ? materialSelect.value === 'tpu' : false;

    const maxLimit = isTpu ? 4.0 : 12.0;
    const warnThreshold = isTpu ? 3.0 : 9.0;
    const mvs = w * h * s;

    output.textContent = `${mvs.toFixed(2)} mm³/s`;
    output.className = 'mvs-value';
    gaugeFill.className = 'mvs-gauge-fill';

    if (gaugeLabel) {
      gaugeLabel.textContent = isTpu
        ? 'Extrusor Sprite (Límite TPU: 4.0 mm³/s)'
        : 'Extrusor Sprite Stock (Límite: 12.0 mm³/s)';
    }

    const percentage = Math.min((mvs / maxLimit) * 100, 100);
    gaugeFill.style.width = `${percentage}%`;

    if (maxSpeedEl) {
      const area = w * h;
      const safeMaxSpeed = area > 0 ? Math.floor(maxLimit / area) : 0;
      maxSpeedEl.textContent = '';
      maxSpeedEl.append(
        document.createTextNode('Velocidad máxima segura para este ancho y capa: '),
        Object.assign(document.createElement('strong'), { textContent: `${safeMaxSpeed} mm/s` })
      );
    }

    if (mvs <= warnThreshold) {
      statusText.textContent = isTpu
        ? 'Rango seguro para TPU. Evita sobrecargar los engranajes del extrusor directo.'
        : 'Rango seguro. El extrusor Sprite estándar trabajará holgadamente.';
      statusText.style.color = 'var(--text-secondary)';
    } else if (mvs <= maxLimit) {
      output.classList.add('warning');
      gaugeFill.classList.add('caution');
      statusText.textContent = isTpu
        ? 'Rango límite para TPU. Vigila posibles atascos o enredos en los engranajes.'
        : 'Rango de transición. Cerca del límite del extrusor stock; asegura buena temperatura.';
      statusText.style.color = 'var(--warning)';
    } else {
      output.classList.add('danger');
      gaugeFill.classList.add('warning');
      statusText.textContent = isTpu
        ? 'Exceso de límite para TPU. El filamento flexible puede doblarse en el extrusor; reduce velocidad o altura de capa.'
        : 'Exceso de límite. Requiere boquilla CHT de alto flujo o reducir velocidad para evitar saltos del extrusor.';
      statusText.style.color = 'var(--danger)';
    }
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (materialSelect) materialSelect.value = btn.dataset.material;
      widthInput.value = btn.dataset.width;
      heightInput.value = btn.dataset.height;
      speedInput.value = btn.dataset.speed;
      calculateMvs();
    });
  });

  [widthInput, heightInput, speedInput, materialSelect].filter(Boolean).forEach(el => {
    el.addEventListener('input', calculateMvs);
    el.addEventListener('change', calculateMvs);
  });

  calculateMvs();
}

/**
 * 6. BUSCADOR INTERACTIVO (con atajo "/")
 */
function initSearch() {
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');

  if (!searchInput || !searchResults) return;

  const docsIndex = [
    {
      title: 'Precalentamiento Inteligente (Preheat)',
      category: 'Operación',
      keywords: ['preheat', 'precalentar', 'oozing', 'goteo', 'temperatura', 'boquilla', 'cama', 'pla', 'abs', 'petg', 'tpu'],
      sectionId: 'dashboard',
      snippet: 'Valores para evitar goteo calentando la boquilla a 140 - 150 °C antes de imprimir.'
    },
    {
      title: 'Flujo de Trabajo Continuo',
      category: 'Operación',
      keywords: ['continuo', 'impresiones', 'tiempo', 'enfriamiento', 'pei', 'alcohol'],
      sectionId: 'dashboard',
      snippet: 'Cómo encadenar impresiones sin dejar enfriar la cama a 0 °C.'
    },
    {
      title: 'Protocolo de Fin de Filamento',
      category: 'Operación',
      keywords: ['fin', 'sensor', 'pausa', 'corte', 'purgar', 'recargar', 'angulo', 'resume'],
      sectionId: 'dashboard',
      snippet: 'Pasos para cambiar de bobina en pausa sin arruinar la pieza.'
    },
    {
      title: 'Nivelación de Cama Paso a Paso',
      category: 'Calibración',
      keywords: ['cama', 'nivelar', 'nivelacion', 'cr-touch', 'z-offset', 'papel', 'auto-leveling'],
      sectionId: 'cama',
      snippet: 'Orden: calibración manual con papel, auto-leveling CR-Touch y Z-Offset.'
    },
    {
      title: 'Activación de Malla en OrcaSlicer (M420 S1)',
      category: 'G-Code',
      keywords: ['m420', 's1', 'gcode', 'g-code', 'orcaslicer', 'g28', 'home'],
      sectionId: 'cama',
      snippet: 'Añadir M420 S1 después de G28 para cargar la malla de nivelación.'
    },
    {
      title: 'Asistente de Ajuste de Tuercas',
      category: 'Calibración',
      keywords: ['tuercas', 'tornillos', 'giro', 'sentido horario', 'antihorario', 'papel', 'suelto', 'apretado'],
      sectionId: 'cama',
      snippet: 'Diagrama interactivo para saber hacia dónde girar cada esquina.'
    },
    {
      title: 'Límites Físicos de Garganta (PTFE) y Cama',
      category: 'Hardware',
      keywords: ['ptfe', 'teflon', 'temperatura', 'boquilla', '250', '260', '100', 'bimetal', 'all-metal'],
      sectionId: 'temperaturas',
      snippet: 'PTFE stock máximo recomendado 250 °C; cama caliente limitada a 100 °C.'
    },
    {
      title: 'Perfil Seguro para ABS (Stock)',
      category: 'Térmico',
      keywords: ['abs', 'boquilla', 'cama', 'ventilador', 'capa', 'delaminacion', '245', '95'],
      sectionId: 'temperaturas',
      snippet: '245 °C boquilla, 95 °C cama y 0 - 10% ventilador para proteger el PTFE.'
    },
    {
      title: 'Torre de Temperatura PLA (230 °C)',
      category: 'Térmico',
      keywords: ['torre', 'temperatura', 'pla', '230', 'subextrusion', 'termistor'],
      sectionId: 'temperaturas',
      snippet: 'Por qué una torre de temperatura puede verse mejor a 230 °C.'
    },
    {
      title: 'Identificador de Filamentos sin Etiqueta',
      category: 'Materiales',
      keywords: ['identificar', 'filamento', 'descarte', 'quemado', 'flotacion', 'flexion', 'acetona', 'sal'],
      sectionId: 'filamento',
      snippet: 'Asistente de descarte para distinguir PLA, PETG, ABS, TPU y Nylon.'
    },
    {
      title: 'Error de Hilos Sueltos y Rulos',
      category: 'Materiales',
      keywords: ['hilos', 'rulos', 'enredo', 'espagueti', 'primera capa', 'diametro', '1.75'],
      sectionId: 'filamento',
      snippet: 'Causas cuando el plástico sale enrollado y no se adhiere a la cama.'
    },
    {
      title: 'Plan de Acción contra el Stringing',
      category: 'Calidad',
      keywords: ['hilos', 'stringing', 'hilado', 'retraccion', 'travel', 'zhop', 'z-hop', 'combing'],
      sectionId: 'calidad',
      snippet: 'Retracción 0.8 - 1.2 mm, 35 - 45 mm/s, travel 150 - 200 mm/s y Z-Hop desactivado.'
    },
    {
      title: 'Humedad del Filamento (La Paz, Bolivia)',
      category: 'Calidad',
      keywords: ['humedad', 'secado', 'clima', 'bolivia', 'burbujas', 'chasquidos'],
      sectionId: 'calidad',
      snippet: 'Clima seco local frente a humedad de fábrica y parámetros de secado.'
    },
    {
      title: 'Calculadora de Flujo Volumétrico (MVS)',
      category: 'MVS',
      keywords: ['flujo', 'mvs', 'volumetrico', 'velocidad', 'ancho', 'capa', 'calculo', 'tpu', 'cht'],
      sectionId: 'optimizacion',
      snippet: 'Calcula los mm³/s reales frente al límite de 12 mm³/s (o 4 mm³/s en TPU).'
    },
    {
      title: 'Filosofía de Calibración Reactiva',
      category: 'MVS',
      keywords: ['filosofia', 'calibrar', 'imprimir', 'reactiva', 'pressure advance'],
      sectionId: 'optimizacion',
      snippet: 'Cuándo calibrar estética, precisión o Pressure Advance sin desperdiciar material.'
    },
    {
      title: 'Orientación de Piezas y Lay on Face',
      category: 'Laminación',
      keywords: ['orientacion', 'horizontal', 'vertical', 'resistencia', 'lay on face', 'tecla f'],
      sectionId: 'laminacion',
      snippet: 'Ventajas de imprimir echado y uso de la tecla F en OrcaSlicer.'
    },
    {
      title: 'Soportes en Piezas Huecas y Bloqueadores',
      category: 'Laminación',
      keywords: ['soportes', 'huecas', 'only on build plate', 'support blocker', 'bloqueador', 'voladizos'],
      sectionId: 'laminacion',
      snippet: 'Evitar soportes internos en huecos funcionales con bloqueadores.'
    },
    {
      title: 'Dimensiones, Escala e Impresión en Lote',
      category: 'Laminación',
      keywords: ['escala', 'dimensiones', 'medidas', 'mm', 'cm', 'lote', 'arrange', 'organizar'],
      sectionId: 'laminacion',
      snippet: 'Conversión mm a cm y organización de varias piezas en la cama.'
    }
  ];

  function performSearch(query) {
    searchResults.replaceChildren();

    const cleanQuery = query.toLowerCase().trim();
    if (!cleanQuery) {
      searchResults.classList.remove('active');
      return;
    }

    const matches = docsIndex.filter(doc =>
      doc.title.toLowerCase().includes(cleanQuery) ||
      doc.snippet.toLowerCase().includes(cleanQuery) ||
      doc.keywords.some(kw => kw.includes(cleanQuery))
    );

    if (matches.length === 0) {
      const noResult = document.createElement('div');
      noResult.className = 'search-empty';
      noResult.textContent = 'No se encontraron resultados.';
      searchResults.appendChild(noResult);
      searchResults.classList.add('active');
      return;
    }

    matches.slice(0, 6).forEach(match => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'search-result-item';
      item.setAttribute('role', 'option');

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

      item.addEventListener('click', () => {
        searchResults.classList.remove('active');
        searchInput.value = '';
        window.location.hash = match.sectionId;

        setTimeout(() => {
          const targetSection = document.getElementById(match.sectionId);
          if (!targetSection) return;
          const panels = targetSection.querySelectorAll('.panel, .workbench');
          panels.forEach(panel => {
            panel.classList.add('flash-highlight');
            setTimeout(() => panel.classList.remove('flash-highlight'), 1400);
          });
        }, 120);
      });

      searchResults.appendChild(item);
    });

    searchResults.classList.add('active');
  }

  searchInput.addEventListener('input', (e) => performSearch(e.target.value));

  searchInput.addEventListener('click', () => {
    if (searchInput.value.trim()) {
      searchResults.classList.add('active');
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      searchResults.classList.remove('active');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA' && document.activeElement.tagName !== 'SELECT') {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape' && searchResults.classList.contains('active')) {
      searchResults.classList.remove('active');
      searchInput.blur();
    }
  });
}
