// render.js — режимы отрисовки, палитры и эффекты. Геометрию не трогает.
export const DEFAULT_MODE = 'glow';
const TAU = Math.PI * 2;
const FLOOR_Y = -1.25, LIGHT_X = 0.35, LIGHT_Z = 0.2, RING = 72;
const DOT_CHARS = ['.', '.', ':', 'o', 'o', 'O', '@'];
const DENS_CHARS = [' ', '.', ':', '+', '*', '#', '@'];
const RAMP = ['.', ':', '-', '=', '+', '*', '#', '@'];
const NOISE = '.:;+*#%$@';
const MATRIX = '0123456789ABCDEF';
const ESC = { '<': '&lt;', '>': '&gt;', '&': '&amp;' };
export const MODES = [
  { id: 'wire', label: 'Каркас', hint: 'Каркас: ближе — ярче' },
  { id: 'shade', label: 'Глубина', hint: 'Линии символами по направлению' },
  { id: 'shadow', label: 'Тень', hint: 'Тень на полу под фигурой' },
  { id: 'dots', label: 'Вершины', hint: 'Только вершины' },
  { id: 'glow', label: 'Свечение', hint: 'Каркас с мягким свечением (по умолчанию)' },
  { id: 'density', label: 'Плотность', hint: 'Где линий больше, там плотнее символ' },
  { id: 'pulse', label: 'Пульс', hint: 'Бегущая волна яркости по глубине' },
  { id: 'fog', label: 'Туман', hint: 'Дальние части тусклее' },
  { id: 'bold', label: 'Жирный', hint: 'Жирные линии' },
  { id: 'dashed', label: 'Пунктир', hint: 'Штриховые линии' },
  { id: 'rainbow', label: 'Радуга', hint: 'Цвет по номеру ребра' },
  { id: 'xray', label: 'Рентген', hint: 'Скрытые рёбра — тускло' },
  { id: 'echo', label: 'Эхо', hint: 'Шлейф за движением' },
  { id: 'noise', label: 'Шум', hint: 'Линии из случайных символов' },
  { id: 'grid', label: 'Миллиметровка', hint: 'Фон-сетка под каркасом' },
  { id: 'matrix', label: 'Код', hint: 'Бегущий код вместо линий' },
  { id: 'mirror', label: 'Отражение', hint: 'Отражение в полу' },
  { id: 'sketch', label: 'Эскиз', hint: 'Линии как от руки' },
  { id: 'sparks', label: 'Искры', hint: 'Искры на каркасе' },
  { id: 'height', label: 'Высота', hint: 'Цвет по высоте на экране' },
  { id: 'hologram', label: 'Голограмма', hint: 'Строчная голограмма' },
  { id: 'wave', label: 'Волна', hint: 'Волна яркости по экрану' },
  { id: 'hd', label: 'Макс. графика', hint: 'Сглаженные линии, свечение, тень на полу (V)' },
];
const PAL_DARK = ['#3a3a3a', '#555555', '#6e6e6e', '#8a8a8a', '#a6a6a6', '#c4c4c4', '#e2e2e2', '#ffffff'];
const PAL_LIGHT = ['#c8c8c8', '#b0b0b0', '#979797', '#7d7d7d', '#5f5f5f', '#444444', '#2a2a2a', '#000000'];
const HUE_DARK = ['#3fd0ff', '#5cf2a4', '#ffd84d', '#ff8a5c', '#ff5ad6', '#9b9cff', '#8dff8d', '#ffffff'];
const HUE_LIGHT = ['#0a7ea8', '#0b8a55', '#a67c00', '#c2410c', '#b0168a', '#4a4fd6', '#15803d', '#000000'];
export function installStyles() {
  if (document.getElementById('render-style')) return;
  const rules = [];
  PAL_DARK.forEach((c, i) => {
    rules.push(`#screen .c${i + 1}{color:${c}}`, `html.light #screen .c${i + 1}{color:${PAL_LIGHT[i]}}`);
  });
  HUE_DARK.forEach((c, i) => {
    rules.push(`#screen .c${i + 9}{color:${c}}`, `html.light #screen .c${i + 9}{color:${HUE_LIGHT[i]}}`);
  });
  const s = document.createElement('style');
  s.id = 'render-style';
  s.textContent = rules.join('\n');
  document.head.appendChild(s);
}
export function createCanvas(W, H) {
  const n = W * H;
  return {
    W, H,
    ch: new Array(n).fill(' '),
    lv: new Uint8Array(n),
    z: new Float64Array(n).fill(-Infinity),
    hits: new Uint8Array(n),
    trail: new Float32Array(n),
  };
}
export function clearCanvas(cv) {
  cv.ch.fill(' ');
  cv.lv.fill(0);
  cv.z.fill(-Infinity);
  cv.hits.fill(0);
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lvFromZ = zb => 2 + Math.round(clamp((zb + 5.5) / 2, 0, 1) * 6);
// Ближе к камере = больший z-буфер. Возвращает [sx, sy, zb].
function project(V, v) {
  const ca = Math.cos(v.ax), sa = Math.sin(v.ax);
  const cb = Math.cos(v.ay), sb = Math.sin(v.ay);
  const cg = Math.cos(v.az), sg = Math.sin(v.az);
  return V.map(([x, y, z]) => {
    const x1 = x * cg - y * sg, y1 = x * sg + y * cg;
    const y2 = y1 * ca - z * sa, z2 = y1 * sa + z * ca;
    const x3 = x1 * cb + z2 * sb, z3 = -x1 * sb + z2 * cb;
    const d = Math.max(0.2, z3 + 4.5);
    return [v.cx + x3 * v.scale * 4 / d, v.cy - y2 * v.scale * 2 / d, -d];
  });
}
function walk(ax, ay, az, bx, by, bz, fn) {
  let x = Math.round(ax), y = Math.round(ay);
  const x1 = Math.round(bx), y1 = Math.round(by);
  const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y);
  const sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1;
  const steps = Math.max(dx, -dy);
  let err = dx + dy, n = 0;
  for (;;) {
    fn(x, y, steps ? az + (bz - az) * n / steps : az, n);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
    if (++n > 5000) break;
  }
}
function put(cv, x, y, z, c, l, test) {
  if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
  const i = y * cv.W + x;
  if (test) {
    if (z < cv.z[i]) return;
    cv.z[i] = z;
  }
  cv.ch[i] = c;
  cv.lv[i] = l;
}
// pix(x, y, z, n, ei) -> null | [dx, dy, char, level]
function strokeEdges(cv, P, E, test, pix) {
  for (let ei = 0; ei < E.length; ei++) {
    const a = P[E[ei][0]], b = P[E[ei][1]];
    if (!a || !b) continue;
    walk(a[0], a[1], a[2], b[0], b[1], b[2], (x, y, z, n) => {
      const r = pix(x, y, z, n, ei);
      if (r) put(cv, x + (r[0] | 0), y + (r[1] | 0), z, r[2], r[3], test);
    });
  }
}
// fn(i, x, y, z, ei, n)
function forEachCell(cv, P, E, fn) {
  for (let ei = 0; ei < E.length; ei++) {
    const a = P[E[ei][0]], b = P[E[ei][1]];
    if (!a || !b) continue;
    walk(a[0], a[1], a[2], b[0], b[1], b[2], (x, y, z, n) => {
      if (x < 0 || y < 0 || x >= cv.W || y >= cv.H) return;
      fn(y * cv.W + x, x, y, z, ei, n);
    });
  }
}
function lineChar(dx, dy) {
  const adx = Math.abs(dx), ady = Math.abs(dy);
  if (ady * 2.2 < adx) return '-';
  if (adx * 2.2 < ady) return '|';
  return dx * dy < 0 ? '/' : '\\';
}
function edgeChar(P, E, ei) {
  const a = P[E[ei][0]], b = P[E[ei][1]];
  return lineChar(b[0] - a[0], b[1] - a[1]);
}
function drawWire(cv, P, E, v) {
  strokeEdges(cv, P, E, v.depthCull, (x, y, z) => [0, 0, (x + y) & 1 ? '1' : '0', lvFromZ(z)]);
}
function halo(cv) {
  const { W, H, lv, ch } = cv;
  const add = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (lv[i]) continue;
    if ((x > 0 && lv[i - 1]) || (x < W - 1 && lv[i + 1]) || (y > 0 && lv[i - W]) || (y < H - 1 && lv[i + W])) add.push(i);
  }
  for (const i of add) { ch[i] = '.'; lv[i] = 1; }
}
const RING_E = Array.from({ length: RING }, (_, i) => [i, (i + 1) % RING]);
function drawShadow(cv, P, E, v, m) {
  const ring = [];
  for (let i = 0; i < RING; i++) {
    const a = i / RING * TAU;
    ring.push([1.6 * Math.cos(a), FLOOR_Y, 1.6 * Math.sin(a)]);
  }
  strokeEdges(cv, project(ring, v), RING_E, false, () => [0, 0, '.', 1]);
  const sh = m.V.map(([x, y, z]) => [x - LIGHT_X * (y - FLOOR_Y), FLOOR_Y, z - LIGHT_Z * (y - FLOOR_Y)]);
  strokeEdges(cv, project(sh, v), E, false, () => [0, 0, ':', 2]);
  drawWire(cv, P, E, v);
}
function drawDensity(cv, P, E) {
  forEachCell(cv, P, E, (i, x, y, z) => {
    cv.hits[i]++;
    if (z > cv.z[i]) cv.z[i] = z;
  });
  for (let i = 0; i < cv.hits.length; i++) {
    const h = cv.hits[i];
    if (!h) continue;
    cv.ch[i] = DENS_CHARS[Math.min(6, h)];
    cv.lv[i] = lvFromZ(cv.z[i]);
  }
}
function drawXray(cv, P, E) {
  forEachCell(cv, P, E, (i, x, y, z) => {
    if (z > cv.z[i]) cv.z[i] = z;
  });
  forEachCell(cv, P, E, (i, x, y, z, ei) => {
    if (z >= cv.z[i] - 0.02) {
      cv.ch[i] = edgeChar(P, E, ei);
      cv.lv[i] = lvFromZ(z);
    } else if (!cv.lv[i]) {
      cv.ch[i] = '.';
      cv.lv[i] = 1;
    }
  });
}
function drawGrid(cv) {
  for (let y = 0; y < cv.H; y++) for (let x = 0; x < cv.W; x++) {
    const gx = x % 8 === 0, gy = y % 4 === 0;
    if (!gx && !gy) continue;
    const i = y * cv.W + x;
    cv.ch[i] = gx && gy ? '+' : gx ? '|' : '-';
    cv.lv[i] = 1;
  }
}
const wrap = fn => (cv, m, v) => fn(cv, project(m.V, v), m.E, v, m);
export const DRAWERS = {
  wire: wrap((cv, P, E, v) => drawWire(cv, P, E, v)),
  shade: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull,
    (x, y, z, n, ei) => [0, 0, edgeChar(P, E, ei), lvFromZ(z)])),
  shadow: wrap((cv, P, E, v, m) => drawShadow(cv, P, E, v, m)),
  dots: wrap((cv, P, E, v) => {
    for (const p of P) {
      const l = lvFromZ(p[2]);
      put(cv, Math.round(p[0]), Math.round(p[1]), p[2], DOT_CHARS[l - 2], l, v.depthCull);
    }
  }),
  glow: wrap((cv, P, E, v) => { drawWire(cv, P, E, v); halo(cv); }),
  density: wrap((cv, P, E) => drawDensity(cv, P, E)),
  pulse: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y, z) => {
    const l = clamp(lvFromZ(z) + Math.round(2.5 * Math.sin(v.time * 3 - z * 2.5)), 2, 8);
    return [0, 0, RAMP[l - 1], l];
  })),
  fog: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y, z) => {
    const l = lvFromZ(z);
    return [0, 0, RAMP[l - 1], l];
  })),
  bold: wrap((cv, P, E, v) => {
    strokeEdges(cv, P, E, v.depthCull, (x, y, z) => [0, 0, '#', lvFromZ(z)]);
    strokeEdges(cv, P, E, v.depthCull, (x, y, z) => [1, 0, '#', lvFromZ(z)]);
  }),
  dashed: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull,
    (x, y, z, n, ei) => (n % 4 < 2 ? [0, 0, edgeChar(P, E, ei), lvFromZ(z)] : null))),
  rainbow: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull,
    (x, y, z, n, ei) => [0, 0, '*', 9 + (ei % 8)])),
  xray: wrap((cv, P, E) => drawXray(cv, P, E)),
  echo: wrap((cv, P, E, v) => { drawWire(cv, P, E, v); applyTrail(cv); }),
  noise: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull,
    (x, y, z) => [0, 0, NOISE[(Math.random() * NOISE.length) | 0], lvFromZ(z)])),
  grid: wrap((cv, P, E, v) => { drawGrid(cv); drawWire(cv, P, E, v); }),
  matrix: wrap((cv, P, E, v) => {
    const tick = Math.floor(v.time * 8);
    strokeEdges(cv, P, E, v.depthCull, (x, y, z) =>
      [0, 0, MATRIX[(((x * 7 + y * 13 + tick) % 16) + 16) % 16], lvFromZ(z)]);
  }),
  mirror: wrap((cv, P, E, v) => {
    const fy = v.cy - FLOOR_Y * v.scale * 2 / 4.5;
    strokeEdges(cv, P.map(p => [p[0], 2 * fy - p[1], p[2]]), E, false, () => [0, 0, ':', 2]);
    drawWire(cv, P, E, v);
  }),
  sketch: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y, z, n, ei) => {
    const dx = Math.random() < 0.35 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    const dy = Math.random() < 0.2 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    return [dx, dy, edgeChar(P, E, ei), lvFromZ(z)];
  })),
  sparks: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y, z, n, ei) =>
    Math.random() < 0.06
      ? [0, 0, '*', 9 + ((Math.random() * 8) | 0)]
      : [0, 0, edgeChar(P, E, ei), lvFromZ(z)])),
  height: wrap((cv, P, E, v) => {
    let lo = Infinity, hi = -Infinity;
    for (const p of P) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    const span = Math.max(1, hi - lo);
    strokeEdges(cv, P, E, v.depthCull, (x, y) => {
      const t = (y - lo) / span;
      return [0, 0, '#', 9 + Math.min(7, Math.floor(t * 8))];
    });
  }),
  hologram: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y, z, n, ei) => {
    if ((y + Math.floor(v.time * 10)) % 7 === 0) return null;
    return [0, 0, y & 1 ? '-' : edgeChar(P, E, ei), y & 1 ? 10 : 9];
  })),
  wave: wrap((cv, P, E, v) => strokeEdges(cv, P, E, v.depthCull, (x, y) => {
    const s = Math.sin(x * 0.22 + y * 0.12 - v.time * 3.2);
    const k = clamp(Math.round((s + 1) * 3.5), 0, 7);
    return [0, 0, RAMP[k], k + 1];
  })),
  hd: () => {}, // рисуется на canvas, см. drawHD
};
export function applyTrail(cv) {
  const { ch, lv, trail } = cv;
  for (let i = 0; i < lv.length; i++) {
    if (lv[i]) { trail[i] = 1; continue; }
    trail[i] *= 0.86;
    if (trail[i] > 0.12) {
      ch[i] = trail[i] > 0.5 ? ':' : '.';
      lv[i] = trail[i] > 0.5 ? 2 : 1;
    }
  }
}
// Частицы пишут только символы и z. Уровни считаем относительно видимого диапазона.
export function shadeParticles(cv) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] === ' ' || !Number.isFinite(cv.z[i])) continue;
    if (cv.z[i] < lo) lo = cv.z[i];
    if (cv.z[i] > hi) hi = cv.z[i];
  }
  const span = Math.max(1e-9, hi - lo);
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] === ' ') continue;
    const z = cv.z[i];
    cv.lv[i] = Number.isFinite(z) ? 2 + Math.round((z - lo) / span * 6) : 5;
  }
}
export function toHTML(cv) {
  let out = '';
  for (let y = 0; y < cv.H; y++) {
    let cur = 0;
    for (let x = 0; x < cv.W; x++) {
      const i = y * cv.W + x, l = cv.lv[i];
      if (l !== cur) {
        if (cur) out += '</span>';
        if (l) out += `<span class="c${l}">`;
        cur = l;
      }
      const c = cv.ch[i];
      out += ESC[c] || c;
    }
    if (cur) out += '</span>';
    out += '\n';
  }
  return out;
}
// ---------- Макс. графика: Canvas 2D ----------
const HD_DARK = ['#4a3cff', '#22c8ff', '#eaffff'];   // даль → середина → близь
const HD_LIGHT = ['#aab4c8', '#3d5a99', '#0a1430'];
const HD = { blur: true, bg: null, bgKey: '' };
export function setHDBlur(on) { HD.blur = !!on; }
function mixHex(a, b, t) {
  const out = [];
  for (let i = 1; i < 7; i += 2) {
    const pa = parseInt(a.slice(i, i + 2), 16);
    const pb = parseInt(b.slice(i, i + 2), 16);
    out.push(Math.round(pa + (pb - pa) * t));
  }
  return `rgb(${out[0]},${out[1]},${out[2]})`;
}
function grad3(stops, t) {
  return t < 0.5 ? mixHex(stops[0], stops[1], t * 2) : mixHex(stops[1], stops[2], (t - 0.5) * 2);
}
// Та же проекция, что в project(), но в пикселях: масштаб v.scale в пикселях.
function projectPx(V, v) {
  const ca = Math.cos(v.ax), sa = Math.sin(v.ax);
  const cb = Math.cos(v.ay), sb = Math.sin(v.ay);
  const cg = Math.cos(v.az), sg = Math.sin(v.az);
  return V.map(([x, y, z]) => {
    const x1 = x * cg - y * sg, y1 = x * sg + y * cg;
    const y2 = y1 * ca - z * sa, z2 = y1 * sa + z * ca;
    const x3 = x1 * cb + z2 * sb, z3 = -x1 * sb + z2 * cb;
    const d = Math.max(0.2, z3 + 4.5);
    const k = v.scale * 4 / d;
    return [v.cx + x3 * k, v.cy - y2 * k, -d];
  });
}
function hdBackground(ctx, W, H, light) {
  const cx = W / 2, cy = H / 2;
  const key = `${W}x${H}${light ? 'L' : 'D'}`;
  if (HD.bgKey !== key) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.75);
    g.addColorStop(0, light ? '#ffffff' : '#0b1020');
    g.addColorStop(1, light ? '#dde3ee' : '#000000');
    HD.bg = g;
    HD.bgKey = key;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = HD.bg;
  ctx.fillRect(0, 0, W, H);
}
export function drawHD(ctx, W, H, m, v, light) {
  hdBackground(ctx, W, H, light);
  const P = projectPx(m.V, v);
  const E = m.E;
  const stops = light ? HD_LIGHT : HD_DARK;
  // Пол: световое пятно и тень фигуры.
  const ring = [];
  for (let i = 0; i < RING; i++) {
    const a = (i / RING) * TAU;
    ring.push([1.6 * Math.cos(a), FLOOR_Y, 1.6 * Math.sin(a)]);
  }
  const PR = projectPx(ring, v);
  const PC = projectPx([[0, FLOOR_Y, 0]], v)[0];
  let rIn = Infinity;
  for (const p of PR) rIn = Math.min(rIn, Math.hypot(p[0] - PC[0], p[1] - PC[1]));
  if (rIn > 2) {
    const g = ctx.createRadialGradient(PC[0], PC[1], 0, PC[0], PC[1], rIn);
    g.addColorStop(0, light ? 'rgba(20,40,90,0.10)' : 'rgba(70,100,200,0.28)');
    g.addColorStop(1, light ? 'rgba(20,40,90,0)' : 'rgba(70,100,200,0)');
    ctx.beginPath();
    for (let i = 0; i < PR.length; i++) {
      if (i) ctx.lineTo(PR[i][0], PR[i][1]); else ctx.moveTo(PR[i][0], PR[i][1]);
    }
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
  }
  const sh = m.V.map(([x, y, z]) => [x - LIGHT_X * (y - FLOOR_Y), FLOOR_Y, z - LIGHT_Z * (y - FLOOR_Y)]);
  const PS = projectPx(sh, v);
  ctx.beginPath();
  for (let ei = 0; ei < E.length; ei++) {
    const a = PS[E[ei][0]], b = PS[E[ei][1]];
    if (!a || !b) continue;
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const sw = Math.max(1.5, v.scale * 0.05);
  for (const [k, a] of [[1, 0.10], [0.55, 0.14], [0.25, 0.2]]) {
    ctx.lineWidth = sw * k;
    ctx.strokeStyle = light ? `rgba(15,25,50,${a})` : `rgba(0,0,0,${Math.min(1, a * 1.6)})`;
    ctx.stroke();
  }
  // Рёбра: 8 слоёв по глубине, от дальних к ближним.
  const NB = 8;
  const bins = [];
  for (let k = 0; k < NB; k++) bins.push([]);
  for (let ei = 0; ei < E.length; ei++) {
    const a = P[E[ei][0]], b = P[E[ei][1]];
    if (!a || !b) continue;
    const t = clamp((5.5 + (a[2] + b[2]) / 2) / 2, 0, 1);
    bins[Math.min(NB - 1, Math.floor(t * NB))].push(a, b);
  }
  const base = clamp(v.scale * 0.011, 1, 3.2);
  const glow = HD.blur && !light;
  ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
  for (let k = 0; k < NB; k++) {
    const seg = bins[k];
    if (!seg.length) continue;
    const t = k / (NB - 1);
    const col = grad3(stops, t);
    const lw = base * (0.55 + 1.25 * t);
    const al = 0.2 + 0.8 * t;
    ctx.beginPath();
    for (let i = 0; i < seg.length; i += 2) {
      ctx.moveTo(seg[i][0], seg[i][1]);
      ctx.lineTo(seg[i + 1][0], seg[i + 1][1]);
    }
    ctx.strokeStyle = col;
    if (glow) {
      ctx.shadowColor = col;
      ctx.shadowBlur = base * (4 + 9 * t);
    } else if (!light) {
      ctx.globalAlpha = al * 0.22;
      ctx.lineWidth = lw * 3;
      ctx.stroke();
    }
    ctx.globalAlpha = al;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
  // Точки в вершинах (только если вершин не слишком много).
  if (m.V.length <= 400) {
    for (let k = 0; k < NB; k++) {
      const t = k / (NB - 1);
      const r = base * (0.6 + 0.7 * t);
      ctx.beginPath();
      let any = false;
      for (const p of P) {
        const tk = Math.min(NB - 1, Math.floor(clamp((5.5 + p[2]) / 2, 0, 1) * NB));
        if (tk !== k) continue;
        ctx.moveTo(p[0] + r, p[1]);
        ctx.arc(p[0], p[1], r, 0, TAU);
        any = true;
      }
      if (!any) continue;
      ctx.fillStyle = light ? '#0a1430' : '#ffffff';
      if (glow) {
        ctx.shadowColor = grad3(stops, t);
        ctx.shadowBlur = base * (5 + 8 * t);
      }
      ctx.globalAlpha = 0.3 + 0.7 * t;
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}
// Частицы («Особые») в режиме Макс. графика: светящиеся точки по ячейкам сетки.
export function drawHDParticles(ctx, W, H, cv, cw, chh, light) {
  hdBackground(ctx, W, H, light);
  const NB = 8;
  const bins = [];
  for (let k = 0; k < NB; k++) bins.push([]);
  for (let i = 0; i < cv.ch.length; i++) {
    if (cv.ch[i] === ' ') continue;
    const k = clamp((cv.lv[i] || 5) - 1, 0, NB - 1);
    bins[k].push(((i % cv.W) + 0.5) * cw, (Math.floor(i / cv.W) + 0.5) * chh);
  }
  const stops = light ? HD_LIGHT : HD_DARK;
  const base = clamp(cw * 0.22, 0.8, 3);
  const glow = HD.blur && !light;
  ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
  for (let k = 0; k < NB; k++) {
    const pts = bins[k];
    if (!pts.length) continue;
    const t = k / (NB - 1);
    const r = base * (0.7 + 1.0 * t);
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      ctx.moveTo(pts[i] + r, pts[i + 1]);
      ctx.arc(pts[i], pts[i + 1], r, 0, TAU);
    }
    const col = grad3(stops, t);
    ctx.fillStyle = col;
    if (glow) {
      ctx.shadowColor = col;
      ctx.shadowBlur = base * (4 + 8 * t);
    }
    ctx.globalAlpha = 0.3 + 0.7 * t;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
}
