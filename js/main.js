// js/main.js
import { WIREFRAME as WIRE_BASE } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';
import {
  MODES, installStyles, createCanvas, clearCanvas,
  drawWire, drawShade, drawShadow, drawDots, drawGlow, drawDensity,
  shadeParticles, applyTrail, toHTML
} from './render.js';

// Файлы с фигурами. Каждый грузится отдельно: сломанный не ломает остальные.
const EXTRA_FILES = ['./shapes2.js', './shapes3.js', './shapes4.js', './shapes-extra.js'];

// ---------- Каркасные фигуры ----------
const WIREFRAME = {};
const loadErrors = [];
let WIRE_NAMES = [];
let ALL = [];

function addShapes(src, label) {
  for (const [name, fn] of Object.entries(src)) {
    if (typeof fn !== 'function') continue;
    if (name in WIREFRAME) {
      loadErrors.push(`дубликат ${name} (${label})`);
      continue;
    }
    WIREFRAME[name] = fn;
  }
}

addShapes(WIRE_BASE, 'shapes.js');

async function loadExtras() {
  for (const file of EXTRA_FILES) {
    try {
      const mod = await import(file);
      for (const key of Object.keys(mod)) {
        if (typeof mod[key] === 'object' && mod[key] !== null) addShapes(mod[key], file);
      }
    } catch (err) {
      loadErrors.push(`${file}: ${err.message}`);
      console.error('Не загрузился файл', file, err);
    }
  }
}

// ---------- Настройки ----------
const DEFAULTS = { zoom: 0.65, speed: 1.0, fps: 30, depthCull: true };
const SETTINGS = { ...DEFAULTS, shape: 'spikeball', showStatus: true, debug: true };
let dir = 1;
let paused = false;
let ax = 0, ay = 0;
let modeIdx = 0;
let light = false;
let trailOn = true;

// ---------- DOM ----------
const $screen = document.getElementById('screen');
const $probe = document.getElementById('probe');
const $select = document.getElementById('shapeSelect');
const $status = document.getElementById('status');
let $btnMode, $btnBg, $btnTrail;

// ---------- Состояние ----------
let cellW = 8, cellH = 16, W = 80, H = 24;
let cv = createCanvas(W, H);
let curName = '', model = null, pstate = null, isParticle = false, lastError = '';

// ---------- Размер сетки по размеру окна ----------
function layout() {
  $probe.textContent = Array(10).fill('M'.repeat(100)).join('\n');
  const r = $probe.getBoundingClientRect();
  cellW = r.width / 100;
  cellH = r.height / 10;
  W = Math.max(20, Math.floor(innerWidth / cellW) - 1);
  H = Math.max(10, Math.floor(innerHeight / cellH) - (SETTINGS.showStatus ? 2 : 1));
  cv = createCanvas(W, H);
}

// ---------- Список фигур ----------
function buildSelect() {
  const g1 = document.createElement('optgroup');
  g1.label = 'Каркас';
  for (const n of WIRE_NAMES) g1.append(new Option(n, n));
  const g2 = document.createElement('optgroup');
  g2.label = 'Особые';
  for (const n of PARTICLE_NAMES) g2.append(new Option(n, n));
  $select.replaceChildren(g1, g2);
}

// ---------- Кнопки ----------
function mkButton(action) {
  const b = document.createElement('button');
  b.type = 'button';
  // Не даём кнопке забрать фокус: иначе Space нажмёт её вместо паузы
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.addEventListener('click', action);
  return b;
}

function buildTools() {
  const tools = document.createElement('div');
  tools.id = 'tools';
  $btnMode = mkButton(cycleMode);
  $btnBg = mkButton(toggleBg);
  $btnTrail = mkButton(toggleTrail);
  tools.append($btnMode, $btnBg, $btnTrail);
  document.body.append(tools);
}

function updateTools() {
  $btnMode.textContent = `Режим: ${isParticle ? 'Частицы' : MODES[modeIdx].label}`;
  $btnBg.textContent = `Фон: ${light ? 'белый' : 'чёрный'}`;
  $btnTrail.textContent = `След: ${trailOn ? 'вкл' : 'выкл'}`;
  $btnMode.disabled = isParticle;
  $btnTrail.disabled = !isParticle;
}

