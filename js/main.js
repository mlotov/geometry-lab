import { WIREFRAME } from './shapes.js';
import { PARTICLE_NAMES, createParticles, renderParticles } from './particles.js';

// Настройки - как в начале cube.ps1
const SETTINGS = {
  shape: 'spikeball',
  zoom: 0.65,
  speed: 1.0,
  fps: 30,
  showStatus: true,
  depthCull: true,
  debug: true,
};

const WIRE_NAMES = Object.keys(WIREFRAME);
const ALL = [...WIRE_NAMES, ...PARTICLE_NAMES];
const isParticle = name => PARTICLE_NAMES.includes(name);

const screenEl = document.getElementById('screen');
const probeEl = document.getElementById('probe');
const statusEl = document.getElementById('status');
const select = document.getElementById('shapeSelect');

let shape = SETTINGS.shape;
let model = null;       // каркас: { verts, edges, nVerts, nEdges }
let particles = null;   // особые: состояние из particles.js

let zoom, speed, fps, depthCull, rotDir, paused;
let ax = 0, ay = 0;     // углы вращения каркаса, как $ax/$ay в ps1
let cw = 8, ch = 16;    // размер символа в пикселях
let lastFrame = 0;

function resetRender() {
  zoom = SETTINGS.zoom;
  speed = SETTINGS.speed;
  fps = SETTINGS.fps;
  depthCull = SETTINGS.depthCull;
  rotDir = 1;
  paused = false;
}

// ---------- подготовка каркаса: центр по bbox, масштаб по максимальному радиусу ----------
function prepareModel(name) {
  const { verts, edges } = WIREFRAME[name]();
  const V = verts.map(p => p.map(v => (Number.isFinite(v) ? v : 0)));

  const mn = [Infinity, Infinity, Infinity];
  const mx = [-Infinity, -Infinity, -Infinity];
  for (const p of V)
    for (let k = 0; k < 3; k++) {
      mn[k] = Math.min(mn[k], p[k]);
      mx[k] = Math.max(mx[k], p[k]);
    }
  const off = mn.map((v, k) => (v + mx[k]) / 2);

  let maxR = 0;
  for (const p of V) {
    for (let k = 0; k < 3; k++) p[k] -= off[k];
    maxR = Math.max(maxR, Math.hypot(p[0], p[1], p[2]));
  }
  if (maxR < 1e-9) maxR = 1;
  for (const p of V) for (let k = 0; k < 3; k++) p[k] /= maxR;

  return { verts: V, edges, nVerts: V.length, nEdges: edges.length };
}

function loadShape(name) {
  shape = name;
  if (isParticle(name)) {
    model = null;
    particles = createParticles(name);
  } else {
    particles = null;
    model = prepareModel(name);
    if (SETTINGS.debug)
      console.debug(`DEBUG: shape=${name}, nVerts=${model.nVerts}, E.Length=${model.nEdges * 2}, nEdges=${model.nEdges}`);
    if (model.nEdges < 1)
      console.error(`ERROR: shape '${name}' has 0 edges (nVerts=${model.nVerts})`);
  }
  select.value = name;
  history.replaceState(null, '', '#shape=' + name);
}

function cycle(step) {
  const i = ALL.indexOf(shape);
  loadShape(ALL[(i + step + ALL.length) % ALL.length]);
}

function buildSelect() {
  const groups = [
    ['Каркас', WIRE_NAMES],
    ['Особые (частицы)', PARTICLE_NAMES],
  ];
  for (const [label, names] of groups) {
    const og = document.createElement('optgroup');
    og.label = label;
    for (const n of names) {
      const o = document.createElement('option');
      o.value = n;
      o.textContent = n;
      og.appendChild(o);
    }
    select.appendChild(og);
  }
  select.addEventListener('change', () => {
    loadShape(select.value);
    select.blur();
  });
}

