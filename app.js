document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  initChecklists();
  initLevelingWizard();
  initCopyGCode();
  initMvsCalculator();
  initFilamentWizard();
  initSearch();
});

const SECTION_TITLES = {
  hoy: 'Imprimir hoy',
  nivelar: 'Nivelar cama',
  fallos: 'Fallos y 1ra capa',
  perfiles: 'OrcaSlicer',
  herramientas: 'Herramientas'
};

const LEGACY_HASH_MAP = {
  dashboard: 'hoy',
  cama: 'nivelar',
  temperaturas: 'fallos',
  calidad: 'fallos',
  laminacion: 'perfiles',
  filamento: 'herramientas',
  optimizacion: 'herramientas'
};

/* =========================================================
   1. ROUTER (SIDEBAR + BOTTOM NAV)
   ========================================================= */
function initRouter() {
  const allLinks = document.querySelectorAll('.nav-link, .bnav-link');
  const sections = document.querySelectorAll('.section');
  const pageTitle = document.getElementById('page-title');
  const mainColumn = document.getElementById('main-column');

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  function resetScroll() {
    if (mainColumn) mainColumn.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function showSection(rawId) {
    const targetId = LEGACY_HASH_MAP[rawId] || (SECTION_TITLES[rawId] ? rawId : 'hoy');
    const targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    sections.forEach(sec => sec.classList.toggle('active', sec.id === targetId));

    allLinks.forEach(link => {
      const isActive = link.dataset.target === targetId;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (pageTitle) {
      pageTitle.textContent = SECTION_TITLES[targetId];
    }

    resetScroll();
    requestAnimationFrame(resetScroll);
  }

  allLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.dataset.target;
      if (window.location.hash !== `#${targetId}`) {
        window.location.hash = targetId;
      } else {
        showSection(targetId);
      }
    });
  });

  function syncFromHash() {
    const hash = window.location.hash.replace(/^#/, '');
    showSection(hash || 'hoy');
  }

  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();

  window.navigateToSection = (sectionId) => {
    if (window.location.hash !== `#${sectionId}`) {
      window.location.hash = sectionId;
    } else {
      showSection(sectionId);
    }
  };
}

/* =========================================================
   2. CHECKLISTS PERSISTENTES (LOCALSTORAGE)
   ========================================================= */
function initChecklists() {
  const storageKey = 'e3s1p_checklists_v2';
  let state = {};

  try {
    state = JSON.parse(localStorage.getItem(storageKey) || '{}') || {};
  } catch {
    state = {};
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignorar si storage está bloqueado
    }
  }

  function updateStatus(groupEl) {
    const groupName = groupEl.dataset.checklist;
    const boxes = groupEl.querySelectorAll('input[type="checkbox"]');
    const doneCount = Array.from(boxes).filter(b => b.checked).length;
    const statusEl = document.querySelector(`[data-status-for="${groupName}"]`);
    if (!statusEl) return;

    if (doneCount === boxes.length && boxes.length > 0) {
      statusEl.textContent = `Listo: ${doneCount} de ${boxes.length} pasos completados`;
      statusEl.classList.add('done');
    } else {
      statusEl.textContent = `${doneCount} de ${boxes.length} pasos completados`;
      statusEl.classList.remove('done');
    }
  }

  document.querySelectorAll('.checklist').forEach(groupEl => {
    const boxes = groupEl.querySelectorAll('input[type="checkbox"]');
    boxes.forEach(box => {
      const id = box.dataset.checkId;
      if (state[id]) box.checked = true;

      box.addEventListener('change', () => {
        state[id] = box.checked;
        saveState();
        updateStatus(groupEl);
      });
    });
    updateStatus(groupEl);
  });

  document.querySelectorAll('[data-reset-checklist]').forEach(btn => {
    btn.addEventListener('click', () => {
      const groupName = btn.dataset.resetChecklist;
      const groupEl = document.querySelector(`.checklist[data-checklist="${groupName}"]`);
      if (!groupEl) return;

      groupEl.querySelectorAll('input[type="checkbox"]').forEach(box => {
        box.checked = false;
        delete state[box.dataset.checkId];
      });
      saveState();
      updateStatus(groupEl);
    });
  });
}

