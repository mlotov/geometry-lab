// js/loader.js — экран загрузки в стиле фигур: каркас в палитре HD, моноширинный шрифт.
// Заменяет весь файл. index.html менять не нужно (строка с loader.js уже есть).

const MIN_MS = 1400;
const JS_DIR = new URL('js/', location.href);
const MAIN_URL = new URL('js/main.js', location.href);
const started = performance.now();

const C_MAIN = '#22c8ff';
const C_DEEP = '#4a3cff';
const C_HOT = '#eaffff';
const C_ERR = '#ff7373';
const BAR_W = 28;

const CSS = `
#ld{position:fixed;inset:0;z-index:10000;background:#000;color:#eaffff;font-family:Consolas,"Courier New",monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .45s ease}
#ld.ld-hide{opacity:0;pointer-events:none}
#ld.ld-gone{display:none}
#ld-cv{display:block;width:min(44vmin,380px);height:min(44vmin,380px)}
#ld-title{font-size:20px;font-weight:900;letter-spacing:.3em;text-indent:.3em;margin-top:14px;text-shadow:0 0 10px rgba(34,200,255,.45)}
#ld-bar{font-size:14px;margin-top:20px;white-space:pre;color:#22c8ff}
#ld-sub{font-size:12px;opacity:.6;margin-top:10px;min-height:16px;max-width:90vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ld-err{font-size:12px;color:#ff7373;margin-top:14px;white-space:pre-line;max-width:90vw;max-height:28vh;overflow:auto;text-align:left}
`;

const PHI = (1 + Math.sqrt(5)) / 2;

// Икосаэдр: 12 вершин, рёбра между вершинами на расстоянии 2
const ICO_V = [];
for (const a of [-1, 1]) for (const b of [-PHI, PHI]) {
  ICO_V.push([0, a, b], [a, b, 0], [b, 0, a]);
}
const ICO_E = [];
for (let i = 0; i < ICO_V.length; i++) for (let j = i + 1; j < ICO_V.length; j++) {
  const d = ICO_V[i].reduce((s, v, k) => s + (v - ICO_V[j][k]) ** 2, 0);
  if (Math.abs(d - 4) < 0.01) ICO_E.push([i, j]);
}
const ICO_NORM = 1 / Math.hypot(1, PHI);

// Октаэдр: 6 вершин на осях, рёбра между перпендикулярными
const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const OCT_E = [];
for (let i = 0; i < OCT_V.length; i++) for (let j = i + 1; j < OCT_V.length; j++) {
  const dot = OCT_V[i].reduce((s, v, k) => s + v * OCT_V[j][k], 0);
  if (dot === 0) OCT_E.push([i, j]);
}

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function project(v, scale, ax, ay, cx, cy, R) {
  let x = v[0] * scale, y = v[1] * scale, z = v[2] * scale;
  let c = Math.cos(ay), s = Math.sin(ay);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(ax); s = Math.sin(ax);
  [y, z] = [y * c - z * s, y * s + z * c];
  const k = 4 / (4 - z);
  return [cx + x * k * R, cy + y * k * R, z];
}

function drawShape(ctx, V, E, scale, ax, ay, cx, cy, R, dots) {
  const P = V.map((v) => project(v, scale, ax, ay, cx, cy, R));
  ctx.lineWidth = 1.2;
  for (const [i, j] of E) {
    const a = P[i], b = P[j];
    const front = (a[2] + b[2]) / 2 > 0;
    ctx.strokeStyle = front ? C_MAIN : C_DEEP;
    ctx.globalAlpha = front ? 0.95 : 0.45;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = front ? 8 : 4;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  if (dots) {
    ctx.fillStyle = C_HOT;
    ctx.shadowColor = C_HOT;
    ctx.shadowBlur = 10;
    for (const p of P) {
      ctx.globalAlpha = p[2] > 0 ? 1 : 0.4;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function startAnimation() {
  const cv = $('ld-cv');
  const ctx = cv.getContext('2d');
  let raf = 0;
  const frame = (now) => {
    const t = (now - started) / 1000;
    const css = cv.clientWidth || 300;
    const dpr = window.devicePixelRatio || 1;
    const px = Math.round(css * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    const s = cv.width / css;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, css, css);
    const c = css / 2, R = css * 0.4;
    drawShape(ctx, ICO_V, ICO_E, ICO_NORM, 0.45 + Math.sin(t * 0.6) * 0.35, t * 0.8, c, c, R, true);
    drawShape(ctx, OCT_V, OCT_E, 1, -t * 0.7, -t * 1.3, c, c, R * 0.55, false);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

function bar(done, total) {
  const f = total ? Math.round((done / total) * BAR_W) : 0;
  return `[${'#'.repeat(f)}${'.'.repeat(BAR_W - f)}] ${done}/${total}`;
}

function injectUI() {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const screen = document.createElement('div');
  screen.id = 'ld';
  screen.innerHTML = `
    <canvas id="ld-cv"></canvas>
    <div id="ld-title">ЗАГРУЗКА МОДЕЛЕЙ</div>
    <div id="ld-bar"></div>
    <div id="ld-sub"></div>
    <div id="ld-err"></div>`;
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
  return [...block[1].matchAll(/['"](\.\/[^'"]+\.js)['"]/g)].map((m) => m[1]);
}

async function run() {
  const screen = injectUI();
  const stopAnim = startAnimation();
  const barEl = $('ld-bar');
  const subEl = $('ld-sub');
  const errEl = $('ld-err');

  const hide = () => {
    stopAnim();
    screen.classList.add('ld-hide');
    setTimeout(() => screen.classList.add('ld-gone'), 450);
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
  barEl.textContent = bar(0, total);
  subEl.textContent = total ? 'чтение списка фигур' : 'список фигур не найден';

  await Promise.all(files.map(async (f) => {
    try {
      const r = await fetch(new URL(f, JS_DIR));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await r.text();
    } catch (e) {
      errors.push(`${f} — ${e.message}`);
    }
    done++;
    barEl.textContent = bar(done, total);
    subEl.textContent = f.replace('./', '');
  }));

  const left = MIN_MS - (performance.now() - started);
  if (left > 0) await wait(left);

  if (errors.length) {
    barEl.style.color = C_ERR;
    subEl.textContent = `не загрузилось файлов: ${errors.length}`;
    errEl.textContent = errors.join('\n') + '\n\nнажмите, чтобы продолжить';
    screen.addEventListener('click', hide, { once: true });
    setTimeout(hide, 8000);
  } else {
    barEl.textContent = bar(total, total);
    subEl.textContent = total ? `готово: ${total} файлов` : 'готово';
    await wait(300);
    hide();
  }
}

run().catch((e) => {
  console.error('loader:', e);
  const s = document.getElementById('ld');
  if (s) s.remove();
});
