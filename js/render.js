// js/render.js
// Режимы отрисовки, палитры и эффекты. Геометрия фигур сюда не входит.

export const MODES = [
  { id: 'wire', label: 'Каркас' },
  { id: 'shade', label: 'Глубина' },
  { id: 'shadow', label: 'Тень' },
  { id: 'dots', label: 'Вершины' },
  { id: 'glow', label: 'Свечение' },
  { id: 'density', label: 'Плотность' },
];

const DEPTH = -1;                 // служебное значение: уровень берётся из глубины
const FLOOR_Y = -1.25;
const LIGHT_X = 0.35;
const LIGHT_Z = 0.2;
const RING = Array.from({ length: 72 }, (_, k) => {
  const t = (Math.PI * 2 * k) / 72;
  return [1.6 * Math.cos(t), FLOOR_Y, 1.6 * Math.sin(t)];
});
const DOT_CHARS = ['.', '.', ':', 'o', 'o', 'O', '@'];   // уровни 2..8
const DENS_CHARS = [' ', '.', ':', '+', '*', '#', '@']; // число попаданий 0..6+

// Палитры: уровень 1 — тень, 8 — самое близкое
const PAL_DARK = ['#3a3a3a', '#555', '#6b6b6b', '#8a8a8a', '#aaa', '#c4c4c4', '#e0e0e0', '#fff'];
const PAL_LIGHT = ['#bdbdbd', '#b0b0b0', '#a0a0a0', '#888', '#6e6e6e', '#555', '#333', '#000'];

// ---------- Стили ----------
export function installStyles() {
  const rules = [
    'html, body { background: #000; }',
    'html.light, html.light body { background: #fff !important; }',
    '#screen { color: #cccccc; }',
    'html.light #screen { color: #111 !important; }',
    'html.light #status { color: #333 !important; background: #fff !important; }',
    'html.light #shapeSelect { background: #fff; color: #111; border: 1px solid #999; }',
    ...PAL_DARK.map((c, i) => `#screen .c${i + 1} { color: ${c}; }`),
    ...PAL_LIGHT.map((c, i) => `html.light #screen .c${i + 1} { color: ${c}; }`),
    '#tools { position: fixed; top: 40px; right: 10px; z-index: 10; display: flex; flex-direction: column; gap: 4px; }',
    '#tools button { font: 12px Consolas, "Courier New", monospace; background: #111; color: #bbb; border: 1px solid #444; padding: 3px 8px; cursor: pointer; opacity: 0.75; }',
    '#tools button:hover { opacity: 1; }',
    '#tools button:disabled { opacity: 0.35; cursor: default; }',
    'html.light #tools button { background: #f2f2f2; color: #222; border-color: #999; }',
  ];
  const st = document.createElement('style');
  st.textContent = rules.join('\n');
  document.head.append(st);
}

// ---------- Холст ----------
export function createCanvas(W, H) {
  return {
    W, H,
    ch: new Array(W * H).fill(' '),
    lv: new Uint8Array(W * H),
    z: new Float64Array(W * H),
    hits: new Uint16Array(W * H),
    trail: new Float32Array(W * H),
  };
}

// trail очищается отдельно, поэтому след переживает кадры
export function clearCanvas(cv) {
  cv.ch.fill(' ');
  cv.lv.fill(0);
  cv.z.fill(-Infinity);
  cv.hits.fill(0);
}

// ---------- Вспомогательное ----------
function checker(x, y) {
  return ((((x * 7 + y * 13) % 5) + 5) % 5) < 3 ? '0' : '1';
}

function lineChar(dx, dy) {
  const ax = Math.abs(dx), ay = Math.abs(dy);
  if (ax === 0 && ay === 0) return '*';
  if (ay * 2 < ax) return '-';
  if (ax * 2 < ay) return '|';
  return dx * dy > 0 ? '\\' : '/';
}

// z = -d: около 3.5 — близко, около 5.5 — далеко. Результат 2..8
function depthLevel(z) {
  const n = Math.min(1, Math.max(0, (5.5 + z) / 2));
  return 2 + Math.min(6, Math.floor(n * 7));
}

function plot(cv, x, y, z, c, lvl, zTest) {
  if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
  const i = y * cv.W + x;
  if (zTest) {
    if (z < cv.z[i]) return;
    cv.z[i] = z;
  }
  cv.ch[i] = c;
  cv.lv[i] = lvl === DEPTH ? depthLevel(z) : lvl;
}