/* =========================================================
   3. ASISTENTE DE NIVELACIÓN PASO A PASO (1–7)
   ========================================================= */
function initLevelingWizard() {
  const panels = document.querySelectorAll('.step-panel[data-lvl-step]');
  const pills = document.querySelectorAll('.step-pill[data-goto-step]');
  const counterEl = document.getElementById('lvl-step-counter');
  const barEl = document.getElementById('lvl-step-bar');
  const prevBtn = document.getElementById('btn-lvl-prev');
  const nextBtn = document.getElementById('btn-lvl-next');
  const restartBtn = document.getElementById('btn-lvl-restart');
  const absShortcut = document.getElementById('lvl-abs-shortcut');
  if (!panels.length || !counterEl || !barEl || !prevBtn || !nextBtn) return;

  const totalSteps = panels.length;
  const storageKey = 'e3s1p_lvl_step_v2';
  let currentStep = 1;

  try {
    const saved = parseInt(localStorage.getItem(storageKey) || '1', 10);
    if (saved >= 1 && saved <= totalSteps) currentStep = saved;
  } catch {
    currentStep = 1;
  }

  function persistStep() {
    try {
      localStorage.setItem(storageKey, String(currentStep));
    } catch {
      // Ignorar si storage está bloqueado
    }
  }

  function goToStep(step, opts = {}) {
    currentStep = Math.max(1, Math.min(totalSteps, step));
    persistStep();

    panels.forEach(p => {
      p.classList.toggle('active', parseInt(p.dataset.lvlStep, 10) === currentStep);
    });

    pills.forEach(pill => {
      const n = parseInt(pill.dataset.gotoStep, 10);
      pill.classList.toggle('active', n === currentStep);
      pill.classList.toggle('done', n < currentStep);
      pill.setAttribute('aria-selected', n === currentStep ? 'true' : 'false');
    });

    counterEl.textContent = `Paso ${currentStep} de ${totalSteps}`;
    barEl.style.width = `${(currentStep / totalSteps) * 100}%`;

    prevBtn.disabled = currentStep === 1;
    if (currentStep === totalSteps) {
      nextBtn.textContent = 'Listo (volver al paso 1)';
    } else if (currentStep === 1) {
      nextBtn.textContent = 'Empezar paso 2 \u2192';
    } else {
      nextBtn.textContent = `Siguiente (paso ${currentStep + 1}) \u2192`;
    }

    if (absShortcut && opts.absHint !== undefined) {
      absShortcut.hidden = !opts.absHint;
    }

    if (opts.scrollTop !== false) {
      const mainColumn = document.getElementById('main-column');
      if (mainColumn) mainColumn.scrollTop = 0;
      window.scrollTo(0, 0);
    }
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      goToStep(parseInt(pill.dataset.gotoStep, 10));
    });
  });

  document.querySelectorAll('[data-jump-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = parseInt(btn.dataset.jumpStep, 10);
      const isAbs = btn.dataset.presetAbs === '1';
      goToStep(target, { absHint: isAbs });
    });
  });

  prevBtn.addEventListener('click', () => goToStep(currentStep - 1));
  nextBtn.addEventListener('click', () => {
    if (currentStep === totalSteps) {
      goToStep(1, { absHint: false });
    } else {
      goToStep(currentStep + 1);
    }
  });

  if (restartBtn) {
    restartBtn.addEventListener('click', () => goToStep(1, { absHint: false }));
  }

  // Exponer para saltos desde el buscador
  window.goToLevelStep = (step, faqId) => {
    goToStep(step, { scrollTop: !faqId });
    if (faqId) {
      const drawer = document.getElementById('lvl-faq-drawer');
      const item = document.getElementById(faqId);
      if (drawer) drawer.open = true;
      if (item) {
        item.open = true;
        setTimeout(() => item.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      }
    }
  };

  // --- Paso 4: interactivo del Centro (Punto 1) ---
  const centerBtns = document.querySelectorAll('.center-feel-btn');
  const centerOut = document.getElementById('center-output');
  const centerAction = document.getElementById('center-action');
  const centerDetail = document.getElementById('center-detail');
  let centerFeel = null;

  centerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      centerFeel = centerFeel === btn.dataset.feel ? null : btn.dataset.feel;
      centerBtns.forEach(b => b.classList.toggle('active', b.dataset.feel === centerFeel));
      centerOut.classList.remove('tone-accent', 'tone-warn');

      if (!centerFeel) {
        centerAction.textContent = 'Elige cómo pasa la hoja en el centro';
        centerDetail.textContent = 'Al jalarla debe sentirse una resistencia ligera y pareja, sin trabarse ni pasar flotando.';
      } else if (centerFeel === 'loose') {
        centerOut.classList.add('tone-accent');
        centerAction.textContent = 'Baja la boquilla: pulsa [-] en Z-Offset';
        centerDetail.textContent = 'El número negativo bajará (ej. -2.30 \u2192 -2.35 mm), acercando la boquilla a la cama hasta que la hoja roce suavemente al jalarla.';
      } else if (centerFeel === 'tight') {
        centerOut.classList.add('tone-warn');
        centerAction.textContent = 'Sube la boquilla: pulsa [+] en Z-Offset';
        centerDetail.textContent = 'El número negativo subirá hacia cero (ej. -2.35 \u2192 -2.30 mm), alejando la boquilla para soltar el papel hasta sentir roce suave.';
      } else {
        centerOut.classList.add('tone-accent');
        centerAction.textContent = 'Centro listo: avanza al Paso 5 (esquinas 2–5)';
        centerDetail.textContent = 'La altura base quedó lista. No volver a mover Z-Offset mientras se ajustan las cuatro esquinas.';
      }
    });
  });

  // --- Paso 5: interactivo de las Esquinas (Puntos 2–5) ---
  const cornerBtns = document.querySelectorAll('[data-corner-pt]');
  const cornerFeelBtns = document.querySelectorAll('.corner-feel-btn');
  const bedDiagram = document.querySelector('.bed-diagram');
  const ptBadge = document.getElementById('pt-badge');
  const cornerOut = document.getElementById('corner-output');
  const cornerAction = document.getElementById('corner-action');
  const cornerDetail = document.getElementById('corner-detail');

  const cornerNames = {
    '2': 'Punto 2 · Frente izq',
    '3': 'Punto 3 · Frente der',
    '4': 'Punto 4 · Atrás der',
    '5': 'Punto 5 · Atrás izq'
  };

  let activeCorner = '2';
  let cornerFeel = null;

  function renderCorner() {
    cornerBtns.forEach(b => b.classList.toggle('active', b.dataset.cornerPt === activeCorner));
    cornerFeelBtns.forEach(b => b.classList.toggle('active', b.dataset.feel === cornerFeel));
    if (ptBadge) ptBadge.textContent = cornerNames[activeCorner];

    if (cornerOut) cornerOut.classList.remove('tone-accent', 'tone-warn');
    if (bedDiagram) bedDiagram.classList.remove('state-up', 'state-down');

    if (!cornerFeel) {
      cornerAction.textContent = 'Elige cómo pasa la hoja arriba';
      cornerDetail.textContent = `En ${cornerNames[activeCorner].toLowerCase()}, haz giros cortos (1/8 de vuelta) en la tuerca física debajo.`;
    } else if (cornerFeel === 'loose') {
      cornerOut.classList.add('tone-accent');
      if (bedDiagram) bedDiagram.classList.add('state-up');
      cornerAction.textContent = 'Gira la tuerca en SENTIDO HORARIO (vista desde arriba)';
      cornerDetail.textContent = 'Esto SUBE la cama hacia la boquilla en esta esquina. Prueba el papel de nuevo hasta lograr roce suave.';
    } else if (cornerFeel === 'tight') {
      cornerOut.classList.add('tone-warn');
      if (bedDiagram) bedDiagram.classList.add('state-down');
      cornerAction.textContent = 'Gira la tuerca en SENTIDO ANTIHORARIO (vista desde arriba)';
      cornerDetail.textContent = 'Esto BAJA la cama alejándola de la boquilla. Prueba de nuevo hasta sentir roce suave.';
    } else {
      cornerOut.classList.add('tone-accent');
      if (bedDiagram) bedDiagram.classList.add('state-up');
      const nextPt = activeCorner === '5' ? '2' : String(parseInt(activeCorner, 10) + 1);
      cornerAction.textContent = activeCorner === '5'
        ? 'Completaste una vuelta (repite 1 vez más para confirmar)'
        : `Esquina lista: pasa al punto ${nextPt}`;
      cornerDetail.textContent = activeCorner === '5'
        ? 'Si en la segunda vuelta las 4 ya rozan igual, avanza al Paso 6 (AUTO. LVL).'
        : `Seleccionar ${nextPt} en la pantalla de la impresora y en este asistente.`;
    }
  }

  cornerBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCorner = btn.dataset.cornerPt;
      renderCorner();
    });
  });

  cornerFeelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      cornerFeel = cornerFeel === btn.dataset.feel ? null : btn.dataset.feel;
      renderCorner();
    });
  });

  renderCorner();
  goToStep(currentStep, { scrollTop: false });
}

