// js/main.js — вход: загрузка фигур, цикл кадров, ввод, панель, строка статуса.
import { WIREFRAME } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';
import {
  MODES, DRAWERS, DEFAULT_MODE, installStyles, createCanvas, clearCanvas,
  shadeParticles, applyTrail, toHTML, drawHD, drawHDParticles, setHDBlur,
} from './render.js';
import { installUI, createPanel, fillModes } from './ui.js';
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const EXTRA_FILES = [
  './shapes2.js',
  './shapes3.js',
  './shapes4.js',
  './shapes5.js',
  './shapes6.js',
  './shapes7.js',
  './shapes8.js',
  './shapes9.js',
  './shapes10.js',
  './shapes11.js',
  './shapes12.js',
  './shapes13.js',
  './shapes14.js',
  './shapes15.js',
  './shapes16.js',
  './shapes17.js',
  './shapes18.js',
  './shapes19.js',
  './shapes20.js',
  './shapes21.js',
  './shapes22.js',
  './shapes23.js',
  './shapes24.js',
  './shapes25.js',
  './shapes26.js',
  './shapes27.js',
  './shapes28.js',
  './shapes-extra.js',
];
const DEFAULTS = { zoom: 0.65, speed: 1.0, fps: 30, depthCull: true };
const SETTINGS = { ...DEFAULTS, shape: 'spikeball', debug: true };
const HD_K = 1.4; // в Макс. графике фигура крупнее, чем в символьных режимах
const ROT_PRESETS = {
  auto:   { label: 'Авто: X + Y',          x: 1.25, y: 1.75, z: 0 },
  y:      { label: 'Только Y',             x: 0,    y: 1.75, z: 0 },
  x:      { label: 'Только X (кувырок)',   x: 1.25, y: 0,    z: 0 },
  z:      { label: 'Только Z (плоскость)', x: 0,    y: 0,    z: 1.5 },
  all:    { label: 'Все три оси',          x: 0.9,  y: 1.3,  z: 0.7 },
  manual: { label: 'Вручную (мышь)',       x: 0,    y: 0,    z: 0 },
};
// Раскладка ЙЦУКЕН → латиница (на случай, если e.code недоступен)
const RU = {
  й: 'q', ц: 'w', у: 'e', к: 'r', е: 't', н: 'y', г: 'u', ш: 'i', щ: 'o', з: 'p',
  х: '[', ъ: ']', ф: 'a', ы: 's', в: 'd', а: 'f', п: 'g', р: 'h', о: 'j', л: 'k',
  д: 'l', ж: ';', э: "'", я: 'z', ч: 'x', с: 'c', м: 'v', и: 'b', т: 'n', ь: 'm',
  б: ',', ю: '.',
};
const CODE_KEYS = {
  Space: ' ', Equal: '=', Minus: '-', NumpadAdd: '+', NumpadSubtract: '-',
  BracketLeft: '[', BracketRight: ']', Escape: 'Escape',
  ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight',
};
const BLUR_TAGS = ['SELECT', 'INPUT', 'BUTTON'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const wrap = (a) => ((a % TAU) + TAU) % TAU;
// ---------- состояние ----------
const WIRE = new Map();
const LOAD_ERRORS = [];
let WIRE_NAMES = [];
let ALL = [];
const screenEl = document.getElementById('screen');
const probeEl = document.getElementById('probe');
const shapeSelect = document.getElementById('shapeSelect');
const statusEl = document.getElementById('status');
const hdEl = document.getElementById('hd');
const hdCtx = hdEl ? hdEl.getContext('2d') : null;
const rot = { ax: 0, ay: 0, az: 0 };
const vel = { x: 1.25, y: 1.75, z: 0 };
let preset = 'auto';
const flick = { x: 0, y: 0, lastMove: 0 };
let drag = null;
let modeIdx = 0;
let prevMode = 0;
let hdIdx = -1;
let hdOn = false;
let hdBroken = false;
let hdBlur = true;
let hdSlow = 0;
let hdW = 1;
let hdH = 1;
let dpr = 1;
let light = false;
let trailOn = false;
let panelOpen = true;
let paused = false;
let dir = 1;
let time = 0;
let fontPx = 14;
let last = 0;
let cv = null;
let W = 80;
let H = 24;
let cellW = 8;
let cellH = 16;
let model = null;
let pstate = null;
let isParticle = false;
let curName = '';
let lastError = '';
let renderErr = '';
let ui = null;
// ---------- загрузка фигур ----------
function addShapes(group, file) {
  for (const [name, fn] of Object.entries(group)) {
    if (typeof fn !== 'function') continue;
    if (WIRE.has(name) || PARTICLE_NAMES.includes(name)) {
      LOAD_ERRORS.push(`дубликат ${name} (${file})`);
      continue;
    }
    WIRE.set(name, fn);
  }
}
async function loadExtras() {
  for (const f of EXTRA_FILES) {
    try {
      const mod = await import(f);
      for (const val of Object.values(mod)) {
        if (val && typeof val === 'object' && !Array.isArray(val)) addShapes(val, f);
      }
    } catch (err) {
      LOAD_ERRORS.push(`${f}: ${err && err.message ? err.message : err}`);
      console.error(err);
    }
  }
}
function buildSelect() {
  shapeSelect.innerHTML = '';
  const addGroup = (label, names) => {
    const g = document.createElement('optgroup');
    g.label = label;
    for (const n of names) {
      const o = document.createElement('option');
      o.value = n;
      o.textContent = n;
      g.appendChild(o);
    }
    shapeSelect.appendChild(g);
  };
  addGroup('Каркас', WIRE_NAMES);
  addGroup('Особые', PARTICLE_NAMES);
}
function prepareModel(raw) {
  const src = raw && raw.verts ? raw.verts : [];
  if (!src.length) throw new Error('нет вершин');
  const V = src.map((p) => [Number(p[0]), Number(p[1]), Number(p[2])]);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of V) {
    for (let k = 0; k < 3; k++) {
      if (p[k] < min[k]) min[k] = p[k];
      if (p[k] > max[k]) max[k] = p[k];
    }
  }
  const c = [0, 1, 2].map((k) => (min[k] + max[k]) / 2);
  let R = 0;
  for (const p of V) {
    p[0] -= c[0];
    p[1] -= c[1];
    p[2] -= c[2];
    R = Math.max(R, Math.hypot(p[0], p[1], p[2]));
  }
  if (R > 0) {
    for (const p of V) {
      p[0] /= R;
      p[1] /= R;
      p[2] /= R;
    }
  }
  const rawE = raw.edges || [];
  const E = [];
  const add = (a, b) => {
    if (a >= 0 && b >= 0 && a < V.length && b < V.length) E.push([a, b]);
  };
  if (rawE.length && Array.isArray(rawE[0])) {
    for (const e of rawE) add(e[0], e[1]);
  } else {
    for (let i = 0; i + 1 < rawE.length; i += 2) add(rawE[i], rawE[i + 1]);
  }
  return { V, E };
}
function loadShape(name) {
  const target = ALL.includes(name) ? name : ALL[0];
  curName = target;
  isParticle = PARTICLE_NAMES.includes(target);
  lastError = '';
  model = null;
  pstate = null;
  try {
    if (isParticle) {
      pstate = createParticles(target, Math.random);
    } else {
      model = prepareModel(WIRE.get(target)());
    }
  } catch (err) {
    lastError = `ERROR: ${target}: ${err && err.message ? err.message : err}`;
    console.error(err);
    isParticle = false;
    pstate = null;
    model = null;
  }
  if (cv) cv.trail.fill(0);
  if (ui) fillModes(ui.modeSel, MODES, isParticle);
  if (SETTINGS.debug) {
    console.debug(`DEBUG: shape=${target}, nVerts=${model ? model.V.length : 0}, nEdges=${model ? model.E.length : 0}`);
  }
  try {
    history.replaceState(null, '', '#shape=' + encodeURIComponent(target));
  } catch (_) { /* file:// и т.п. — не критично */ }
  shapeSelect.value = target;
}
// ---------- размеры ----------
function layout() {
  probeEl.style.fontSize = fontPx + 'px';
  screenEl.style.fontSize = fontPx + 'px';
  probeEl.textContent = Array(10).fill('M'.repeat(100)).join('\n');
  const r = probeEl.getBoundingClientRect();
  cellW = r.width / 100 || cellW;
  cellH = r.height / 10 || cellH;
  W = Math.max(20, Math.floor(window.innerWidth / cellW) - 1);
  H = Math.max(10, Math.floor(window.innerHeight / cellH) - 2);
  cv = createCanvas(W, H);
  if (hdEl) {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    hdW = Math.max(1, Math.round(window.innerWidth * dpr));
    hdH = Math.max(1, Math.round(window.innerHeight * dpr));
    if (hdEl.width !== hdW) hdEl.width = hdW;
    if (hdEl.height !== hdH) hdEl.height = hdH;
  }
}
// ---------- отрисовка ----------
function render(dt) {
  clearCanvas(cv);
  const hd = !hdBroken && !!hdCtx && MODES[modeIdx].id === 'hd';
  if (hd !== hdOn) {
    hdOn = hd;
    hdEl.style.display = hd ? 'block' : 'none';
    if (hd) screenEl.textContent = '';
    hdSlow = 0;
  }
  const cx = W / 2;
  const cy = H / 2;
  const scale = Math.min(W / 4.9, H / 2.45) * SETTINGS.zoom;
  const spd = paused ? 0 : SETTINGS.speed;
  try {
    if (isParticle && pstate) {
      renderParticles(pstate, {
        cx, cy, scale, dt, speed: spd, dir, w: W, h: H,
        grid: cv.ch, zbuf: cv.z,
      });
      shadeParticles(cv);
      if (trailOn) applyTrail(cv);
      if (hdOn) drawHDParticles(hdCtx, hdW, hdH, cv, cellW * dpr, cellH * dpr, light);
    } else if (model) {
      if (hdOn) {
        drawHD(hdCtx, hdW, hdH, model, {
          ax: rot.ax, ay: rot.ay, az: rot.az,
          cx: hdW / 2, cy: hdH * 0.48,
          scale: Math.min(hdW, hdH) / 4.9 * SETTINGS.zoom * HD_K,
          depthCull: SETTINGS.depthCull,
          time,
        }, light);
      } else {
        const drawer = DRAWERS[MODES[modeIdx].id];
        drawer(cv, model, {
          ax: rot.ax, ay: rot.ay, az: rot.az,
          cx, cy, scale,
          depthCull: SETTINGS.depthCull,
          time,
        });
      }
    }
    renderErr = '';
  } catch (err) {
    renderErr = err && err.message ? err.message : String(err);
    console.error(err);
    if (hdOn) {
      // Макс. графика не пошла на этом браузере — возвращаемся к символам.
      hdBroken = true;
      hdOn = false;
      hdEl.style.display = 'none';
      modeIdx = prevMode;
    }
  }
  if (!hdOn) screenEl.innerHTML = toHTML(cv);
}
// ---------- статус и панель ----------
function buildStatus() {
  const modeLabel = isParticle
    ? 'Частицы' + (trailOn ? ' +след' : '') + (hdOn ? ' +HD' : '')
    : MODES[modeIdx].label;
  const info = isParticle
    ? 'particles'
    : (model ? `V:${model.V.length} E:${model.E.length}` : 'нет модели');
  const parts = [
    curName,
    info,
    `Mode: ${modeLabel}${isParticle ? '' : ` (${modeIdx + 1}/${MODES.length})`}`,
    `BG: ${light ? 'white' : 'black'}`,
    `Dir: ${dir > 0 ? '+' : '-'}${paused ? ' [PAUSED]' : ''}`,
    `FPS: ${SETTINGS.fps}`,
    `Speed: ${SETTINGS.speed.toFixed(2)}`,
    `Zoom: ${SETTINGS.zoom.toFixed(2)}`,
    `Font: ${fontPx}px`,
    'N/P M B T H [] R V Space D ESC',
  ];
  const pre = [];
  if (LOAD_ERRORS.length) pre.push('LOAD ERROR: ' + LOAD_ERRORS.join('; '));
  if (lastError) pre.push(lastError);
  if (renderErr) pre.push('render: ' + renderErr);
  return (pre.length ? pre.join(' | ') + ' | ' : '') + parts.join(' | ');
}
function setVal(el, v) {
  if (document.activeElement !== el && el.value !== v) el.value = v;
}
function syncUI() {
  if (!ui) return;
  setVal(ui.modeSel, isParticle ? 'particles' : 'm' + modeIdx);
  setVal(shapeSelect, curName);
  ui.btnBg.textContent = light ? 'Фон: белый' : 'Фон: тёмный';
  ui.btnTrail.textContent = trailOn ? 'След: вкл' : 'След: выкл';
  ui.btnTrail.disabled = !isParticle;
  setVal(ui.rotSel, preset);
  const sx = vel.x.toFixed(2);
  const sy = vel.y.toFixed(2);
  const sz = vel.z.toFixed(2);
  setVal(ui.sx.input, sx); ui.sx.out.textContent = sx;
  setVal(ui.sy.input, sy); ui.sy.out.textContent = sy;
  setVal(ui.sz.input, sz); ui.sz.out.textContent = sz;
  for (const k of ['ax', 'ay', 'az']) {
    const d = Math.round(wrap(rot[k]) / DEG) % 360;
    setVal(ui[k].input, String(d));
    ui[k].out.textContent = d + '°';
  }
  const zs = SETTINGS.zoom.toFixed(2);
  setVal(ui.zoom.input, zs); ui.zoom.out.textContent = zs;
  const ss = SETTINGS.speed.toFixed(2);
  setVal(ui.speed.input, ss); ui.speed.out.textContent = ss;
  setVal(ui.font.input, String(fontPx)); ui.font.out.textContent = fontPx + 'px';
  ui.body.classList.toggle('collapsed', !panelOpen);
  ui.btnToggle.textContent = panelOpen ? '▾' : '▸';
  ui.hint.textContent = isParticle
    ? (hdOn
      ? 'Особая фигура в режиме Макс. графика. M — сменить режим'
      : 'Особая фигура: вращение не применяется, след — кнопка T')
    : MODES[modeIdx].hint;
}
// ---------- действия ----------
function applyPreset(id) {
  const p = ROT_PRESETS[id];
  if (!p) return;
  preset = id;
  vel.x = p.x;
  vel.y = p.y;
  vel.z = p.z;
}
function setZoom(v) {
  SETTINGS.zoom = clamp(v, 0.15, 1.8);
}
function setFont(v) {
  fontPx = clamp(Math.round(v), 8, 22);
  layout();
}
function setLight(v) {
  light = v;
  document.documentElement.classList.toggle('light', light);
}
function resetAngles() {
  rot.ax = 0;
  rot.ay = 0;
  rot.az = 0;
  flick.x = 0;
  flick.y = 0;
}
function resetView() {
  SETTINGS.zoom = DEFAULTS.zoom;
  SETTINGS.speed = DEFAULTS.speed;
  SETTINGS.fps = DEFAULTS.fps;
  SETTINGS.depthCull = DEFAULTS.depthCull;
  dir = 1;
}
function nudgeVel(axis, d) {
  vel[axis] = clamp(vel[axis] + d, -4, 4);
  preset = 'custom';
}
function cycleShape(step) {
  const idx = ALL.indexOf(curName);
  const next = ALL[(idx + step + ALL.length) % ALL.length];
  loadShape(next);
}
// ---------- клавиатура ----------
function keyOf(e) {
  const c = e.code || '';
  if (/^Key[A-Z]$/.test(c)) return c.slice(3).toLowerCase();
  if (/^(Digit|Numpad)[0-9]$/.test(c)) return c.slice(-1);
  if (Object.prototype.hasOwnProperty.call(CODE_KEYS, c)) return CODE_KEYS[c];
  const k = e.key || '';
  const low = k.length === 1 ? k.toLowerCase() : k;
  return RU[low] || low;
}
function handleKey(k) {
  switch (k) {
    case 'ArrowUp': case '+': case '=':
      SETTINGS.fps = Math.min(120, SETTINGS.fps + 5);
      return true;
    case 'ArrowDown': case '-': case '_':
      SETTINGS.fps = Math.max(1, SETTINGS.fps - 5);
      return true;
    case 'ArrowRight':
      SETTINGS.speed = Math.min(5, SETTINGS.speed * 1.15);
      return true;
    case 'ArrowLeft':
      SETTINGS.speed = Math.max(0.1, SETTINGS.speed / 1.15);
      return true;
    case 'z': setZoom(SETTINGS.zoom * 0.9); return true;
    case 'x': setZoom(SETTINGS.zoom * 1.1); return true;
    case 'd': SETTINGS.depthCull = !SETTINGS.depthCull; return true;
    case 'r': dir = -dir; return true;
    case ' ': paused = !paused; return true;
    case 'n': cycleShape(1); return true;
    case 'p': cycleShape(-1); return true;
    case 'm': modeIdx = (modeIdx + 1) % MODES.length; return true;
    case 'b': setLight(!light); return true;
    case 't': trailOn = !trailOn; return true;
    case 'h': panelOpen = !panelOpen; return true;
    case '[': setFont(fontPx - 1); return true;
    case ']': setFont(fontPx + 1); return true;
    case 'Escape': resetView(); return true;
    case 'q': nudgeVel('z', -0.25); return true;
    case 'e': nudgeVel('z', 0.25); return true;
    case 'w': nudgeVel('x', 0.25); return true;
    case 's': nudgeVel('x', -0.25); return true;
    case 'g': nudgeVel('y', 0.25); return true;
    case 'f': nudgeVel('y', -0.25); return true;
    case 'c': resetAngles(); return true;
    case 'v':
      if (hdIdx >= 0 && hdCtx && !hdBroken) {
        if (modeIdx === hdIdx) modeIdx = prevMode;
        else { prevMode = modeIdx; modeIdx = hdIdx; }
      }
      return true;
    default: break;
  }
  if (/^[1-9]$/.test(k)) {
    const i = Number(k) - 1;
    if (i < MODES.length) modeIdx = i;
    return true;
  }
  if (k === '0') {
    if (9 < MODES.length) modeIdx = 9;
    return true;
  }
  return false;
}
function bindKeys() {
  window.addEventListener('keydown', (e) => {
    const k = keyOf(e);
    if (k === 'Tab') return;
    const t = e.target;
    if (t && BLUR_TAGS.includes(t.tagName)) t.blur();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (handleKey(k)) e.preventDefault();
  });
}
// ---------- мышь ----------
function bindMouse() {
  screenEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    drag = { x: e.clientX, y: e.clientY };
    flick.x = 0;
    flick.y = 0;
    flick.lastMove = performance.now();
    try { screenEl.setPointerCapture(e.pointerId); } catch (_) { /* не критично */ }
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now();
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    const ry = dx * 0.008;
    const rx = dy * 0.008;
    rot.ay += ry;
    rot.ax += rx;
    const dtm = Math.max(0.008, (now - flick.lastMove) / 1000);
    flick.y = clamp(flick.y * 0.5 + (ry / dtm) * 0.5, -10, 10);
    flick.x = clamp(flick.x * 0.5 + (rx / dtm) * 0.5, -10, 10);
    flick.lastMove = now;
  });
  const endDrag = () => {
    if (!drag) return;
    drag = null;
    if (performance.now() - flick.lastMove > 120) {
      flick.x = 0;
      flick.y = 0;
    }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  screenEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    setZoom(SETTINGS.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
  }, { passive: false });
}
// ---------- панель ----------
function bindPanel() {
  const blurOnChange = (el) => el.addEventListener('change', () => el.blur());
  ui.btnToggle.addEventListener('click', () => { panelOpen = !panelOpen; });
  shapeSelect.addEventListener('change', (e) => {
    loadShape(e.target.value);
    e.target.blur();
  });
  ui.modeSel.addEventListener('change', (e) => {
    const v = e.target.value;
    if (/^m\d+$/.test(v)) modeIdx = Math.min(MODES.length - 1, Number(v.slice(1)));
    e.target.blur();
  });
  blurOnChange(ui.modeSel);
  ui.rotSel.addEventListener('change', (e) => {
    const v = e.target.value;
    if (ROT_PRESETS[v]) applyPreset(v);
    else preset = 'custom';
    e.target.blur();
  });
  for (const k of ['sx', 'sy', 'sz']) {
    const axis = k[1];
    ui[k].input.addEventListener('input', () => {
      vel[axis] = parseFloat(ui[k].input.value);
      preset = 'custom';
    });
    blurOnChange(ui[k].input);
  }
  for (const k of ['ax', 'ay', 'az']) {
    ui[k].input.addEventListener('input', () => {
      rot[k] = parseFloat(ui[k].input.value) * DEG;
    });
    blurOnChange(ui[k].input);
  }
  ui.btnResetRot.addEventListener('click', resetAngles);
  ui.zoom.input.addEventListener('input', () => setZoom(parseFloat(ui.zoom.input.value)));
  blurOnChange(ui.zoom.input);
  ui.speed.input.addEventListener('input', () => {
    SETTINGS.speed = parseFloat(ui.speed.input.value);
  });
  blurOnChange(ui.speed.input);
  ui.font.input.addEventListener('input', () => setFont(parseFloat(ui.font.input.value)));
  blurOnChange(ui.font.input);
  ui.btnBg.addEventListener('click', () => setLight(!light));
  ui.btnTrail.addEventListener('click', () => {
    if (isParticle) trailOn = !trailOn;
  });
}
// ---------- кадр ----------
function frame(now) {
  requestAnimationFrame(frame);
  if (!cv) return;
  if (now - last < 1000 / SETTINGS.fps) return;
  const elapsed = last ? now - last : 1000 / SETTINGS.fps;
  last = now;
  const dt = Math.min(0.1, elapsed / 1000);
  if (!paused) {
    rot.ax += vel.x * SETTINGS.speed * dt * dir;
    rot.ay += vel.y * SETTINGS.speed * dt * dir;
    rot.az += vel.z * SETTINGS.speed * dt * dir;
    time += dt * SETTINGS.speed;
  }
  if (!drag && (flick.x || flick.y)) {
    rot.ax += flick.x * dt;
    rot.ay += flick.y * dt;
    const k = Math.pow(0.08, dt);
    flick.x *= k;
    flick.y *= k;
    if (Math.abs(flick.x) < 1e-4) flick.x = 0;
    if (Math.abs(flick.y) < 1e-4) flick.y = 0;
  }
  rot.ax = wrap(rot.ax);
  rot.ay = wrap(rot.ay);
  rot.az = wrap(rot.az);
  render(dt);
  // Если кадры в Макс. графике идут медленно, упрощаем свечение.
  if (hdOn && hdBlur && SETTINGS.fps >= 20 && elapsed < 500) {
    hdSlow = elapsed > 90 ? hdSlow + 1 : 0;
    if (hdSlow >= 8) {
      hdBlur = false;
      setHDBlur(false);
    }
  }
  statusEl.textContent = buildStatus();
  syncUI();
}
// ---------- запуск ----------
async function boot() {
  installStyles();
  installUI();
  statusEl.textContent = 'Загрузка фигур...';
  addShapes(WIREFRAME, 'shapes.js');
  await loadExtras();
  WIRE_NAMES = [...WIRE.keys()];
  ALL = [...WIRE_NAMES, ...PARTICLE_NAMES];
  const idx = MODES.findIndex((m) => m.id === DEFAULT_MODE);
  modeIdx = idx >= 0 ? idx : 0;
  prevMode = modeIdx;
  hdIdx = MODES.findIndex((m) => m.id === 'hd');
  buildSelect();
  ui = createPanel(shapeSelect, MODES, ROT_PRESETS);
  bindPanel();
  bindKeys();
  bindMouse();
  layout();
  setLight(false);
  const m = /shape=([^&]+)/.exec(location.hash);
  loadShape(m ? decodeURIComponent(m[1]) : SETTINGS.shape);
  window.addEventListener('resize', () => layout());
  syncUI();
  last = 0;
  requestAnimationFrame(frame);
}
boot().catch((err) => {
  console.error(err);
  statusEl.textContent = 'BOOT ERROR: ' + (err && err.message ? err.message : err);
});
