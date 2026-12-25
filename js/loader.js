// js/loader.js — экран загрузки в стиле пульта: тёмная панель, тонкий каркас, прогресс-линия. Чёрно-белая гамма.
// Заменяет весь файл. index.html менять не нужно (строка с loader.js уже есть).

const MIN_MS = 1400;
const JS_DIR = new URL('js/', location.href);
const MAIN_URL = new URL('js/main.js', location.href);
const started = performance.now();

const C_LINE = '#1f1f1f';
const C_LINE2 = '#3a3a3a';
const C_MAIN = '#f0f0f0';
const C_HOT = '#f0f0f0';
const C_ERR = '#f0f0f0';

const CSS = `
#ld{
  position:fixed;inset:0;z-index:10000;background:#000;color:#f0f0f0;
  font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
  display:flex;flex-direction:column;
  transition:opacity .4s ease;
}
#ld.ld-hide{opacity:0;pointer-events:none}
#ld.ld-gone{display:none}
#ld .ld-head{
  flex:none;height:52px;box-sizing:border-box;display:flex;align-items:center;gap:10px;
  padding:0 20px;border-bottom:1px solid ${C_LINE};
}
#ld .ld-head i{flex:none;display:block;width:8px;height:8px;background:${C_MAIN}}
#ld .ld-brand{
  font-family:"Bahnschrift","DIN Alternate","Segoe UI Variable Display","Trebuchet MS",sans-serif;
  font-size:13px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;
}
#ld .ld-tag{
  margin-left:auto;font-family:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
  font-size:11px;color:#9a9a9a;white-space:nowrap;
}
#ld .ld-stage{
  flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:24px 20px 0;box-sizing:border-box;
}
#ld-cv{
  flex:none;display:block;width:min(42vmin,300px);height:min(42vmin,300px);
}
#ld .ld-prog{
  flex:none;width:min(520px,100%);margin-top:26px;display:flex;flex-direction:column;gap:9px;
}
#ld .ld-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
#ld .ld-label{
  font-family:"Bahnschrift","DIN Alternate","Segoe UI Variable Display","Trebuchet MS",sans-serif;
  font-size:12px;font-weight:500;letter-spacing:.05em;color:#9a9a9a;white-space:nowrap;
}
#ld .ld-pct{
  font-family:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
  font-size:11px;color:#f0f0f0;font-variant-numeric:tabular-nums;white-space:nowrap;
}
#ld .ld-bar{
  position:relative;height:2px;background:${C_LINE2};overflow:hidden;
}
#ld .ld-bar i{
  position:absolute;left:0;top:0;bottom:0;width:0;background:${C_MAIN};
  transition:width .18s ease;
}
#ld .ld-bar.ld-wait i{width:28%;animation:ld-slide 1.1s ease-in-out infinite}
@keyframes ld-slide{0%{left:-28%}100%{left:100%}}
#ld .ld-sub{
  font-family:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
  font-size:11px;color:#6b6b6b;min-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
#ld-err{
  font-family:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
  font-size:11px;line-height:1.5;color:${C_ERR};white-space:pre-line;
  max-height:24vh;overflow:auto;text-align:left;
}
#ld-err:empty{display:none}
#ld .ld-foot{
  flex:none;height:32px;box-sizing:border-box;display:flex;align-items:center;gap:18px;
  padding:0 20px;border-top:1px solid ${C_LINE};color:#6b6b6b;
  font-family:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
  font-size:11px;white-space:nowrap;overflow:hidden;
}
#ld .ld-foot span{display:flex;align-items:center;gap:5px}
#ld .ld-foot kbd{
  font:10px "Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;color:#f0f0f0;
  padding:1px 5px;border:1px solid ${C_LINE2};border-radius:2px;background:#141414;
}
@media (max-width:560px){
  #ld .ld-tag,#ld .ld-foot span:nth-child(n+3){display:none}
}
@media (prefers-reduced-motion:reduce){
  #ld .ld-bar.ld-wait i{animation:none;width:40%}
  #ld,#ld .ld-bar i{transition:none}
}
`;

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- каркас: куб в орбитах, как на иконке ----------
const CUBE_V = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CUBE_V.push([x, y, z]);
const CUBE_E = [];
for (let i = 0; i < CUBE_V.length; i++) for (let j = i + 1; j < CUBE_V.length; j++) {
  let diff = 0;
  for (let k = 0; k < 3; k++) if (CUBE_V[i][k] !== CUBE_V[j][k]) diff++;
  if (diff === 1) CUBE_E.push([i, j]);
}
const CUBE_K = 0.66;

