// js/main.js
import { WIREFRAME as WIRE_BASE } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';

// Дополнительные файлы грузятся отдельно: если один сломан,
// остальной интерфейс работает, а причина видна в строке статуса.
const EXTRA_FILES = ['./shapes2.js', './shapes-extra.js'];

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

// ---------- Настройки (как в cube.ps1) ----------
const DEFAULTS = { zoom: 0.65, speed: 1.0, fps: 30, depthCull: true };
const SETTINGS = { ...DEFAULTS, shape: 'spikeball', showStatus: true, debug: true };
let dir = 1;
let paused = false;
let ax = 0, ay = 0;

// ---------- DOM ----------
const $screen = document.getElementById('screen');
const $probe = document.getElementById('probe');
const $select = document.getElementById('shapeSelect');
const $status = document.getElementById('status');

// ---------- Состояние ----------
let cellW = 8, cellH = 16, W = 80, H = 24;
let grid = [], zbuf = new Float64Array(0);
let curName = '', model = null, pstate = null, isParticle = false, lastError = '';

// ---------- Размер сетки по размеру окна ----------
function layout() {
  $probe.textContent = Array(10).fill('M'.repeat(100)).join('\n');
  const r = $probe.getBoundingClientRect();
  cellW = r.width / 100;
  cellH = r.height / 10;
  W = Math.max(20, Math.floor(innerWidth / cellW) - 1);
  H = Math.max(10, Math.floor(innerHeight / cellH) - (SETTINGS.showStatus ? 2 : 1));
  grid = new Array(W * H).fill(' ');
  zbuf = new Float64Array(W * H);
}

// ---------- Список фигур в выпадающем меню ----------
function buildSelect() {
  const g1 = document.createElement('optgroup');
  g1.label = 'Каркас';
  for (const n of WIRE_NAMES) g1.append(new Option(n, n));
  const g2 = document.createElement('optgroup');
  g2.label = 'Особые';
  for (const n of PARTICLE_NAMES) g2.append(new Option(n, n));
  $select.replaceChildren(g1, g2);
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

// ---------- Клавиши: физическая клавиша важнее раскладки ----------
const RU_TO_LAT = { 'я': 'z', 'ч': 'x', 'т': 'n', 'з': 'p', 'к': 'r', 'в': 'd' };

function keyOf(e) {
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3).toLowerCase();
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

// ---------- Каркасная отрисовка ----------
function plotWire(x, y, z, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const idx = y * W + x;
  if (!SETTINGS.depthCull) { grid[idx] = c; return; }
  if (z >= zbuf[idx]) { zbuf[idx] = z; grid[idx] = c; }
}

function drawLine(a, b) {
  let x0 = Math.round(a[0]), y0 = Math.round(a[1]);
  const x1 = Math.round(b[0]), y1 = Math.round(b[1]);
  const z0 = a[2], z1 = b[2];
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  const steps = Math.max(dx, -dy, 1);
  let err = dx + dy;
  let i = 0;
  for (;;) {
    const t = i / steps;
    const c = ((((x0 * 7 + y0 * 13) % 5) + 5) % 5) < 3 ? '0' : '1';
    plotWire(x0, y0, z0 + (z1 - z0) * t, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
    i++;
  }
}

function drawWire(cx, cy, scale) {
  const ca = Math.cos(ax), sa = Math.sin(ax);
  const cb = Math.cos(ay), sb = Math.sin(ay);
  const V = model.verts;
  const P = new Array(V.length);
  for (let i = 0; i < V.length; i++) {
    const [x, y, z] = V[i];
    const y1 = y * ca - z * sa;
    const z1 = y * sa + z * ca;
    const x2 = x * cb + z1 * sb;
    const z2 = -x * sb + z1 * cb;
    let d = z2 + 4.5;
    if (d < 0.2) d = 0.2;
    const inv = 1 / d;
    P[i] = [cx + x2 * scale * inv * 4, cy + y1 * scale * inv * 2, -d];
  }
  const E = model.edges;
  for (let k = 0; k < E.length; k += 2) {
    const a = P[E[k]], b = P[E[k + 1]];
    if (a && b) drawLine(a, b);
  }
}

// ---------- Кадр ----------
function render(dt) {
  if (!paused) {
    ax += 1.25 * SETTINGS.speed * dt * dir;
    ay += 1.75 * SETTINGS.speed * dt * dir;
  }
  grid.fill(' ');
  zbuf.fill(-Infinity);

  const scale = Math.min(W / 4.9, H / 2.45) * SETTINGS.zoom;
  const cx = W / 2, cy = H / 2;
  let info;

  if (isParticle) {
    if (pstate) {
      renderParticles(pstate, {
        cx, cy, scale,
        dt: paused ? 0 : dt,
        speed: SETTINGS.speed, dir,
        w: W, h: H, grid, zbuf
      });
    }
    info = 'particles';
  } else if (model) {
    drawWire(cx, cy, scale);
    info = `edges=${model.edges.length / 2}`;
  } else {
    info = 'error';
  }

  const rows = [];
  for (let y = 0; y < H; y++) rows.push(grid.slice(y * W, y * W + W).join(''));
  $screen.textContent = rows.join('\n');

  if (SETTINGS.showStatus) {
    const loadInfo = loadErrors.length ? 'LOAD ERROR: ' + loadErrors.join('; ') + ' | ' : '';
    $status.textContent = lastError
      ? loadInfo + 'ERROR: ' + lastError
      : loadInfo + `Shape: ${curName} | ${info} | Dir: ${dir > 0 ? '+' : '-'}${paused ? ' [PAUSED]' : ''} | FPS: ${SETTINGS.fps} | Speed: ${SETTINGS.speed.toFixed(2)} | Zoom: ${SETTINGS.zoom.toFixed(2)} | R=rev Space=pause D=depth N/P=next/prev ESC=reset`;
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
  $status.textContent = 'Загрузка фигур...';
  await loadExtras();
  WIRE_NAMES = Object.keys(WIREFRAME);
  ALL = [...WIRE_NAMES, ...PARTICLE_NAMES];
  buildSelect();
  layout();
  const hashMatch = location.hash.match(/shape=([^&]+)/);
  loadShape(hashMatch ? decodeURIComponent(hashMatch[1]) : SETTINGS.shape);
  window.addEventListener('resize', layout);
  requestAnimationFrame(frame);
}

boot();
