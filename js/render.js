// js/render.js
// Режимы отрисовки каркаса. Каждый режим — отдельная функция.
//   wire   — каркас как раньше (символы 0/1, z-буфер)
//   shade  — каркас с цветом по глубине и символами по направлению линии
//   shadow — тень на полу под фигурой и обычный каркас поверх
// Холст: ch — символы, lv — уровень цвета (0 = по умолчанию, 1 = тень, 2..8 = глубина), z — z-буфер.

export const MODES = [
  { id: 'wire', label: 'Каркас' },
  { id: 'shade', label: 'Глубина' },
  { id: 'shadow', label: 'Тень' },
];

const DEPTH = -1;           // служебное значение: уровень цвета берётся из глубины
const FLOOR_Y = -1.25;      // высота пола в мировых координатах
const LIGHT_X = 0.35;       // смещение тени от света
const LIGHT_Z = 0.2;
const RING = Array.from({ length: 72 }, (_, k) => {
  const t = (Math.PI * 2 * k) / 72;
  return [1.6 * Math.cos(t), FLOOR_Y, 1.6 * Math.sin(t)];
});

// ---------- Стили цветов ----------
export function installStyles() {
  const st = document.createElement('style');
  st.textContent = `
    #screen .c1 { color: #3a3a3a; }
    #screen .c2 { color: #555; }
    #screen .c3 { color: #6b6b6b; }
    #screen .c4 { color: #8a8a8a; }
    #screen .c5 { color: #aaa; }
    #screen .c6 { color: #c4c4c4; }
    #screen .c7 { color: #e0e0e0; }
    #screen .c8 { color: #fff; }
  `;
  document.head.append(st);
}

// ---------- Холст ----------
export function createCanvas(W, H) {
  return {
    W, H,
    ch: new Array(W * H).fill(' '),
    lv: new Uint8Array(W * H),
    z: new Float64Array(W * H),
  };
}

export function clearCanvas(cv) {
  cv.ch.fill(' ');
  cv.lv.fill(0);
  cv.z.fill(-Infinity);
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

// z = -d, d примерно от 3.5 (близко) до 5.5 (далеко)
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

// Отрезок от a до b. ch: null — шахматка 0/1, 'dir' — по направлению, иначе строка.
function segment(cv, a, b, ch, lvl, zTest) {
  let x0 = Math.round(a[0]), y0 = Math.round(a[1]);
  const x1 = Math.round(b[0]), y1 = Math.round(b[1]);
  const z0 = a[2], z1 = b[2];
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  const steps = Math.max(dx, -dy, 1);
  const fixed = ch === 'dir' ? lineChar(x1 - x0, y1 - y0) : ch;
  let err = dx + dy;
  for (let i = 0; ; i++) {
    const t = i / steps;
    const c = fixed ?? checker(x0, y0);
    plot(cv, x0, y0, z0 + (z1 - z0) * t, c, lvl, zTest);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// Проекция с тем же поворотом и перспективой, что были в main.js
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

// Тень: каждая точка сдвигается от света на пол
function shadowVerts(verts) {
  return verts.map(([x, y, z]) => {
    const h = y - FLOOR_Y;
    return [x + LIGHT_X * h, FLOOR_Y, z + LIGHT_Z * h];
  });
}

// ---------- Режимы ----------

export function drawWire(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) => segment(cv, a, b, null, 0, v.depthCull));
}

export function drawShade(cv, model, v) {
  const P = project(model.verts, v);
  forEachEdge(model.edges, P, (a, b) => segment(cv, a, b, 'dir', DEPTH, true));
}

// Рисует только пол и тень. Каркас рисуется отдельно поверх.
export function drawShadow(cv, model, v) {
  const F = project(RING, v);
  for (let k = 0; k < RING.length; k++) {
    segment(cv, F[k], F[(k + 1) % RING.length], '.', 1, false);
  }
  const S = project(shadowVerts(model.verts), v);
  forEachEdge(model.edges, S, (a, b) => segment(cv, a, b, '.', 1, false));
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