const ORBITS = [
  { tilt: 1.05, yaw: 0.5, spin: 0.9, phase: 0.4, r: 1.32 },
  { tilt: -1.0, yaw: 2.1, spin: -0.7, phase: 2.2, r: 1.32 },
  { tilt: 0.35, yaw: 1.2, spin: 1.1, phase: 4.1, r: 1.18 },
];

function rotVec(v, ax, ay, az) {
  let [x, y, z] = v;
  let c = Math.cos(ay), s = Math.sin(ay);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(ax); s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(az); s = Math.sin(az);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}

function project(v, ax, ay, az, cx, cy, R) {
  const m = rotVec(v, ax, ay, az);
  const k = 4 / (4 - m[2]);
  return [cx + m[0] * k * R, cy + m[1] * k * R, m[2]];
}

function orbitPoints(o, ax, ay, az, cx, cy, R) {
  const out = [];
  const N = 96;
  for (let i = 0; i < N; i++) {
    const u = (i / N) * Math.PI * 2;
    const p = rotVec([Math.cos(u) * o.r, 0, Math.sin(u) * o.r], o.tilt, 0, 0);
    out.push(project(p, ax, ay + o.yaw, az, cx, cy, R));
  }
  out.push(out[0]);
  return out;
}

function drawScene(ctx, css, t) {
  const c = css / 2;
  const R = css * 0.3;
  const ax = 0.5 + Math.sin(t * 0.55) * 0.16;
  const ay = t * 0.55;
  const az = 0.12 * Math.sin(t * 0.4);
  const ayT = ay + t * 0.15;

  // орбиты (задние дуги — под кубом)
  for (const o of ORBITS) {
    const pts = orbitPoints(o, ax, ayT, az, c, c, R);
    ctx.save();
    ctx.strokeStyle = C_LINE2;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][2] <= 0) (i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]));
      else ctx.moveTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  // куб
  const P = CUBE_V.map((v) => project([v[0] * CUBE_K, v[1] * CUBE_K, v[2] * CUBE_K], ax, ay, az, c, c, R));
  for (const [i, j] of CUBE_E) {
    const a = P[i], b = P[j];
    const front = (a[2] + b[2]) * 0.5 > 0;
    ctx.strokeStyle = front ? C_MAIN : C_LINE2;
    ctx.globalAlpha = front ? 1 : 0.8;
    ctx.lineWidth = front ? 1.4 : 1;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // точки на орбитах
  for (const o of ORBITS) {
    const u = t * o.spin + o.phase;
    const p0 = rotVec([Math.cos(u) * o.r, 0, Math.sin(u) * o.r], o.tilt, 0, 0);
    const p = project(p0, ax, ayT + o.yaw, az, c, c, R);
    const front = p[2] > 0;
    ctx.fillStyle = front ? C_HOT : C_LINE2;
    ctx.beginPath();
    ctx.arc(p[0], p[1], front ? 3 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // передние дуги орбит
  for (const o of ORBITS) {
    const pts = orbitPoints(o, ax, ayT, az, c, c, R);
    ctx.strokeStyle = C_MAIN;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][2] > 0) (i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]));
      else ctx.moveTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function startAnimation() {
  const cv = $('ld-cv');
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  const frame = (now) => {
    const t = (now - started) / 1000;
    const css = cv.clientWidth || 300;
    const dpr = window.devicePixelRatio || 1;
    const px = Math.round(css * dpr);
    if (cv.width !== px || cv.height !== px) { cv.width = px; cv.height = px; }
    const s = cv.width / css;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, css, css);
    drawScene(ctx, css, reduce ? 0.6 : t);
    if (!reduce) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

function injectUI() {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const screen = document.createElement('div');
  screen.id = 'ld';
  screen.innerHTML = `
    <header class="ld-head">
      <i></i><span class="ld-brand">Geometry Lab</span><span class="ld-tag">886 фигур · 23 режима</span>
    </header>
    <main class="ld-stage">
      <canvas id="ld-cv"></canvas>
      <div class="ld-prog">
        <div class="ld-row"><span class="ld-label">Загрузка фигур</span><span class="ld-pct" id="ld-pct">0%</span></div>
        <div class="ld-bar ld-wait" id="ld-bar"><i id="ld-fill"></i></div>
        <div class="ld-sub" id="ld-sub">чтение списка фигур</div>
        <div id="ld-err"></div>
      </div>
    </main>
    <footer class="ld-foot">
      <span><kbd>N</kbd><kbd>P</kbd> фигура</span>
      <span><kbd>M</kbd> режим</span>
      <span><kbd>/</kbd> поиск</span>
      <span><kbd>H</kbd> пульт</span>
    </footer>`;
  document.body.appendChild(screen);
  return screen;
}

// Список дополнительных файлов берём из EXTRA_FILES в main.js
async function getFileList() {
  const res = await fetch(MAIN_URL);
  if (!res.ok) return [];
  const src = await res.text();
  const block = src.match(/EXTRA_FILES\s*=\s*\[([\s\S]*?)\]/);
  if (!block) return [];
  return [...block[1].matchAll(/['"](\.['"]|\.\/[^'"]+\.js)['"]/g)].map((m) => m[1]).filter((f) => f.endsWith('.js'));
}

async function run() {
  const screen = injectUI();
  const stopAnim = startAnimation();
  const barEl = $('ld-bar');
  const fillEl = $('ld-fill');
  const pctEl = $('ld-pct');
  const subEl = $('ld-sub');
  const errEl = $('ld-err');

  const setProgress = (done, total) => {
    const pct = total ? Math.round((done / total) * 100) : 0;
    fillEl.style.width = pct + '%';
    pctEl.textContent = pct + '%';
  };

  const hide = () => {
    stopAnim();
    screen.classList.add('ld-hide');
    setTimeout(() => screen.classList.add('ld-gone'), 400);
  };

  let files = [];
  try {
    files = await getFileList();
  } catch (e) {
    console.warn('loader: не удалось прочитать main.js', e);
  }

  const total = files.length;
  let done = 0;
  const errors = [];
  if (total) {
    barEl.classList.remove('ld-wait');
    setProgress(0, total);
  } else {
    subEl.textContent = 'список фигур не найден';
  }

  await Promise.all(files.map(async (f) => {
    try {
      const r = await fetch(new URL(f, JS_DIR));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await r.text();
    } catch (e) {
      errors.push(`${f} — ${e.message}`);
    }
    done++;
    setProgress(done, total);
    subEl.textContent = `${f.replace('./', '')} · ${done} / ${total}`;
  }));

  const left = MIN_MS - (performance.now() - started);
  if (left > 0) await wait(left);

  if (errors.length) {
    barEl.classList.add('ld-wait');
    pctEl.style.color = C_ERR;
    subEl.textContent = `не загрузилось файлов: ${errors.length}`;
    errEl.textContent = errors.join('\n') + '\n\nнажмите, чтобы продолжить';
    screen.addEventListener('click', hide, { once: true });
    setTimeout(hide, 8000);
  } else {
    await wait(300);
    hide();
  }
}

run().catch((e) => {
  console.error('loader:', e);
  const s = document.getElementById('ld');
  if (s) s.remove();
});
