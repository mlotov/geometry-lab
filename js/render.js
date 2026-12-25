// js/render.js
// Режимы отрисовки, палитры и эффекты. Геометрия фигур сюда не входит.

export const MODES = [
  { id: 'wire', label: 'Каркас', hint: 'Линии шахматкой 0/1 с z-буфером' },
  { id: 'shade', label: 'Глубина', hint: 'Символы по направлению линии, цвет по глубине' },
  { id: 'shadow', label: 'Тень', hint: 'Тень на полу от источника света' },
  { id: 'dots', label: 'Вершины', hint: 'Только вершины, символ и цвет по глубине' },
  { id: 'glow', label: 'Свечение', hint: 'Каркас с ореолом вокруг линий' },
  { id: 'density', label: 'Плотность', hint: 'Ярче там, где проходит больше линий' },
  { id: 'pulse', label: 'Пульс', hint: 'Волна яркости бежит по глубине' },
  { id: 'fog', label: 'Туман', hint: 'Дальние части растворяются' },
  { id: 'bold', label: 'Жирный', hint: 'Линии толщиной в две клетки' },
  { id: 'dashed', label: 'Пунктир', hint: 'Прерывистые линии' },
  { id: 'rainbow', label: 'Радуга', hint: 'Цвет по номеру ребра' },
  { id: 'xray', label: 'Рентген', hint: 'Видимые линии ярко, скрытые тускло' },
  { id: 'echo', label: 'Эхо', hint: 'Каркас оставляет затухающий след' },
  { id: 'noise', label: 'Шум', hint: 'Символы мерцают' },
];

const DEPTH = -1;                 // служебное значение: уровень берётся из глубины
const FLOOR_Y = -1.25;
const LIGHT_X = 0.35;
const LIGHT_Z = 0.2;
const RING = Array.from({ length: 72 }, (_, k) => {
  const t = (Math.PI * 2 * k) / 72;
  return [1.6 * Math.cos(t), FLOOR_Y, 1.6 * Math.sin(t)];
});

const DOT_CHARS = ['.', '.', ':', 'o', 'o', 'O', '@'];            // индекс = уровень - 2
const DENS_CHARS = [' ', '.', ':', '+', '*', '#', '@'];           // индекс = число линий
const PULSE_CHARS = [' ', ' ', '.', ':', '-', '=', '+', '*', '@']; // индекс = уровень 0..8
const FOG_CHARS = [' ', ' ', '.', ':', '-', '=', '+', '*', '@'];
const NOISE = ['0', '1', '/', '\\', '|', '-', '+', '*'];

// Уровни 1..8 — серые, 9..16 — цветовые
const PAL_DARK = ['#3a3a3a', '#555', '#6b6b6b', '#8a8a8a', '#aaa', '#c4c4c4', '#e0e0e0', '#fff'];
const PAL_LIGHT = ['#bdbdbd', '#b0b0b0', '#a0a0a0', '#888', '#6e6e6e', '#555', '#333', '#000'];
const HUE_DARK = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac'];
const HUE_LIGHT = ['#e03131', '#e8590c', '#f08c00', '#2f9e44', '#0ca678', '#1971c2', '#7048e8', '#d6336c'];

export function installStyles() {
  const rules = [
    '#screen { color: #cccccc; }',
    'html.light #screen { color: #111; }',
    ...PAL_DARK.map((c, i) => `#screen .c${i + 1} { color: ${c}; }`),
    ...HUE_DARK.map((c, i) => `#screen .c${i + 9} { color: ${c}; }`),
    ...PAL_LIGHT.map((c, i) => `html.light #screen .c${i + 1} { color: ${c}; }`),
    ...HUE_LIGHT.map((c, i) => `html.light #screen .c${i + 9} { color: ${c}; }`),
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

// trail не очищается: след переживает кадры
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

// Запись без z-буфера
function put(cv, x, y, c, lvl) {
  if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
  const i = y * cv.W + x;
  cv.ch[i] = c;
  cv.lv[i] = lvl;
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

// ---------- Режимы ----------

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

// Тень: пол и тень точками
function drawShadow(cv, model, v) {
  const F = project(RING, v);
  for (let k = 0; k < RING.length; k++) {
    walk(F[k], F[(k + 1) % RING.length], (x, y) => plot(cv, x, y, -9, '.', 1, false));
  }
  const S = project(shadowVerts(model.verts), v);
  forEachEdge(model.edges, S, (a, b) =>
    walk(a, b, (x, y) => plot(cv, x, y, -9, '.', 1, false)));
}

// Тень плюс обычный каркас поверх
export function drawShadowWire(cv, model, v) {
  drawShadow(cv, model, v);
  drawWire(cv, model, v);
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

// Пульс: яркость зависит от глубины и времени, волна бежит вглубь
export function drawPulse(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => {
      const wave = Math.round(2.5 * Math.sin(v.time * 3 - z * 2.5));
      const lvl = Math.max(2, Math.min(8, depthLevel(z) + wave));
      plot(cv, x, y, z, PULSE_CHARS[lvl], lvl, v.depthCull);
    }));
}

// Туман: дальние линии растворяются в точках
export function drawFog(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => {
      const lvl = depthLevel(z);
      plot(cv, x, y, z, FOG_CHARS[lvl], lvl, v.depthCull);
    }));
}