// Обход отрезка по клеткам. fn(x, y, z) вызывается для каждой клетки
function walk(a, b, fn) {
  if (!Number.isFinite(a[0] + a[1] + b[0] + b[1])) return;
  let x0 = Math.round(a[0]), y0 = Math.round(a[1]);
  const x1 = Math.round(b[0]), y1 = Math.round(b[1]);
  const z0 = a[2], z1 = b[2];
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  const steps = Math.max(dx, -dy, 1);
  let err = dx + dy;
  for (let i = 0; ; i++) {
    const t = i / steps;
    fn(x0, y0, z0 + (z1 - z0) * t);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Проекция: тот же поворот и перспектива, что раньше
function project(verts, v) {
  const ca = Math.cos(v.ax), sa = Math.sin(v.ax);
  const cb = Math.cos(v.ay), sb = Math.sin(v.ay);
  const out = new Array(verts.length);
  for (let i = 0; i < verts.length; i++) {
    const [x, y, z] = verts[i];
    const y1 = y * ca - z * sa;
    const z1 = y * sa + z * ca;
    const x2 = x * cb + z1 * sb;
    const z2 = -x * sb + z1 * cb;
    let d = z2 + 4.5;
    if (d < 0.2) d = 0.2;
    const inv = 1 / d;
    out[i] = [v.cx + x2 * v.scale * inv * 4, v.cy + y1 * v.scale * inv * 2, -d];
  }
  return out;
}

function forEachEdge(E, P, fn) {
  for (let k = 0; k < E.length; k += 2) {
    const a = P[E[k]], b = P[E[k + 1]];
    if (a && b) fn(a, b);
  }
}

// Тень: каждая точка проецируется на пол от источника света
function shadowVerts(verts) {
  return verts.map(([x, y, z]) => {
    const h = y - FLOOR_Y;
    return [x + LIGHT_X * h, FLOOR_Y, z + LIGHT_Z * h];
  });
}

// ---------- Режимы каркаса ----------

// Каркас: шахматка 0/1 и z-буфер
export function drawWire(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => plot(cv, x, y, z, checker(x, y), 0, v.depthCull)));
}

// Глубина: символы по направлению линии, цвет по глубине
export function drawShade(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) => {
    const c = lineChar(Math.round(b[0]) - Math.round(a[0]), Math.round(b[1]) - Math.round(a[1]));
    walk(a, b, (x, y, z) => plot(cv, x, y, z, c, DEPTH, true));
  });
}

// Тень: пол и тень точками, каркас рисуется отдельно поверх
export function drawShadow(cv, model, v) {
  const F = project(RING, v);
  for (let k = 0; k < RING.length; k++) {
    walk(F[k], F[(k + 1) % RING.length], (x, y) => plot(cv, x, y, -9, '.', 1, false));
  }
  const S = project(shadowVerts(model.verts), v);
  forEachEdge(model.edges, S, (a, b) =>
    walk(a, b, (x, y) => plot(cv, x, y, -9, '.', 1, false)));
}

// Вершины: символ и цвет по глубине
export function drawDots(cv, model, v) {
  const P = project(model.verts, v);
  for (const p of P) {
    if (!p) continue;
    const lvl = depthLevel(p[2]);
    plot(cv, Math.round(p[0]), Math.round(p[1]), p[2], DOT_CHARS[lvl - 2], lvl, true);
  }
}

// Свечение: каркас плюс слабый ореол вокруг линий
export function drawGlow(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => plot(cv, x, y, z, checker(x, y), DEPTH, v.depthCull)));
  const src = cv.ch.slice();
  for (let y = 0; y < cv.H; y++)
    for (let x = 0; x < cv.W; x++) {
      if (src[y * cv.W + x] === ' ') continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= cv.W || ny >= cv.H) continue;
        const j = ny * cv.W + nx;
        if (src[j] === ' ' && cv.ch[j] === ' ') { cv.ch[j] = '.'; cv.lv[j] = 1; }
      }
    }
}

// Плотность: сколько линий проходит через клетку
export function drawDensity(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y) => {
      if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
      const i = y * cv.W + x;
      if (cv.hits[i] < 65535) cv.hits[i]++;
    }));
  for (let i = 0; i < cv.hits.length; i++) {
    const n = cv.hits[i];
    if (!n) continue;
    cv.ch[i] = DENS_CHARS[Math.min(n, 6)];
    cv.lv[i] = Math.min(8, 1 + n);
  }
}

// ---------- Эффекты для частиц ----------

// Цвет по относительной глубине: ближние частицы ярче
export function shadeParticles(cv) {
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] === ' ' || cv.z[i] === -Infinity) continue;
    if (cv.z[i] < mn) mn = cv.z[i];
    if (cv.z[i] > mx) mx = cv.z[i];
  }
  const span = mx - mn;
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] === ' ') continue;
    const z = cv.z[i];
    cv.lv[i] = z !== -Infinity && span > 1e-9
      ? 2 + Math.round((z - mn) / span * 6)
      : 5;
  }
}

// След: клетка, где была частица, гаснет за несколько кадров
export function applyTrail(cv) {
  const tr = cv.trail;
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] !== ' ') { tr[i] = 1; continue; }
    const t = tr[i];
    if (t > 0.12) {
      cv.ch[i] = '.';
      cv.lv[i] = t > 0.5 ? 2 : 1;
      tr[i] = t * 0.82;
    } else {
      tr[i] = 0;
    }
  }
}

// ---------- Вывод ----------
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

function flush(text, lv) {
  if (!text) return '';
  const t = text.replace(/[&<>]/g, (m) => ESC[m]);
  return lv ? `<span class="c${lv}">${t}</span>` : t;
}

export function toHTML(cv) {
  const rows = [];
  for (let y = 0; y < cv.H; y++) {
    let html = '', run = '', runLv = cv.lv[y * cv.W];
    for (let x = 0; x < cv.W; x++) {
      const i = y * cv.W + x;
      if (cv.lv[i] !== runLv) {
        html += flush(run, runLv);
        run = '';
        runLv = cv.lv[i];
      }
      run += cv.ch[i];
    }
    rows.push(html + flush(run, runLv));
  }
  return rows.join('\n');
}
