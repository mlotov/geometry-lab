// js/loader.js — экран загрузки моделей. Не требует правок main.js.
// Читает список EXTRA_FILES из js/main.js, заранее запрашивает каждый файл
// и показывает прогресс. Ошибки (404 и т.п.) выводятся списком.

const MIN_MS = 1200; // минимальное время показа, чтобы анимация была видна
const JS_DIR = new URL('js/', location.href);
const MAIN_URL = new URL('js/main.js', location.href);
const started = performance.now();

const CSS = `
#ld-screen{position:fixed;inset:0;z-index:10000;background:#000;display:flex;align-items:center;justify-content:center;font-family:Consolas,"Courier New",monospace;color:#fff;transition:opacity .5s ease}
#ld-screen.ld-hide{opacity:0;pointer-events:none}
#ld-screen.ld-gone{display:none}
.ld-box{text-align:center;width:min(460px,88vw)}
.ld-ring{position:relative;width:84px;height:84px;margin:0 auto 30px}
.ld-ring::before,.ld-ring::after{content:"";position:absolute;border-radius:50%;border:3px solid transparent}
.ld-ring::before{inset:0;border-top-color:#22c8ff;border-right-color:#22c8ff;animation:ld-spin 1s linear infinite;box-shadow:0 0 18px rgba(34,200,255,.35)}
.ld-ring::after{inset:16px;border-bottom-color:#4a3cff;border-left-color:#4a3cff;animation:ld-spin .7s linear infinite reverse}
.ld-title{font-size:26px;font-weight:900;letter-spacing:.22em;text-shadow:0 0 14px rgba(34,200,255,.55);animation:ld-pulse 1.8s ease-in-out infinite}
.ld-sub{font-size:13px;opacity:.7;margin-top:12px;min-height:18px;word-break:break-all}
.ld-dots span{opacity:0;animation:ld-dot 1.2s infinite}
.ld-dots span:nth-child(2){animation-delay:.2s}
.ld-dots span:nth-child(3){animation-delay:.4s}
.ld-bar{height:6px;margin:24px auto 10px;background:rgba(255,255,255,.12);border-radius:3px;overflow:hidden}
.ld-fill{height:100%;width:0;background:linear-gradient(90deg,#4a3cff,#22c8ff,#eaffff);box-shadow:0 0 10px #22c8ff;transition:width .2s linear}
.ld-count{font-size:12px;opacity:.6}
.ld-err{margin-top:16px;font-size:12px;color:#ff7373;white-space:pre-line;text-align:left;max-height:30vh;overflow:auto}
@keyframes ld-spin{to{transform:rotate(360deg)}}
@keyframes ld-pulse{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes ld-dot{0%,20%{opacity:0}40%,100%{opacity:1}}
`;

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function injectUI() {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const screen = document.createElement('div');
  screen.id = 'ld-screen';
  screen.innerHTML = `
    <div class="ld-box">
      <div class="ld-ring"></div>
      <div class="ld-title">ЗАГРУЗКА МОДЕЛЕЙ</div>
      <div class="ld-sub"><span id="ld-sub">подготовка</span><span class="ld-dots" id="ld-dots"><span>.</span><span>.</span><span>.</span></span></div>
      <div class="ld-bar"><div class="ld-fill" id="ld-fill"></div></div>
      <div class="ld-count" id="ld-count">0 / 0</div>
      <div class="ld-err" id="ld-err"></div>
    </div>`;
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
  const fill = $('ld-fill');
  const count = $('ld-count');
  const sub = $('ld-sub');
  const dots = $('ld-dots');
  const errBox = $('ld-err');

  const hide = () => {
    screen.classList.add('ld-hide');
    setTimeout(() => screen.classList.add('ld-gone'), 500);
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
  count.textContent = `0 / ${total}`;
  sub.textContent = total ? 'чтение списка фигур' : 'список фигур не найден';

  await Promise.all(files.map(async (f) => {
    try {
      const r = await fetch(new URL(f, JS_DIR));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await r.text();
    } catch (e) {
      errors.push(`${f} — ${e.message}`);
    }
    done++;
    fill.style.width = `${(done / total) * 100}%`;
    count.textContent = `${done} / ${total}`;
    sub.textContent = f.replace('./', '');
  }));

  const left = MIN_MS - (performance.now() - started);
  if (left > 0) await wait(left);

  dots.style.display = 'none';
  if (errors.length) {
    fill.style.background = '#ff5a5a';
    sub.textContent = 'часть файлов не загрузилась';
    errBox.textContent = errors.join('\n') + '\n\nнажмите, чтобы продолжить';
    screen.addEventListener('click', hide, { once: true });
    setTimeout(hide, 8000);
  } else {
    sub.textContent = total ? `готово: ${total} файлов` : 'готово';
    fill.style.width = '100%';
    await wait(300);
    hide();
  }
}

run().catch((e) => {
  console.error('loader:', e);
  const s = document.getElementById('ld-screen');
  if (s) s.remove();
});
