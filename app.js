/* Aperture — interaction, optics and lab interface. */
(function () {
  'use strict';

  const Art = window.MicroscopeArt;
  const Labels = window.MicroscopeLabels;
  const Capture = window.MicroscopeCapture;
  const { WORLD, clamp } = Art;

  const OBJECTIVES = {
    4: { mag: 4, na: '0.10', field: 4500 },
    10: { mag: 10, na: '0.25', field: 1800 },
    40: { mag: 40, na: '0.65', field: 450 },
    100: { mag: 100, na: '1.25', field: 180 }
  };

  const SPECIMENS = {
    onion: {
      code: '01',
      name: 'Onion Epidermis',
      latin: 'Allium cepa · epidermal peel',
      sub: 'Plant epidermis',
      prep: 'Acetocarmine',
      stage: { x: 4000, y: 4000 },
      uiTip: 'Tip: nuclei sit pressed against the cell wall.',
      guide: {
        body: 'A single layer of epidermal cells peeled from an onion bulb. The brick-like walls are made of cellulose; the dark oval is the nucleus, pushed to the edge by a large central vacuole.',
        look: [
          'Cell walls like pale brickwork',
          'A purple-stained nucleus in each cell',
          'The clear central vacuole',
          'Cytoplasm crowded along the walls'
        ],
        tip: 'At 40×, pan slowly along a wall. Nuclei often sit at the corners where several cells meet.'
      }
    },
    blood: {
      code: '02',
      name: 'Human Blood Smear',
      latin: 'Homo sapiens · peripheral smear',
      sub: 'Connective tissue',
      prep: 'Wright–Giemsa',
      stage: { x: 4000, y: 4000 },
      uiTip: 'Tip: scan the smear for a rare purple leukocyte.',
      guide: {
        body: 'A thin film of human blood fixed and stained. Red blood cells carry oxygen and have no nucleus; the rare purple cells are white blood cells patrolling the smear.',
        look: [
          'Biconcave red cells with pale centres',
          'A lobed purple leukocyte',
          'Tiny platelets between the cells',
          'Red cells touching like cobblestones'
        ],
        tip: 'At 100×, the pale centre of a red cell is the thinnest part of its biconcave disc.'
      }
    },
    pond: {
      code: '03',
      name: 'Pond Water',
      latin: 'Freshwater microcosm · mixed sample',
      sub: 'Freshwater microcosm',
      prep: 'Live mount',
      stage: { x: 4000, y: 4000 },
      uiTip: 'Tip: scroll to fine-focus on the moving cilia.',
      guide: {
        body: 'A drop of pond water is a complete food web in miniature. Photosynthetic algae, ciliated hunters and detritus share the same film of water.',
        look: [
          'Paramecia rowing with thousands of cilia',
          'Green euglenas with a red eyespot',
          'Spirogyra filaments and golden diatoms',
          'Brown flocs of decaying matter'
        ],
        tip: 'Living specimens move. Let the slide settle for a moment, then follow an organism at 40×.'
      }
    },
    leaf: {
      code: '04',
      name: 'Leaf Cross-section',
      latin: 'Ligustrum · transverse section',
      sub: 'Plant tissue',
      prep: 'Transverse section',
      stage: { x: 4000, y: 3970 },
      uiTip: 'Tip: follow the layers from upper surface to lower.',
      guide: {
        body: 'A transverse slice through a leaf shows how a plant solves two problems at once: capturing light and exchanging gases. Each layer has a different job.',
        look: [
          'A waxy upper epidermis',
          'Palisade cells packed with chloroplasts',
          'Airy spongy mesophyll',
          'Stomata on the lower surface'
        ],
        tip: 'Switch to 40× and find a palisade cell. The green discs are chloroplasts, the sites of photosynthesis.'
      }
    }
  };

  const SPECIMEN_ORDER = ['onion', 'blood', 'pond', 'leaf'];

  const state = {
    specimen: 'pond',
    objective: 40,
    focus: 50,
    light: 72,
    aperture: 65,
    stage: { ...SPECIMENS.pond.stage },
    labels: false,
    dragging: false
  };

  const el = {};
  let ctx = null;
  let cssW = 0;
  let cssH = 0;
  let dpr = 1;
  let animationFrame = null;
  let renderQueued = false;
  let autofocusToken = 0;
  let hintTimer = null;
  let toastTimer = null;
  let swapTimer = null;
  let oilSeen = false;
  let currentGuide = 'pond';
  let dragState = null;
  let mapDragging = false;

  const ids = [
    'viewport', 'stageCanvas', 'specimenTitle', 'specimenSub', 'slideCode', 'stainReadout',
    'objectiveReadout', 'fovReadout', 'objectiveChip', 'oilChip', 'naReadout', 'scaleLine',
    'scaleLabel', 'stageX', 'stageY', 'minimap', 'minimapTexture', 'minimapView', 'minimapDot',
    'focusState', 'focusStatus', 'focusValue', 'imageAside', 'focusRange', 'lightRange',
    'lightValue', 'apertureRange', 'apertureValue', 'autoFocusBtn', 'labelsBtn', 'captureBtn',
    'resetBtn', 'guideBtn', 'helpBtn', 'guideDialog', 'helpDialog', 'guideNav', 'guideIndex',
    'guideTitle', 'guideLatin', 'guideStain', 'guideBody', 'guideLook', 'guideTip',
    'guideViewBtn', 'panelNote', 'fieldHint', 'toast', 'specimenGrid', 'objectiveGrid',
    'notesAside', 'notesBody', 'notesTags', 'notesGuideBtn'
  ];

  function cacheElements() {
    for (const id of ids) el[id] = document.getElementById(id);
  }

  function formatNumber(value) {
    return Math.round(value).toLocaleString('en-US');
  }

  function fovLabel(fov) {
    if (fov >= 1000) return `${(fov / 1000).toFixed(2)} mm`;
    return `${Math.round(fov)} µm`;
  }

  function niceNumber(raw) {
    const exp = Math.floor(Math.log10(raw));
    const fraction = raw / Math.pow(10, exp);
    const nice = fraction < 1.5 ? 1 : fraction < 3.5 ? 2 : fraction < 7.5 ? 5 : 10;
    return nice * Math.pow(10, exp);
  }

  function formatLength(value) {
    if (value >= 1000) {
      const mm = value / 1000;
      return `${Number.isInteger(mm) ? mm : mm.toFixed(1)} mm`;
    }
    return `${Math.round(value)} µm`;
  }

  function setFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const value = Number(input.value);
    const pct = ((value - min) / (max - min)) * 100;
    input.style.setProperty('--fill', `${pct}%`);
  }

  function clampStage() {
    const fov = OBJECTIVES[state.objective].field;
    const half = fov / 2;
    const margin = Math.min(72, fov * 0.045);
    state.stage.x = clamp(state.stage.x, half + margin, WORLD - half - margin);
    state.stage.y = clamp(state.stage.y, half + margin, WORLD - half - margin);
  }

  function resizeCanvas() {
    const rect = el.viewport.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height);
    if (!size) return;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = Math.round(size * nextDpr);
    if (el.stageCanvas.width !== pixelSize || el.stageCanvas.height !== pixelSize) {
      el.stageCanvas.width = pixelSize;
      el.stageCanvas.height = pixelSize;
    }
    cssW = size;
    cssH = size;
    dpr = nextDpr;
    render(performance.now() / 1000);
    updateScaleBar();
  }

  function render(time) {
    if (!ctx || !cssW) return;
    const spec = SPECIMENS[state.specimen];
    const objective = OBJECTIVES[state.objective];
    const fov = objective.field;
    const scale = cssW / fov;
    const cx = cssW / 2;
    const cy = cssH / 2;
    const radius = Math.min(cssW, cssH) / 2;
    const t = time || performance.now() / 1000;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 0.5, 0, Art.TAU);
    ctx.clip();

    ctx.fillStyle = Art.VISUALS[state.specimen].bg;
    ctx.fillRect(0, 0, cssW, cssH);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-state.stage.x, -state.stage.y);

    const view = {
      left: state.stage.x - fov / 2,
      right: state.stage.x + fov / 2,
      top: state.stage.y - fov / 2,
      bottom: state.stage.y + fov / 2,
      width: fov,
      height: fov,
      scale,
      mag: objective.mag,
      cx,
      cy,
      stageX: state.stage.x,
      stageY: state.stage.y,
      time: t
    };

    Art.VISUALS[state.specimen].draw(ctx, view, t);
    ctx.restore();

    if (state.labels) {
      Labels.draw(ctx, state.specimen, view, cssW, cssH);
    }

    ctx.restore();
    void spec;
  }

  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      render(performance.now() / 1000);
    });
  }

  function updateScaleBar() {
    if (!cssW) return;
    const fov = OBJECTIVES[state.objective].field;
    const pxPerUm = cssW / fov;
    const target = clamp(cssW * 0.22, 70, 128);
    const raw = target / pxPerUm;
    const length = niceNumber(raw);
    const width = length * pxPerUm;
    el.scaleLine.style.width = `${Math.round(width)}px`;
    el.scaleLabel.textContent = formatLength(length);
  }

  function applySpecimenUI() {
    const spec = SPECIMENS[state.specimen];
    el.specimenTitle.textContent = spec.name;
    el.specimenSub.innerHTML = `${spec.sub} <span>·</span> ${spec.prep.toLowerCase()}`;
    el.slideCode.textContent = `Slide ${spec.code}`;
    el.stainReadout.textContent = spec.prep;
    el.minimapTexture.style.background = Art.VISUALS[state.specimen].mapBg;
    el.panelNote.querySelector('span').textContent = spec.uiTip;
    el.notesAside.textContent = spec.prep;
    el.notesBody.textContent = spec.guide.body;
    el.notesTags.replaceChildren();
    for (const item of spec.guide.look.slice(0, 3)) {
      const tag = document.createElement('span');
      tag.textContent = item;
      el.notesTags.appendChild(tag);
    }

    document.querySelectorAll('.specimen-card').forEach((card) => {
      const active = card.dataset.specimen === state.specimen;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
    });
  }

  function applyObjectiveUI() {
    const objective = OBJECTIVES[state.objective];
    el.objectiveReadout.textContent = `${objective.mag}×`;
    el.fovReadout.textContent = fovLabel(objective.field);
    el.objectiveChip.textContent = `${objective.mag}× / ${objective.na}`;
    el.naReadout.textContent = `NA ${objective.na}`;
    el.oilChip.classList.toggle('is-visible', objective.mag === 100);

    document.querySelectorAll('.objective').forEach((button) => {
      const active = Number(button.dataset.mag) === state.objective;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    updateScaleBar();
  }

  function syncStageUI() {
    el.stageX.textContent = formatNumber(state.stage.x);
    el.stageY.textContent = formatNumber(state.stage.y);

    const fov = OBJECTIVES[state.objective].field;
    const pctX = (state.stage.x / WORLD) * 100;
    const pctY = (state.stage.y / WORLD) * 100;
    const viewPct = (fov / WORLD) * 100;

    el.minimapDot.style.left = `${pctX}%`;
    el.minimapDot.style.top = `${pctY}%`;
    el.minimapView.style.left = `${pctX}%`;
    el.minimapView.style.top = `${pctY}%`;
    el.minimapView.style.width = `${viewPct}%`;
    el.minimapView.style.height = `${viewPct}%`;
  }

  function updateOpticsUI() {
    const error = Math.abs(state.focus - 50);
    const blur = Math.pow(error / 50, 1.28) * 8.6;
    const light = state.light / 100;
    const aperture = state.aperture / 100;
    const brightness = 0.58 + light * 0.59;
    const contrast = 1.025 + (1 - aperture) * 0.32;
    const saturation = 0.94 + light * 0.12 + (1 - aperture) * 0.06;
    const vignette = clamp(0.48 + (1 - light) * 0.72 + (1 - aperture) * 0.2, 0.38, 1.18);

    const filter = `blur(${blur.toFixed(2)}px) brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${saturation.toFixed(3)})`;
    el.stageCanvas.style.filter = filter;
    el.viewport.style.setProperty('--vignette', vignette.toFixed(3));

    let status = 'Sharp';
    let statusKey = 'sharp';
    if (error >= 1.6 && error < 8) {
      status = 'Near focus';
      statusKey = 'near';
    } else if (error >= 8) {
      status = 'Out of focus';
      statusKey = 'out';
    }

    el.focusState.dataset.state = statusKey;
    if (el.focusStatus.textContent !== status) el.focusStatus.textContent = status;
    if (el.imageAside.textContent !== status) el.imageAside.textContent = status;
    el.focusValue.textContent = state.focus.toFixed(1);
    el.lightValue.textContent = `${Math.round(state.light)}%`;
    el.apertureValue.textContent = `${Math.round(state.aperture)}%`;
    el.focusRange.value = state.focus;
    el.lightRange.value = state.light;
    el.apertureRange.value = state.aperture;
    setFill(el.focusRange);
    setFill(el.lightRange);
    setFill(el.apertureRange);
    el.focusRange.setAttribute('aria-valuetext', status);
  }

  function dismissHint() {
    if (!el.fieldHint.classList.contains('is-hidden')) {
      el.fieldHint.classList.add('is-hidden');
    }
    if (hintTimer) {
      window.clearTimeout(hintTimer);
      hintTimer = null;
    }
  }

  function showToast(message) {
    if (toastTimer) window.clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => {
      el.toast.classList.remove('is-visible');
      toastTimer = null;
    }, 2800);
  }

  function flashViewport() {
    el.viewport.classList.remove('is-swapping');
    void el.viewport.offsetWidth;
    el.viewport.classList.add('is-swapping');
    if (swapTimer) window.clearTimeout(swapTimer);
    swapTimer = window.setTimeout(() => {
      el.viewport.classList.remove('is-swapping');
      swapTimer = null;
    }, 300);
  }

  function setSpecimen(id) {
    if (!SPECIMENS[id]) return;
    const changed = id !== state.specimen;
    state.specimen = id;
    state.stage = { ...SPECIMENS[id].stage };
    clampStage();
    applySpecimenUI();
    syncStageUI();
    updateScaleBar();
    if (changed) flashViewport();

    if (id === 'pond') startAnimation();
    else stopAnimation();
    scheduleRender();

    if (el.guideDialog.open) setGuide(id);
  }

  function setObjective(mag) {
    const next = Number(mag);
    if (!OBJECTIVES[next] || next === state.objective) return;
    state.objective = next;
    clampStage();
    applyObjectiveUI();
    syncStageUI();
    flashViewport();
    scheduleRender();

    if (next === 100 && !oilSeen) {
      oilSeen = true;
      showToast('100× oil immersion engaged · NA 1.25');
    }
  }

  function adjustFocus(delta) {
    state.focus = clamp(state.focus + delta, 0, 100);
    autofocusToken++;
    el.autoFocusBtn.classList.remove('is-running');
    updateOpticsUI();
  }

  function autoFocus() {
    const token = ++autofocusToken;
    el.autoFocusBtn.classList.add('is-running');
    const start = state.focus;
    const target = 50;
    const started = performance.now();
    const duration = 540;

    function step(now) {
      if (token !== autofocusToken) return;
      const p = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      state.focus = start + (target - start) * eased;
      updateOpticsUI();
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        state.focus = 50;
        updateOpticsUI();
        el.autoFocusBtn.classList.remove('is-running');
      }
    }

    requestAnimationFrame(step);
  }

  function toggleLabels() {
    state.labels = !state.labels;
    el.labelsBtn.setAttribute('aria-pressed', String(state.labels));
    scheduleRender();
    showToast(state.labels ? 'Structure labels on' : 'Structure labels off');
  }

  function resetStage() {
    state.stage = { ...SPECIMENS[state.specimen].stage };
    clampStage();
    syncStageUI();
    scheduleRender();
    showToast('Stage recentred');
  }

  function capture() {
    const spec = SPECIMENS[state.specimen];
    const objective = OBJECTIVES[state.objective];
    const fov = objective.field;
    Capture.save({
      source: el.stageCanvas,
      specimenName: spec.name,
      latin: spec.latin,
      prep: spec.prep,
      id: state.specimen,
      mag: objective.mag,
      na: objective.na,
      fov,
      fovLabel: fovLabel(fov),
      filter: el.stageCanvas.style.filter || 'none'
    });
    showToast('Micrograph saved · 1200 × 1300 px');
  }

  function startAnimation() {
    stopAnimation();
    if (state.specimen !== 'pond') return;
    let last = 0;
    function loop(now) {
      if (state.specimen !== 'pond') {
        animationFrame = null;
        return;
      }
      if (now - last > 30) {
        render(now / 1000);
        last = now;
      }
      animationFrame = requestAnimationFrame(loop);
    }
    animationFrame = requestAnimationFrame(loop);
  }

  function stopAnimation() {
    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }
  }

  /* ——— Guide ————————————————————————————————————————— */

  function setGuide(id) {
    if (!SPECIMENS[id]) return;
    currentGuide = id;
    const spec = SPECIMENS[id];
    el.guideIndex.textContent = `Slide ${spec.code}`;
    el.guideTitle.textContent = spec.name;
    el.guideLatin.textContent = spec.latin;
    el.guideStain.textContent = spec.prep;
    el.guideBody.textContent = spec.guide.body;
    el.guideTip.textContent = spec.guide.tip;
    el.guideLook.replaceChildren();
    for (const item of spec.guide.look) {
      const li = document.createElement('li');
      li.textContent = item;
      el.guideLook.appendChild(li);
    }
    el.guideNav.querySelectorAll('button').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.guideSpec === id);
    });
  }

  function openGuide() {
    setGuide(state.specimen);
    if (!el.guideDialog.open) el.guideDialog.showModal();
  }

  function openHelp() {
    if (!el.helpDialog.open) el.helpDialog.showModal();
  }

  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
  }

  /* ——— Stage movement ————————————————————————————————— */

  function moveStageFromMap(event) {
    const rect = el.minimap.getBoundingClientRect();
    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1) * WORLD;
    const y = clamp((event.clientY - rect.top) / rect.height, 0, 1) * WORLD;
    state.stage.x = x;
    state.stage.y = y;
    clampStage();
    syncStageUI();
    scheduleRender();
    dismissHint();
  }

  function bindEvents() {
    document.querySelectorAll('.objective').forEach((button) => {
      button.addEventListener('click', () => setObjective(button.dataset.mag));
    });

    document.querySelectorAll('.specimen-card').forEach((card) => {
      card.addEventListener('click', () => setSpecimen(card.dataset.specimen));
    });

    el.labelsBtn.addEventListener('click', toggleLabels);
    el.captureBtn.addEventListener('click', capture);
    el.resetBtn.addEventListener('click', resetStage);
    el.autoFocusBtn.addEventListener('click', autoFocus);
    el.guideBtn.addEventListener('click', openGuide);
    el.helpBtn.addEventListener('click', openHelp);
    el.notesGuideBtn.addEventListener('click', openGuide);

    el.focusRange.addEventListener('input', (event) => {
      state.focus = Number(event.target.value);
      autofocusToken++;
      el.autoFocusBtn.classList.remove('is-running');
      updateOpticsUI();
    });

    el.lightRange.addEventListener('input', (event) => {
      state.light = Number(event.target.value);
      updateOpticsUI();
    });

    el.apertureRange.addEventListener('input', (event) => {
      state.aperture = Number(event.target.value);
      updateOpticsUI();
    });

    el.viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      el.viewport.setPointerCapture(event.pointerId);
      state.dragging = true;
      dragState = { x: event.clientX, y: event.clientY };
      el.viewport.classList.add('is-dragging');
      el.viewport.focus({ preventScroll: true });
      dismissHint();
    });

    el.viewport.addEventListener('pointermove', (event) => {
      if (!state.dragging || !dragState) return;
      const fov = OBJECTIVES[state.objective].field;
      const pxPerUm = cssW / fov;
      const dx = event.clientX - dragState.x;
      const dy = event.clientY - dragState.y;
      state.stage.x -= dx / pxPerUm;
      state.stage.y -= dy / pxPerUm;
      clampStage();
      dragState = { x: event.clientX, y: event.clientY };
      syncStageUI();
      scheduleRender();
    });

    function endDrag(event) {
      if (!state.dragging) return;
      state.dragging = false;
      dragState = null;
      el.viewport.classList.remove('is-dragging');
      if (event && el.viewport.hasPointerCapture(event.pointerId)) {
        el.viewport.releasePointerCapture(event.pointerId);
      }
    }

    el.viewport.addEventListener('pointerup', endDrag);
    el.viewport.addEventListener('pointercancel', endDrag);
    el.viewport.addEventListener('lostpointercapture', () => {
      state.dragging = false;
      dragState = null;
      el.viewport.classList.remove('is-dragging');
    });

    el.viewport.addEventListener('wheel', (event) => {
      event.preventDefault();
      dismissHint();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1;
      const delta = clamp(event.deltaY * unit * 0.02, -4, 4);
      state.focus = clamp(state.focus - delta, 0, 100);
      autofocusToken++;
      el.autoFocusBtn.classList.remove('is-running');
      updateOpticsUI();
    }, { passive: false });

    el.minimap.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      el.minimap.setPointerCapture(event.pointerId);
      mapDragging = true;
      moveStageFromMap(event);
    });

    el.minimap.addEventListener('pointermove', (event) => {
      if (mapDragging) moveStageFromMap(event);
    });

    function endMapDrag(event) {
      mapDragging = false;
      if (event && el.minimap.hasPointerCapture(event.pointerId)) {
        el.minimap.releasePointerCapture(event.pointerId);
      }
    }

    el.minimap.addEventListener('pointerup', endMapDrag);
    el.minimap.addEventListener('pointercancel', endMapDrag);

    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (document.querySelector('dialog[open]')) return;

      const fov = OBJECTIVES[state.objective].field;
      const step = fov * (event.shiftKey ? 0.16 : 0.055);

      switch (event.key) {
        case 'ArrowLeft':
          state.stage.x -= step;
          clampStage();
          syncStageUI();
          scheduleRender();
          event.preventDefault();
          break;
        case 'ArrowRight':
          state.stage.x += step;
          clampStage();
          syncStageUI();
          scheduleRender();
          event.preventDefault();
          break;
        case 'ArrowUp':
          state.stage.y -= step;
          clampStage();
          syncStageUI();
          scheduleRender();
          event.preventDefault();
          break;
        case 'ArrowDown':
          state.stage.y += step;
          clampStage();
          syncStageUI();
          scheduleRender();
          event.preventDefault();
          break;
        case '+':
        case '=':
          adjustFocus(1.2);
          event.preventDefault();
          break;
        case '-':
        case '_':
          adjustFocus(-1.2);
          event.preventDefault();
          break;
        case '1':
          setObjective(4);
          break;
        case '2':
          setObjective(10);
          break;
        case '3':
          setObjective(40);
          break;
        case '4':
          setObjective(100);
          break;
        case 'f':
        case 'F':
          autoFocus();
          break;
        case 'l':
        case 'L':
          toggleLabels();
          break;
        case 'c':
        case 'C':
          capture();
          break;
        case 'g':
        case 'G':
          openGuide();
          break;
        case '?':
          openHelp();
          break;
        case 'r':
        case 'R':
          resetStage();
          break;
        default:
          break;
      }
    });

    document.querySelectorAll('[data-close]').forEach((button) => {
      button.addEventListener('click', () => closeDialog(button.closest('dialog')));
    });

    [el.guideDialog, el.helpDialog].forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        const rect = dialog.getBoundingClientRect();
        const inside = event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inside) dialog.close();
      });
    });

    el.guideNav.addEventListener('click', (event) => {
      const button = event.target.closest('[data-guide-spec]');
      if (button) setGuide(button.dataset.guideSpec);
    });

    el.guideViewBtn.addEventListener('click', () => {
      setSpecimen(currentGuide);
      el.guideDialog.close();
      showToast(`${SPECIMENS[currentGuide].name} loaded`);
    });

    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => resizeCanvas());
      observer.observe(el.viewport);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAnimation();
      else if (state.specimen === 'pond') startAnimation();
    });
  }

  function initThumbnails() {
    document.querySelectorAll('[data-thumb]').forEach((canvas) => {
      Art.drawThumbnail(canvas, canvas.dataset.thumb);
    });
  }

  function init() {
    cacheElements();

    const params = new URLSearchParams(window.location.search);
    const requestedSpecimen = params.get('slide');
    const requestedObjective = Number(params.get('mag'));
    if (requestedSpecimen && SPECIMENS[requestedSpecimen]) {
      state.specimen = requestedSpecimen;
      state.stage = { ...SPECIMENS[requestedSpecimen].stage };
    }
    if (OBJECTIVES[requestedObjective]) state.objective = requestedObjective;
    if (params.get('labels') === '1') state.labels = true;
    el.labelsBtn.setAttribute('aria-pressed', String(state.labels));

    ctx = el.stageCanvas.getContext('2d');
    initThumbnails();
    bindEvents();
    applySpecimenUI();
    applyObjectiveUI();
    syncStageUI();
    updateOpticsUI();
    resizeCanvas();
    startAnimation();
    hintTimer = window.setTimeout(dismissHint, 8500);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => resizeCanvas());
    }
  }

  init();
})();