/* =========================================================
   4. COPIAR START G-CODE (CON FALLBACK)
   ========================================================= */
function initCopyGCode() {
  const btn = document.getElementById('btn-copy-gcode');
  const codeBlock = document.getElementById('gcode-block');
  if (!btn || !codeBlock) return;

  function markCopied() {
    const original = btn.textContent;
    btn.textContent = 'Copiado';
    btn.classList.add('btn-copied');
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('btn-copied');
    }, 1800);
  }

  btn.addEventListener('click', () => {
    const text = codeBlock.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  });

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      markCopied();
    } finally {
      ta.remove();
    }
  }
}

/* =========================================================
   5. CALCULADORA MVS (PERFILES REALES)
   ========================================================= */
function initMvsCalculator() {
  const matSelect = document.getElementById('mvs-material');
  const wInput = document.getElementById('mvs-width');
  const hInput = document.getElementById('mvs-height');
  const sInput = document.getElementById('mvs-speed');
  const output = document.getElementById('mvs-output');
  const barFill = document.getElementById('mvs-gauge-fill');
  const labelEl = document.getElementById('mvs-gauge-label');
  const noteEl = document.getElementById('mvs-status-text');
  const maxEl = document.getElementById('mvs-max-speed');
  const presets = document.querySelectorAll('.mvs-preset');

  if (!matSelect || !wInput || !hInput || !sInput || !output) return;

  const limits = {
    pla: { max: 12.0, warn: 9.5, label: 'PLA' },
    petg: { max: 9.0, warn: 7.2, label: 'PETG' },
    abs: { max: 8.0, warn: 6.4, label: 'ABS 235 °C (PTFE)' },
    tpu: { max: 3.5, warn: 2.7, label: 'TPU 95A' }
  };

  function calc() {
    const cfg = limits[matSelect.value] || limits.pla;
    const w = Math.max(0, parseFloat(wInput.value) || 0);
    const h = Math.max(0, parseFloat(hInput.value) || 0);
    const s = Math.max(0, parseFloat(sInput.value) || 0);
    const mvs = w * h * s;

    output.textContent = `${mvs.toFixed(2)} mm³/s`;
    output.className = 'mvs-value';
    barFill.className = 'mvs-bar-fill';

    const pct = Math.min((mvs / cfg.max) * 100, 100);
    barFill.style.width = `${pct}%`;
    labelEl.textContent = `Límite perfil ${cfg.label}: ${cfg.max.toFixed(1)} mm³/s`;

    const area = w * h;
    const maxSpeed = area > 0 ? Math.floor(cfg.max / area) : 0;
    maxEl.textContent = '';
    maxEl.append(
      document.createTextNode('Velocidad máxima segura para este ancho y capa: '),
      Object.assign(document.createElement('strong'), { textContent: `${maxSpeed} mm/s` })
    );

    if (mvs <= cfg.warn) {
      noteEl.textContent = 'Rango seguro. El Sprite stock puede mantener este flujo sin problemas.';
      noteEl.style.color = 'var(--text-secondary)';
    } else if (mvs <= cfg.max) {
      output.classList.add('warn');
      barFill.classList.add('warn');
      noteEl.textContent = 'Cerca del límite del perfil. Revisar que no aparezcan zonas mates o subextrusión.';
      noteEl.style.color = 'var(--warn)';
    } else {
      output.classList.add('danger');
      barFill.classList.add('danger');
      noteEl.textContent = matSelect.value === 'tpu'
        ? 'Supera el límite seguro de TPU: baja la velocidad para evitar atascos en los engranajes.'
        : 'Supera el límite del perfil: baja velocidad/capa (o recuerda que OrcaSlicer lo recortará al MVS configurado).';
      noteEl.style.color = 'var(--danger)';
    }
  }

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      matSelect.value = btn.dataset.material;
      wInput.value = btn.dataset.width;
      hInput.value = btn.dataset.height;
      sInput.value = btn.dataset.speed;
      calc();
    });
  });

  [matSelect, wInput, hInput, sInput].forEach(el => {
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  calc();
}

/* =========================================================
   6. ASISTENTE DE IDENTIFICACIÓN DE FILAMENTOS
   ========================================================= */
function initFilamentWizard() {
  const nameEl = document.getElementById('wizard-detected-name');
  const descEl = document.getElementById('wizard-detected-desc');
  const tempsEl = document.getElementById('wizard-detected-temps');
  const resetBtn = document.getElementById('btn-reset-wizard');
  if (!nameEl || !descEl || !resetBtn) return;

  const qEls = {
    2: document.querySelector('.wiz-q[data-step="2"]'),
    3: document.querySelector('.wiz-q[data-step="3"]'),
    4: document.querySelector('.wiz-q[data-step="4"]')
  };

  const keyMap = { 1: 'flex', 2: 'float', 3: 'burn', 4: 'solvent' };
  let sel = { flex: null, float: null, burn: null, solvent: null };

  const mats = [
    {
      name: 'PLA',
      p: { flex: 'pla-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 210–225 °C · Cama: 60 °C · MVS 12 mm³/s',
      desc: 'Rígido, se quiebra con clic limpio al doblarse.'
    },
    {
      name: 'TPU 95A',
      p: { flex: 'tpu-flex', float: 'sink', burn: 'sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 220 °C · Cama: 45–50 °C · MVS 3.5 mm³/s',
      desc: 'Totalmente elástico y gomoso; no se rompe al doblar.'
    },
    {
      name: 'PETG',
      p: { flex: 'petg-abs-flex', float: 'sink', burn: 'heavy-sweet', solvent: 'no-reaction' },
      temps: 'Boquilla: 235–240 °C · Cama: 75–80 °C · MVS 9 mm³/s',
      desc: 'Blanquea sin romperse, se hunde en agua salada, no reacciona a la acetona.'
    },
    {
      name: 'ABS',
      p: { flex: 'petg-abs-flex', float: 'float', burn: 'chemical-soot', solvent: 'dissolve' },
      temps: 'Boquilla: 235 °C (stock PTFE) · Cama: 95 °C · MVS 8 mm³/s · Brim 8 mm',
      desc: 'Más ligero, flota en agua salada, humo negro y se disuelve en acetona.'
    },
    {
      name: 'Nylon (PA)',
      p: { flex: 'petg-abs-flex', float: 'sink', burn: 'hair-wax', solvent: 'no-reaction' },
      temps: 'Requiere garganta All-Metal (>250 °C) · Cama: 80–90 °C',
      desc: 'Tenaz, olor a pelo quemado y gotea como cera.'
    }
  ];

  function clearAfter(step) {
    for (let i = step + 1; i <= 4; i++) {
      sel[keyMap[i]] = null;
      if (qEls[i]) {
        qEls[i].hidden = true;
        qEls[i].querySelectorAll('.wiz-btn').forEach(b => b.classList.remove('selected'));
      }
    }
  }

  function update() {
    qEls[2].hidden = sel.flex !== 'petg-abs-flex';
    qEls[3].hidden = qEls[2].hidden || sel.float === null;
    qEls[4].hidden = qEls[3].hidden || !(sel.float === 'float' && sel.burn === 'chemical-soot');

    const active = Object.values(sel).filter(Boolean).length;
    if (active === 0) {
      nameEl.textContent = 'Pendiente';
      nameEl.style.color = 'var(--text-muted)';
      descEl.textContent = 'Empieza respondiendo la prueba de flexión.';
      tempsEl.textContent = '';
      return;
    }

    const candidates = mats.filter(m =>
      Object.entries(sel).every(([k, v]) => !v || m.p[k] === v)
    );

    if (candidates.length === 1) {
      nameEl.textContent = candidates[0].name;
      nameEl.style.color = 'var(--accent)';
      descEl.textContent = candidates[0].desc;
      tempsEl.textContent = candidates[0].temps;
    } else if (candidates.length > 1) {
      nameEl.textContent = `Posibles: ${candidates.map(c => c.name).join(', ')}`;
      nameEl.style.color = 'var(--accent)';
      descEl.textContent = 'Haz la siguiente prueba que se desbloqueó arriba para confirmar.';
      tempsEl.textContent = '';
    } else {
      nameEl.textContent = 'Sin coincidencia estándar';
      nameEl.style.color = 'var(--warn)';
      descEl.textContent = 'Podría ser un copolímero o filamento especial.';
      tempsEl.textContent = '';
    }
  }

  document.querySelectorAll('.wiz-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const q = btn.closest('.wiz-q');
      const step = parseInt(q.dataset.step, 10);
      const key = keyMap[step];

      if (btn.classList.contains('selected')) {
        btn.classList.remove('selected');
        sel[key] = null;
        clearAfter(step);
      } else {
        q.querySelectorAll('.wiz-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        sel[key] = btn.dataset.value;
        clearAfter(step);
      }
      update();
    });
  });

  resetBtn.addEventListener('click', () => {
    sel = { flex: null, float: null, burn: null, solvent: null };
    document.querySelectorAll('.wiz-btn').forEach(b => b.classList.remove('selected'));
    clearAfter(1);
    update();
  });

  update();
}

/* =========================================================
   7. BUSCADOR (ESCRITORIO "/" + OVERLAY MÓVIL)
   ========================================================= */
function initSearch() {
  const index = [
    {
      title: 'Check rápido antes de imprimir',
      cat: 'Hoy',
      section: 'hoy',
      kw: ['rutina', 'checklist', 'imprimir', 'pei', 'purga', 'boquilla'],
      snippet: 'Los 4 pasos esenciales antes de mandar un archivo.'
    },
    {
      title: 'Precalentado: pantalla vs OrcaSlicer',
      cat: 'Hoy',
      section: 'hoy',
      kw: ['preheat', 'precalentar', 'temp', '150', 'oozing', 'goteo', 'pla', 'petg', 'abs', 'tpu'],
      snippet: 'Por qué el Start G-code mantiene la boquilla a 150 °C mientras calienta la cama.'
    },
    {
      title: 'Se acabó el filamento (sensor)',
      cat: 'Hoy',
      section: 'hoy',
      kw: ['fin', 'filamento', 'sensor', 'pausa', 'resume', '45', 'cambio'],
      snippet: 'Cómo cambiar el rollo en pausa sin que se despegue la pieza.'
    },
    {
      title: 'Botones exactos y Paso 4 (Centro / Z-Offset)',
      cat: 'Nivelar',
      section: 'nivelar',
      step: 4,
      kw: ['botones', 'pantalla', 'menu', 'settings', 'leveling', 'aux', 'centro', 'z-offset', 'z axis', 'eje z', '1'],
      snippet: 'En el punto 1 (Centro) usa solo Z-Offset; no gires tuercas.'
    },
    {
      title: 'Paso 5: Esquinas 2–5 (solo tuercas)',
      cat: 'Nivelar',
      section: 'nivelar',
      step: 5,
      kw: ['asistente', 'horario', 'antihorario', 'tuerca', 'tuercas', 'esquinas', '2', '3', '4', '5', 'papel', 'raspa'],
      snippet: 'Diagrama interactivo vista superior para girar cada esquina sin tocar Z-Offset.'
    },
    {
      title: 'Qué tanto debe raspar el papel',
      cat: 'Nivelar',
      section: 'nivelar',
      faq: 'faq-paper',
      kw: ['papel', 'raspar', 'roce', 'a4', 'hoja', 'grosor'],
      snippet: 'Resistencia suave al jalar, sin trabar ni romper la hoja.'
    },
    {
      title: '¿La boquilla caliente puede perforar la cama?',
      cat: 'Nivelar',
      section: 'nivelar',
      faq: 'faq-burn',
      kw: ['quemar', 'agujero', 'perforar', 'perfora', 'papel', 'cama', 'fria', 'caliente', 'temperatura', 'dilatacion'],
      snippet: 'Sí si queda quieta a 200 °C. Límpiala, ponla en 0 °C y calienta solo la cama.'
    },
    {
      title: 'Nivelar con cama a 95 °C para ABS',
      cat: 'Nivelar',
      section: 'nivelar',
      step: 3,
      faq: 'faq-abs95',
      kw: ['abs', '95', 'calibrar', 'nivelar', 'cama', 'caliente'],
      snippet: 'Sí para la cama (dilatación), boquilla fría (0 °C).'
    },
    {
      title: 'Paso 6: AUTO. LVL y guardado automático',
      cat: 'Nivelar',
      section: 'nivelar',
      step: 6,
      faq: 'faq-save',
      kw: ['auto', 'start', 'guardar', 'guardado', 'malla', 'cr-touch'],
      snippet: 'El firmware guarda solo la malla y el perfil ya incluye M420 S1.'
    },
    {
      title: 'Burbujas, olas y textura áspera en 1ra capa',
      cat: 'Fallos',
      section: 'fallos',
      kw: ['burbujas', 'ondas', 'olas', 'aspera', 'rugosa', 'primera capa', 'z-offset', 'cerca'],
      snippet: 'Causa principal: boquilla demasiado cerca. Sube Z-Offset (+).'
    },
    {
      title: 'Pieza se despega / lavar PEI con jabón',
      cat: 'Fallos',
      section: 'fallos',
      kw: ['despega', 'no pega', 'warping', 'esquinas', 'pei', 'jabon', 'lavaplatos', 'alcohol', 'ipa', 'grasa'],
      snippet: 'El alcohol esparce la grasa; lava con agua tibia y lavaplatos neutro.'
    },
    {
      title: 'Hilos finos (Stringing) y Sprite',
      cat: 'Fallos',
      section: 'fallos',
      kw: ['hilos', 'stringing', 'retraccion', 'zhop', 'travel', 'humedad', 'la paz', 'secado'],
      snippet: 'Retracción 0.8–1.2 mm @ 35–45 mm/s, sin Z-Hop, humedad de fábrica.'
    },
    {
      title: 'Límite PTFE stock y torre PLA 225–230 °C',
      cat: 'Fallos',
      section: 'fallos',
      kw: ['ptfe', 'teflon', '260', '245', '235', 'all-metal', 'bimetal', 'torre', 'pla', '230'],
      snippet: 'La S1 Plus stock lleva garganta PTFE; ABS seguro en 235 °C.'
    },
    {
      title: 'Start G-code y M420 S1',
      cat: 'Perfiles',
      section: 'perfiles',
      kw: ['gcode', 'g-code', 'm420', 'g28', 'malla', 'cr-touch', 'purga'],
      snippet: 'Start G-code del perfil con M420 S1.'
    },
    {
      title: 'Perfiles de filamento y proceso',
      cat: 'Perfiles',
      section: 'perfiles',
      kw: ['perfil', 'perfiles', 'orcaslicer', 'gyroid', 'brim', 'soportes', 'arbol', 'tecla f'],
      snippet: 'PLA 210/225, PETG 235, ABS 235, TPU 95A y procesos 0.16 / 0.20 mm.'
    },
    {
      title: 'Calculadora de flujo volumétrico (MVS)',
      cat: 'Útiles',
      section: 'herramientas',
      kw: ['mvs', 'flujo', 'volumetrico', 'velocidad', 'calculadora', 'tpu'],
      snippet: 'Calcula mm³/s contra los límites de los perfiles del repositorio.'
    },
    {
      title: 'Identificar filamento sin etiqueta',
      cat: 'Útiles',
      section: 'herramientas',
      kw: ['identificar', 'rollo', 'etiqueta', 'quemado', 'acetona', 'flotacion', 'nylon'],
      snippet: 'Asistente por flexión, agua salada, llama y acetona.'
    }
  ];

  function renderResults(container, query, onPick) {
    container.replaceChildren();
    const q = query.trim().toLowerCase();
    if (!q) {
      container.classList.remove('active');
      return;
    }

    const matches = index.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.snippet.toLowerCase().includes(q) ||
      item.kw.some(k => k.includes(q))
    );

    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = 'Sin resultados para esa búsqueda.';
      container.appendChild(empty);
      container.classList.add('active');
      return;
    }

    matches.slice(0, 7).forEach(m => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.setAttribute('role', 'option');

      const head = document.createElement('div');
      head.className = 'search-result-head';

      const title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = m.title;

      const cat = document.createElement('span');
      cat.className = 'search-result-cat';
      cat.textContent = m.cat;

      head.append(title, cat);

      const snip = document.createElement('div');
      snip.className = 'search-result-snippet';
      snip.textContent = m.snippet;

      btn.append(head, snip);
      btn.addEventListener('click', () => {
        onPick();
        window.navigateToSection(m.section);
        setTimeout(() => {
          if (m.section === 'nivelar' && typeof window.goToLevelStep === 'function') {
            if (m.step || m.faq) {
              window.goToLevelStep(m.step || 1, m.faq);
              return;
            }
          }
          const sec = document.getElementById(m.section);
          if (!sec) return;
          sec.querySelectorAll('.block').forEach((b, i) => {
            if (i < 2) {
              b.classList.add('flash-highlight');
              setTimeout(() => b.classList.remove('flash-highlight'), 1100);
            }
          });
        }, 80);
      });

      container.appendChild(btn);
    });

    container.classList.add('active');
  }

  // Desktop search
  const dInput = document.getElementById('search-input');
  const dResults = document.getElementById('search-results');
  if (dInput && dResults) {
    dInput.addEventListener('input', () => {
      renderResults(dResults, dInput.value, () => {
        dResults.classList.remove('active');
        dInput.value = '';
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) {
        dResults.classList.remove('active');
      }
    });

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        dInput.focus();
      } else if (e.key === 'Escape') {
        dResults.classList.remove('active');
        closeMobileSearch();
      }
    });
  }

  // Mobile search overlay
  const openBtn = document.getElementById('btn-open-search');
  const closeBtn = document.getElementById('btn-close-search');
  const overlay = document.getElementById('mobile-search-overlay');
  const mInput = document.getElementById('mobile-search-input');
  const mResults = document.getElementById('mobile-search-results');

  function openMobileSearch() {
    if (!overlay) return;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    if (mInput) {
      mInput.focus();
    }
  }

  function closeMobileSearch() {
    if (!overlay) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  if (openBtn) openBtn.addEventListener('click', openMobileSearch);
  if (closeBtn) closeBtn.addEventListener('click', closeMobileSearch);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeMobileSearch();
    });
  }
  if (mInput && mResults) {
    mInput.addEventListener('input', () => {
      renderResults(mResults, mInput.value, () => {
        mInput.value = '';
        mResults.replaceChildren();
        closeMobileSearch();
      });
    });
  }
}