// Жирный: каждая клетка линии дублируется справа
export function drawBold(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => {
      plot(cv, x, y, z, '#', DEPTH, v.depthCull);
      plot(cv, x + 1, y, z, '#', DEPTH, v.depthCull);
    }));
}

// Пунктир: блоки по две клетки через две пустые
export function drawDashed(cv, model, v) {
  const P = project(model.verts, v);
  for (let k = 0; k < model.edges.length; k += 2) {
    const a = P[model.edges[k]], b = P[model.edges[k + 1]];
    if (!a || !b) continue;
    const c = lineChar(Math.round(b[0]) - Math.round(a[0]), Math.round(b[1]) - Math.round(a[1]));
    walk(a, b, (x, y, z) => {
      if (Math.floor((x + y) / 2) % 2 !== 0) return;
      plot(cv, x, y, z, c, DEPTH, v.depthCull);
    });
  }
}

// Радуга: цвет зависит от номера ребра
export function drawRainbow(cv, model, v) {
  const P = project(model.verts, v);
  const E = model.edges;
  for (let k = 0; k < E.length; k += 2) {
    const a = P[E[k]], b = P[E[k + 1]];
    if (!a || !b) continue;
    const lvl = 9 + ((k >> 1) % 8);
    const c = lineChar(Math.round(b[0]) - Math.round(a[0]), Math.round(b[1]) - Math.round(a[1]));
    walk(a, b, (x, y, z) => plot(cv, x, y, z, c, lvl, v.depthCull));
  }
}

// Рентген: видимые линии ярко, скрытые тускло
export function drawXray(cv, model, v) {
  const P = project(model.verts, v);
  // 1. Ближайшая глубина в каждой клетке
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => {
      if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
      const i = y * cv.W + x;
      if (z > cv.z[i]) cv.z[i] = z;
    }));
  // 2. Скрытые линии тускло
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) => {
      if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
      if (z < cv.z[y * cv.W + x] - 1e-9) put(cv, x, y, '.', 1);
    }));
  // 3. Видимые линии поверх
  forEachEdge(model.edges, P, (a, b) => {
    const c = lineChar(Math.round(b[0]) - Math.round(a[0]), Math.round(b[1]) - Math.round(a[1]));
    walk(a, b, (x, y, z) => {
      if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
      if (z >= cv.z[y * cv.W + x] - 1e-9) put(cv, x, y, c, depthLevel(z));
    });
  });
}

// Шум: символы случайно мерцают каждый кадр
export function drawNoise(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) =>
    walk(a, b, (x, y, z) =>
      plot(cv, x, y, z, NOISE[(Math.random() * NOISE.length) | 0], DEPTH, v.depthCull)));
}

// Эхо: каркас и затухающий след от него
export function drawEcho(cv, model, v) {
  drawWire(cv, model, v);
  applyTrail(cv);
}

// Таблица режимов: id из MODES -> функция отрисовки
export const DRAWERS = {
  wire: drawWire,
  shade: drawShade,
  shadow: drawShadowWire,
  dots: drawDots,
  glow: drawGlow,
  density: drawDensity,
  pulse: drawPulse,
  fog: drawFog,
  bold: drawBold,
  dashed: drawDashed,
  rainbow: drawRainbow,
  xray: drawXray,
  echo: drawEcho,
  noise: drawNoise,
};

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

// След: клетка, где была линия или частица, гаснет за несколько кадров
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