// ---------- Рёбра: плоский [a,b,a,b] или вложенный [[a,b],...] ----------
function flatEdges(e) {
  return e.length && Array.isArray(e[0]) ? e.flat() : e.slice();
}

// ---------- Нормализация модели: центр в 0, радиус 1 ----------
function prepareModel(raw) {
  const verts = raw.verts.map(v => [v[0], v[1], v[2]]);
  const mn = [Infinity, Infinity, Infinity];
  const mx = [-Infinity, -Infinity, -Infinity];
  for (const v of verts)
    for (let k = 0; k < 3; k++) {
      if (v[k] < mn[k]) mn[k] = v[k];
      if (v[k] > mx[k]) mx[k] = v[k];
    }
  const c = [0, 1, 2].map(k => (mn[k] + mx[k]) / 2);
  let R = 0;
  for (const v of verts) {
    v[0] -= c[0]; v[1] -= c[1]; v[2] -= c[2];
    R = Math.max(R, Math.hypot(v[0], v[1], v[2]));
  }
  if (R > 0) for (const v of verts) { v[0] /= R; v[1] /= R; v[2] /= R; }
  return { verts, edges: flatEdges(raw.edges) };
}

// ---------- Загрузка фигуры ----------
function loadShape(name) {
  if (!ALL.includes(name)) name = ALL[0];
  curName = name;
  SETTINGS.shape = name;
  isParticle = PARTICLE_NAMES.includes(name);
  model = null;
  pstate = null;
  lastError = '';
  cv.trail.fill(0);
  try {
    if (isParticle) {
      pstate = createParticles(name, Math.random);
    } else {
      model = prepareModel(WIREFRAME[name]());
      if (SETTINGS.debug) {
        console.debug(`DEBUG: shape=${name}, nVerts=${model.verts.length}, E.Length=${model.edges.length}, nEdges=${model.edges.length / 2}`);
      }
    }
  } catch (err) {
    lastError = `${name}: ${err.message}`;
    console.error(err);
  }
  $select.value = name;
  try { history.replaceState(null, '', '#shape=' + name); } catch (e) { /* file:// */ }
}

function shiftShape(step) {
  if (!ALL.length) return;
  const i = ALL.indexOf(curName);
  loadShape(ALL[(i + step + ALL.length) % ALL.length]);
}

function resetSettings() {
  SETTINGS.zoom = DEFAULTS.zoom;
  SETTINGS.speed = DEFAULTS.speed;
  SETTINGS.fps = DEFAULTS.fps;
  SETTINGS.depthCull = DEFAULTS.depthCull;
  dir = 1;
}

// ---------- Действия (клавиши и кнопки используют одни и те же) ----------
function cycleMode() {
  modeIdx = (modeIdx + 1) % MODES.length;
}

function toggleBg() {
  light = !light;
  document.documentElement.classList.toggle('light', light);
}

function toggleTrail() {
  trailOn = !trailOn;
  if (!trailOn) cv.trail.fill(0);
}

// ---------- Клавиши: физическая клавиша важнее раскладки ----------
const RU_TO_LAT = { 'я': 'z', 'ч': 'x', 'т': 'n', 'з': 'p', 'к': 'r', 'в': 'd', 'ь': 'm', 'и': 'b', 'е': 't' };

function keyOf(e) {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();
  if (/^Digit[0-9]$/.test(e.code)) return e.code.slice(5);
  const k = (e.key || '').toLowerCase();
  return RU_TO_LAT[k] ?? k;
}

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement === $select) $select.blur();

  const k = keyOf(e);
  let handled = true;
  switch (k) {
    case 'arrowup': case '+': case '=':
      SETTINGS.fps = Math.min(120, SETTINGS.fps + 5); break;
    case 'arrowdown': case '-': case '_':
      SETTINGS.fps = Math.max(1, SETTINGS.fps - 5); break;
    case 'arrowright':
      SETTINGS.speed = Math.min(5.0, SETTINGS.speed * 1.15); break;
    case 'arrowleft':
      SETTINGS.speed = Math.max(0.1, SETTINGS.speed / 1.15); break;
    case 'z':
      SETTINGS.zoom = Math.max(0.15, SETTINGS.zoom * 0.9); break;
    case 'x':
      SETTINGS.zoom = Math.min(1.8, SETTINGS.zoom * 1.1); break;
    case 'd':
      SETTINGS.depthCull = !SETTINGS.depthCull; break;
    case 'r':
      dir = -dir; break;
    case ' ':
      paused = !paused; break;
    case 'n':
      shiftShape(1); break;
    case 'p':
      shiftShape(-1); break;
    case 'm':
      cycleMode(); break;
    case 'b':
      toggleBg(); break;
    case 't':
      toggleTrail(); break;
    case '1': case '2': case '3': case '4': case '5': case '6':
      if (+k <= MODES.length) modeIdx = +k - 1;
      else handled = false;
      break;
    case 'escape':
      resetSettings(); break;
    default:
      handled = false;
  }
  if (handled) e.preventDefault();
}, true);