// ---------- каркас: та же математика, что в ps1 ----------
function renderWire(m, env) {
  const { w, h, cx, cy, scale, grid, zbuf, dt, speed: spd, dir, depthCull: cull } = env;

  ax += 1.25 * spd * dt * dir;
  ay += 1.75 * spd * dt * dir;
  const cosx = Math.cos(ax), sinx = Math.sin(ax);
  const cosy = Math.cos(ay), siny = Math.sin(ay);

  const n = m.verts.length;
  const proj = new Int32Array(n * 2);
  const zv = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    let [px, py, pz] = m.verts[i];

    let ny = py * cosx - pz * sinx;
    let nz = py * sinx + pz * cosx;
    py = ny; pz = nz;

    const nx = px * cosy + pz * siny;
    nz = -px * siny + pz * cosy;
    px = nx; pz = nz;

    let d = pz + 4.5;
    if (d < 0.2) d = 0.2;
    const invD = 1 / d;
    let tpx = px * scale * invD * 4;
    let tpy = py * scale * invD * 2;
    if (!Number.isFinite(tpx)) tpx = 0;
    if (!Number.isFinite(tpy)) tpy = 0;

    proj[i * 2] = Math.round(cx + tpx);
    proj[i * 2 + 1] = Math.round(cy + tpy);
    zv[i] = invD;
  }

  for (const [a, b] of m.edges) {
    let x0 = proj[a * 2], y0 = proj[a * 2 + 1];
    const x1 = proj[b * 2], y1 = proj[b * 2 + 1];
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    const steps = Math.max(1, dx, dy);
    const z0 = zv[a], dz = (zv[b] - z0) / steps;
    let s = 0;

    for (;;) {
      if (x0 >= 0 && x0 < w && y0 >= 0 && y0 < h) {
        const idx = y0 * w + x0;
        const inv = z0 + dz * s;
        if (!cull || inv >= zbuf[idx]) {
          zbuf[idx] = inv;
          grid[idx] = ((x0 * 7 + y0 * 13) % 5) < 3 ? '0' : '1';
        }
      }
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
      s++;
    }
  }
}

// ---------- кадр ----------
const round2 = v => Math.round(v * 100) / 100;

function statusText() {
  const extra = model ? `edges=${model.nEdges}` : `particles=${particles.NP}`;
  return `Shape: ${shape} | ${extra} | Dir: ${rotDir === 1 ? '+' : '-'}${paused ? ' [PAUSED]' : ''}` +
         ` | FPS: ${fps} | Speed: ${round2(speed)} | Zoom: ${round2(zoom)}` +
         ` | R=rev Space=pause D=depth N/P=next/prev ESC=reset`;
}

function render(dt) {
  const w = Math.max(20, Math.floor(innerWidth / cw) - 1);
  const h = Math.max(10, Math.floor(innerHeight / ch) - (SETTINGS.showStatus ? 2 : 1));
  const cx = w / 2, cy = h / 2;
  const scale = Math.min(w / 4.9, h / 2.45) * zoom;

  const grid = new Array(w * h).fill(' ');
  const zbuf = new Float64Array(w * h).fill(-1e9);
  const env = { w, h, cx, cy, scale, grid, zbuf, dt, speed, dir: rotDir, depthCull };

  if (model) renderWire(model, env);
  else renderParticles(particles, env);

  const lines = [];
  for (let y = 0; y < h; y++) lines.push(grid.slice(y * w, y * w + w).join(''));
  screenEl.textContent = lines.join('\n');

  statusEl.style.display = SETTINGS.showStatus ? 'block' : 'none';
  if (SETTINGS.showStatus) statusEl.textContent = statusText();
}

function frame(now) {
  requestAnimationFrame(frame);
  if (lastFrame && now - lastFrame < 1000 / fps - 1) return;
  let dt = lastFrame ? Math.min(0.25, (now - lastFrame) / 1000) : 0;
  lastFrame = now;
  if (paused) dt = 0;
  render(dt);
}

// ---------- управление (как в cube.ps1) ----------
addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  if (document.activeElement === select) select.blur();

  switch (e.key) {
    case 'ArrowUp': case '+': case '=': fps = Math.min(120, fps + 5); break;
    case 'ArrowDown': case '-': case '_': fps = Math.max(1, fps - 5); break;
    case 'ArrowRight': speed = Math.min(5.0, speed * 1.15); break;
    case 'ArrowLeft': speed = Math.max(0.1, speed / 1.15); break;
    case 'z': case 'Z': zoom = Math.max(0.15, zoom * 0.9); break;
    case 'x': case 'X': zoom = Math.min(1.8, zoom * 1.1); break;
    case 'd': case 'D': depthCull = !depthCull; break;
    case 'r': case 'R': rotDir = -rotDir; break;
    case ' ': paused = !paused; break;
    case 'n': case 'N': cycle(1); break;
    case 'p': case 'P': cycle(-1); break;
    case 'Escape': resetRender(); break;
  }
});

// ---------- измерение символа ----------
function measure() {
  probeEl.textContent = 'M'.repeat(100);
  const r = probeEl.getBoundingClientRect();
  cw = r.width / 100 || 8;
  ch = r.height || 16;
}

// ---------- старт ----------
addEventListener('resize', measure);
measure();
resetRender();
buildSelect();

const fromHash = location.hash.match(/shape=(\w+)/)?.[1];
loadShape(ALL.includes(fromHash) ? fromHash : SETTINGS.shape);
requestAnimationFrame(frame);