$select.addEventListener('change', () => {
  loadShape($select.value);
  $select.blur();
});

// ---------- Кадр ----------
function render(dt) {
  if (!paused) {
    ax += 1.25 * SETTINGS.speed * dt * dir;
    ay += 1.75 * SETTINGS.speed * dt * dir;
  }
  clearCanvas(cv);

  const scale = Math.min(W / 4.9, H / 2.45) * SETTINGS.zoom;
  const cx = W / 2, cy = H / 2;
  let info, modeLabel;

  if (isParticle) {
    if (pstate) {
      renderParticles(pstate, {
        cx, cy, scale,
        dt: paused ? 0 : dt,
        speed: SETTINGS.speed, dir,
        w: W, h: H, grid: cv.ch, zbuf: cv.z
      });
    }
    shadeParticles(cv);
    if (trailOn) applyTrail(cv);
    info = 'particles';
    modeLabel = 'Частицы' + (trailOn ? ' +след' : '');
  } else if (model) {
    const view = { ax, ay, cx, cy, scale, depthCull: SETTINGS.depthCull };
    const id = MODES[modeIdx].id;
    if (id === 'shade') drawShade(cv, model, view);
    else if (id === 'shadow') { drawShadow(cv, model, view); drawWire(cv, model, view); }
    else if (id === 'dots') drawDots(cv, model, view);
    else if (id === 'glow') drawGlow(cv, model, view);
    else if (id === 'density') drawDensity(cv, model, view);
    else drawWire(cv, model, view);
    info = `edges=${model.edges.length / 2}`;
    modeLabel = `${MODES[modeIdx].label} (${modeIdx + 1}/${MODES.length})`;
  } else {
    info = 'error';
    modeLabel = '-';
  }

  $screen.innerHTML = toHTML(cv);
  updateTools();

  if (SETTINGS.showStatus) {
    const loadInfo = loadErrors.length ? 'LOAD ERROR: ' + loadErrors.join('; ') + ' | ' : '';
    $status.textContent = lastError
      ? loadInfo + 'ERROR: ' + lastError
      : loadInfo + `Shape: ${curName} | ${info} | Mode: ${modeLabel} | BG: ${light ? 'white' : 'black'} | Dir: ${dir > 0 ? '+' : '-'}${paused ? ' [PAUSED]' : ''} | FPS: ${SETTINGS.fps} | Speed: ${SETTINGS.speed.toFixed(2)} | Zoom: ${SETTINGS.zoom.toFixed(2)} | M/1-6=mode B=bg T=trail R=rev Space=pause D=depth N/P=next/prev ESC=reset`;
  }
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / SETTINGS.fps) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  try {
    render(dt);
  } catch (err) {
    lastError = 'render: ' + err.message;
    console.error(err);
  }
}

// ---------- Старт ----------
async function boot() {
  installStyles();
  $status.textContent = 'Загрузка фигур...';
  await loadExtras();
  WIRE_NAMES = Object.keys(WIREFRAME);
  ALL = [...WIRE_NAMES, ...PARTICLE_NAMES];
  buildSelect();
  buildTools();
  layout();
  const hashMatch = location.hash.match(/shape=([^&]+)/);
  loadShape(hashMatch ? decodeURIComponent(hashMatch[1]) : SETTINGS.shape);
  window.addEventListener('resize', layout);
  requestAnimationFrame(frame);
}

boot();
