// js/ui.js — пульт управления, браузер фигур и стили интерфейса.
// Геометрию и рисование не трогает.

const CSS = `
:root{
  --rail:316px;
  --panel:#080d11;
  --panel-2:#0c1419;
  --line:#1b2a30;
  --line-2:#2b414a;
  --text:#e7f2f1;
  --muted:#82989d;
  --dim:#566b72;
  --accent:#22c8ff;
  --accent-soft:rgba(34,200,255,.12);
  --accent-ink:#04141c;
  --font-display:"Bahnschrift","DIN Alternate","Segoe UI Variable Display","Trebuchet MS",sans-serif;
  --font-ui:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;
  --font-mono:"Cascadia Code","Cascadia Mono",Consolas,"Courier New",monospace;
}
html.light{
  --panel:#f3f5f2;
  --panel-2:#e8eeeb;
  --line:#cdd8d5;
  --line-2:#a9bcba;
  --text:#0e1c20;
  --muted:#4f686e;
  --dim:#7f959a;
  --accent:#067fa8;
  --accent-soft:rgba(6,127,168,.12);
  --accent-ink:#ffffff;
}
#shapeSelect,#modeSelect{position:absolute!important;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none}
#status{
  position:fixed;left:0;bottom:0;right:var(--rail);z-index:15;
  height:32px;box-sizing:border-box;padding:0 16px;
  display:flex;align-items:center;
  border-top:1px solid var(--line);background:var(--panel);color:var(--muted);
  font:11px/1 var(--font-mono);letter-spacing:.01em;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  pointer-events:none;
}
html.light #status{color:var(--muted)}

#panel{
  position:fixed;top:0;right:0;bottom:0;width:var(--rail);z-index:20;
  box-sizing:border-box;display:flex;flex-direction:column;
  background:var(--panel);border-left:1px solid var(--line);color:var(--text);
  font:13px/1.45 var(--font-ui);
  transition:width .18s ease;
}
.p-head{
  flex:none;height:52px;display:flex;align-items:center;justify-content:space-between;
  gap:8px;padding:0 10px 0 16px;border-bottom:1px solid var(--line);
}
.p-brand{
  display:flex;align-items:center;gap:10px;min-width:0;
  font:600 13px var(--font-display);letter-spacing:.16em;text-transform:uppercase;
  white-space:nowrap;color:var(--text);
}
.p-brand i{flex:none;display:block;width:8px;height:8px;background:var(--accent)}
.p-brand span{overflow:hidden;text-overflow:ellipsis}
#panel.is-collapsed .p-brand span{display:none}
.icon-btn{
  flex:none;width:32px;height:32px;display:grid;place-items:center;
  border:1px solid transparent;background:none;color:var(--muted);
  cursor:pointer;border-radius:2px;
}
.icon-btn:hover{color:var(--text);border-color:var(--line-2)}
.icon-btn svg{display:block;transition:transform .18s ease}
#panel.is-collapsed .icon-btn svg{transform:rotate(180deg)}

.p-body{
  flex:1;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;
  padding:0 16px 18px;scrollbar-width:thin;scrollbar-color:var(--line-2) transparent;
}
#panel.is-collapsed .p-body{display:none}
.sec{padding:11px 0 2px;border-top:1px solid var(--line)}
.p-body>.sec:first-child{border-top:0;padding-top:12px}
.sec-t{
  display:flex;align-items:baseline;justify-content:space-between;gap:8px;
  margin:0 0 7px;font:500 12px var(--font-display);letter-spacing:.05em;color:var(--muted);
}
.sec-t small{font:10.5px var(--font-mono);color:var(--dim);letter-spacing:0}

.shape-btn{
  width:100%;height:42px;display:flex;align-items:center;gap:10px;
  padding:0 10px 0 12px;box-sizing:border-box;text-align:left;
  background:var(--panel-2);border:1px solid var(--line-2);border-radius:2px;
  color:var(--text);font:12.5px var(--font-mono);cursor:pointer;
}
.shape-btn .sn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.shape-btn .sc{flex:none;font:10.5px var(--font-mono);color:var(--dim);white-space:nowrap}
.shape-btn:hover{border-color:var(--accent)}
.shape-btn .ic{flex:none;width:14px;height:14px;color:var(--dim)}
.shape-btn:hover .ic{color:var(--accent)}

.modes{
  display:grid;grid-template-columns:1fr 1fr;gap:1px;overflow-y:auto;
  padding:1px;box-sizing:border-box;border:1px solid var(--line);background:var(--panel-2);
  scrollbar-width:thin;scrollbar-color:var(--line-2) transparent;
}
.mode{
  display:flex;align-items:center;gap:7px;height:23px;min-width:0;padding:0 8px;
  border:0;border-radius:1px;background:none;color:var(--muted);
  font:12px var(--font-ui);text-align:left;cursor:pointer;
}
.mode b{flex:none;font:10px var(--font-mono);font-weight:400;color:var(--dim)}
.mode span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mode:hover{color:var(--text);background:rgba(130,152,157,.1)}
.mode[aria-pressed="true"]{background:var(--accent-soft);color:var(--text);box-shadow:inset 2px 0 0 var(--accent)}
.mode[aria-pressed="true"] b{color:var(--accent)}
.mode:disabled{opacity:.38;cursor:default}
.mode:disabled:hover{background:none;color:var(--muted)}
.hint{min-height:1.3em;margin:6px 0 0;font-size:11px;color:var(--muted)}

.row{margin:9px 0 0}
.row:first-of-type{margin-top:4px}
.row-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:5px}
.row-top span{font-size:12px;color:var(--muted)}
.row-top output{font:11px var(--font-mono);color:var(--text);font-variant-numeric:tabular-nums}
input[type=range]{
  -webkit-appearance:none;appearance:none;display:block;width:100%;height:16px;margin:0;
  background:transparent;cursor:pointer;
}
input[type=range]::-webkit-slider-runnable-track{height:2px;background:var(--line-2)}
input[type=range]::-webkit-slider-thumb{
  -webkit-appearance:none;width:8px;height:14px;margin-top:-6px;border:0;border-radius:1px;
  background:var(--text);
}
input[type=range]:hover::-webkit-slider-thumb,input[type=range]:active::-webkit-slider-thumb{background:var(--accent)}
input[type=range]::-moz-range-track{height:2px;background:var(--line-2)}
input[type=range]::-moz-range-thumb{width:8px;height:14px;border:0;border-radius:1px;background:var(--text)}
input[type=range]:hover::-moz-range-thumb{background:var(--accent)}
input[type=range]:focus-visible{outline:1px solid var(--accent);outline-offset:3px}

.lbl{display:block;margin:11px 0 5px;font-size:11.5px;color:var(--muted)}
.seg{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line-2);border-radius:2px;background:var(--panel-2)}
.seg button{
  height:28px;border:0;background:none;color:var(--muted);
  font:12px var(--font-ui);cursor:pointer;
}
.seg button+button{border-left:1px solid var(--line-2)}
.seg button:hover{color:var(--text)}
.seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.sw{
  width:100%;height:30px;display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:0 10px 0 12px;box-sizing:border-box;border:1px solid var(--line-2);border-radius:2px;
  background:var(--panel-2);color:var(--text);font:12px var(--font-ui);cursor:pointer;
}
.sw i{flex:none;display:block;position:relative;width:26px;height:12px;border:1px solid var(--line-2)}
.sw i::after{content:"";position:absolute;top:1px;left:1px;width:8px;height:8px;background:var(--muted);transition:left .15s ease}
.sw[aria-checked="true"] i{border-color:var(--accent)}
.sw[aria-checked="true"] i::after{left:13px;background:var(--accent)}
.sw:disabled{opacity:.4;cursor:default}

.sel{
  width:100%;height:34px;box-sizing:border-box;padding:0 28px 0 10px;border-radius:2px;
  -webkit-appearance:none;appearance:none;cursor:pointer;
  background:var(--panel-2) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%2382989d' stroke-width='1.5'/%3E%3C/svg%3E") no-repeat right 10px center;
  border:1px solid var(--line-2);color:var(--text);font:12px var(--font-ui);
}
html.light .sel{
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%234f686e' stroke-width='1.5'/%3E%3C/svg%3E");
}
.sel:hover{border-color:var(--accent)}
.btn{
  width:100%;height:32px;border:1px solid var(--line-2);border-radius:2px;
  background:none;color:var(--text);font:12px var(--font-ui);cursor:pointer;
}
.btn:hover{border-color:var(--accent);color:var(--accent)}

details.sec summary{
  list-style:none;display:flex;align-items:center;justify-content:space-between;
  padding:2px 0;cursor:pointer;font:500 12px var(--font-display);
  letter-spacing:.05em;color:var(--muted);
}
details.sec summary::-webkit-details-marker{display:none}
details.sec summary:hover{color:var(--text)}
details.sec summary::after{
  content:"";flex:none;width:6px;height:6px;margin-right:2px;
  border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;
  transform:rotate(-45deg);transition:transform .15s ease;
}
details.sec[open] summary::after{transform:rotate(45deg)}
details.sec[open] summary{margin-bottom:7px}
details.sec{padding-bottom:8px}

.keys{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;margin:10px 0 2px}
.key{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--muted)}
kbd{
  flex:none;font:10px var(--font-mono);color:var(--text);white-space:nowrap;
  padding:1px 5px;border:1px solid var(--line-2);border-radius:2px;background:var(--panel-2);
}

#sp{position:fixed;inset:0;z-index:60;display:none;place-items:center;background:rgba(2,5,8,.78)}
#sp.open{display:grid}
.sp-box{
  width:min(860px,calc(100vw - 32px));height:min(620px,calc(100vh - 40px));
  display:flex;flex-direction:column;box-sizing:border-box;
  background:var(--panel);border:1px solid var(--line-2);color:var(--text);
  font-family:var(--font-ui);box-shadow:0 28px 70px rgba(0,0,0,.55);
}
.sp-top{display:flex;align-items:center;gap:12px;padding:10px 12px;border-bottom:1px solid var(--line)}
.sp-search{
  flex:1;min-width:0;height:36px;display:flex;align-items:center;gap:9px;
  padding:0 10px;box-sizing:border-box;border:1px solid var(--line-2);border-radius:2px;background:var(--panel-2);
}
.sp-search:focus-within{border-color:var(--accent)}
.sp-search svg{flex:none;width:14px;height:14px;color:var(--dim)}
.sp-search input{
  flex:1;min-width:0;height:100%;border:0;outline:0;background:none;
  color:var(--text);font:13px var(--font-mono);
}
.sp-search input::placeholder{color:var(--dim)}
.sp-count{flex:none;font:11px var(--font-mono);color:var(--dim);white-space:nowrap}
.sp-cats{
  flex:none;display:flex;gap:6px;overflow-x:auto;padding:10px 12px;
  border-bottom:1px solid var(--line);scrollbar-width:none;
}
.sp-cats::-webkit-scrollbar{display:none}
.sp-cat{
  flex:none;height:26px;padding:0 10px;border:1px solid var(--line-2);border-radius:2px;
  background:none;color:var(--muted);font:11.5px var(--font-ui);white-space:nowrap;cursor:pointer;
}
.sp-cat:hover{color:var(--text);border-color:var(--accent)}
.sp-cat[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.sp-list{
  flex:1;min-height:0;overflow-y:auto;padding:6px;box-sizing:border-box;
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px;align-content:start;
  scrollbar-width:thin;scrollbar-color:var(--line-2) transparent;
}
.sp-item{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  height:30px;padding:0 10px;border:0;border-radius:2px;background:none;
  color:var(--text);font:12px var(--font-mono);text-align:left;cursor:pointer;min-width:0;
}
.sp-item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-item small{flex:none;font:10.5px var(--font-ui);color:var(--dim);white-space:nowrap}
.sp-item:hover,.sp-item.act{background:var(--accent-soft)}
.sp-item.act{box-shadow:inset 2px 0 0 var(--accent)}
.sp-item.cur span{color:var(--accent)}
.sp-empty{grid-column:1/-1;padding:36px 16px;text-align:center;color:var(--muted);font-size:13px}
.sp-empty b{display:block;margin-top:4px;font:12px var(--font-mono);color:var(--dim);font-weight:400}
.sp-foot{
  flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:8px 12px;border-top:1px solid var(--line);font-size:11px;color:var(--dim);
}
.sp-foot span{display:flex;align-items:center;gap:6px;white-space:nowrap}

:focus-visible{outline:1px solid var(--accent);outline-offset:2px}
button:focus:not(:focus-visible){outline:none}

@media (max-width:760px){
  /* на узком экране пульт становится нижней шторкой */
  #status{display:none}
  #panel{top:auto;left:0;right:0;bottom:0;width:100%!important;height:auto;max-height:56vh;border-left:0;border-top:1px solid var(--line)}
  #panel .p-head{height:48px}
  #panel .p-body{max-height:calc(56vh - 48px)}
  #panel.is-collapsed{height:48px}
  #panel.is-collapsed .p-body{display:none}
  #panel.is-collapsed .p-brand span{display:inline}
  #panel .icon-btn svg{transform:rotate(90deg)}
  #panel.is-collapsed .icon-btn svg{transform:rotate(-90deg)}
  .modes{height:120px;overflow-y:auto}
  .mode{height:27px}
  #sp.open{place-items:stretch}
  .sp-box{width:100vw;height:100vh;border:0;box-shadow:none}
  .sp-list{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){
  #panel,.icon-btn svg,.sw i::after,details.sec summary::after{transition:none}
}
`;

export function installUI() {
  if (document.getElementById('ui-style')) return;
  const s = document.createElement('style');
  s.id = 'ui-style';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

function button(text) {
  const b = el('button', '', text);
  b.type = 'button';
  b.addEventListener('mousedown', (e) => e.preventDefault());
  return b;
}

function section(title, extra) {
  const s = el('section', 'sec');
  const t = el('div', 'sec-t');
  t.append(el('span', '', title));
  if (extra) t.append(el('small', '', extra));
  s.append(t);
  return s;
}

function sliderRow(parent, label, min, max, step, value) {
  const row = el('div', 'row');
  const out = el('output', '', '');
  const top = el('div', 'row-top');
  top.append(el('span', '', label), out);
  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.step = step;
  input.value = value;
  input.setAttribute('aria-label', label);
  row.append(top, input);
  parent.append(row);
  return { input, out };
}

export function fillModes(sel, modes, particle) {
  sel.innerHTML = '';
  if (particle) {
    sel.add(new Option('Частицы (особая фигура)', 'particles'));
    sel.disabled = true;
    return;
  }
  sel.disabled = false;
  modes.forEach((m, i) => sel.add(new Option(`${i + 1}. ${m.label}`, 'm' + i)));
}

const ICON_CHEVRON = '<svg class="ic" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 2.5L9.5 7 5 11.5"/></svg>';
const ICON_SEARCH = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="6" cy="6" r="4.2"/><path d="M9.2 9.2L12.6 12.6"/></svg>';
const ICON_TOGGLE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';

const KEYS = [
  ['N / P', 'фигура'],
  ['/', 'поиск фигуры'],
  ['M', 'режим'],
  ['Space', 'пауза'],
  ['B', 'фон'],
  ['T', 'след'],
  ['H', 'пульт'],
  ['R', 'реверс'],
  ['D', 'глубина'],
  ['V', 'макс. графика'],
  ['Z / X', 'масштаб'],
  ['[ / ]', 'шрифт'],
  ['FPS ↑ ↓', 'кадры в секунду'],
  ['← →', 'скорость'],
  ['C', 'сброс углов'],
  ['Esc', 'сброс вида'],
];

export function createPanel(shapeSelect, modes, presets) {
  // --- скрытые нативные контролы, к которым привязан main.js ---
  shapeSelect.setAttribute('tabindex', '-1');
  shapeSelect.setAttribute('aria-hidden', 'true');

  const panel = el('div');
  panel.id = 'panel';

  const btnToggle = button('');
  btnToggle.className = 'icon-btn';
  btnToggle.innerHTML = ICON_TOGGLE;
  btnToggle.setAttribute('aria-label', 'Скрыть пульт');
  btnToggle.setAttribute('aria-expanded', 'true');

  const head = el('div', 'p-head');
  const brand = el('div', 'p-brand');
  const mark = el('i');
  brand.append(mark, el('span', '', 'Geometry Lab'));

  const body = el('div', 'p-body');

  // --- фигура ---
  const secShape = section('Фигура');
  const shapeBtn = button('');
  shapeBtn.className = 'shape-btn';
  shapeBtn.innerHTML = `<span class="sn"></span><span class="sc"></span>${ICON_CHEVRON}`;
  shapeBtn.setAttribute('aria-label', 'Открыть список фигур');
  const shapeName = shapeBtn.querySelector('.sn');
  const shapeMeta = shapeBtn.querySelector('.sc');
  secShape.append(shapeBtn);

  // --- режим ---
  const secMode = section('Режим');
  const modeGrid = el('div', 'modes');
  const modeBtns = modes.map((m, i) => {
    const b = button('');
    b.className = 'mode';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span></span>`;
    b.querySelector('span').textContent = m.label;
    b.addEventListener('click', () => {
      if (b.disabled) return;
      modeSel.value = 'm' + i;
      modeSel.dispatchEvent(new Event('change', { bubbles: true }));
    });
    modeGrid.append(b);
    return b;
  });
  const modeSel = document.createElement('select');
  modeSel.id = 'modeSelect';
  modeSel.setAttribute('tabindex', '-1');
  modeSel.setAttribute('aria-hidden', 'true');
  const hint = el('div', 'hint');
  secMode.append(modeGrid, modeSel, hint);
  fillModes(modeSel, modes, false);

  // --- вид ---
  const secView = section('Вид');
  const zoom = sliderRow(secView, 'Масштаб', 0.15, 1.8, 0.01, 0.65);
  const speed = sliderRow(secView, 'Скорость', 0.1, 5, 0.01, 1);
  const font = sliderRow(secView, 'Шрифт, px', 8, 22, 1, 14);

  secView.append(el('span', 'lbl', 'Фон'));
  const seg = el('div', 'seg');
  const bgBtns = [['0', 'Тёмный'], ['1', 'Светлый']].map(([val, text]) => {
    const b = button(text);
    b.dataset.val = val;
    b.setAttribute('aria-pressed', 'false');
    seg.append(b);
    return b;
  });
  secView.append(seg);

  secView.append(el('span', 'lbl', 'След'));
  const btnTrail = button('');
  btnTrail.className = 'sw';
  btnTrail.setAttribute('role', 'switch');
  btnTrail.setAttribute('aria-checked', 'false');
  btnTrail.innerHTML = '<span>Шлейф частиц</span><i></i>';
  secView.append(btnTrail);

  // --- вращение (свёрнуто) ---
  const detRot = document.createElement('details');
  detRot.className = 'sec';
  const sumRot = document.createElement('summary');
  sumRot.textContent = 'Вращение';
  detRot.append(sumRot);
  const rotSel = document.createElement('select');
  rotSel.id = 'rotPreset';
  rotSel.className = 'sel';
  rotSel.setAttribute('aria-label', 'Пресет вращения');
  for (const [id, p] of Object.entries(presets)) rotSel.add(new Option(p.label, id));
  rotSel.add(new Option('Своя скорость', 'custom'));
  rotSel.value = 'auto';
  detRot.append(rotSel);
  const sx = sliderRow(detRot, 'Скорость X', -4, 4, 0.05, 1.25);
  const sy = sliderRow(detRot, 'Скорость Y', -4, 4, 0.05, 1.75);
  const sz = sliderRow(detRot, 'Скорость Z', -4, 4, 0.05, 0);
  const ax = sliderRow(detRot, 'Угол X, °', 0, 359, 1, 0);
  const ay = sliderRow(detRot, 'Угол Y, °', 0, 359, 1, 0);
  const az = sliderRow(detRot, 'Угол Z, °', 0, 359, 1, 0);
  const btnResetRot = button('Сбросить углы');
  btnResetRot.className = 'btn';
  detRot.append(el('div', 'hint', 'Тяните мышью по фигуре — вращение вручную'), btnResetRot);

  // --- клавиши (свёрнуто) ---
  const detKeys = document.createElement('details');
  detKeys.className = 'sec';
  const sumKeys = document.createElement('summary');
  sumKeys.textContent = 'Клавиши';
  detKeys.append(sumKeys);
  const keys = el('div', 'keys');
  for (const [k, what] of KEYS) {
    const row = el('div', 'key');
    row.append(el('span', '', what), el('kbd', '', k));
    keys.append(row);
  }
  detKeys.append(keys);

  body.append(secShape, secMode, secView, detRot, detKeys);
  panel.append(head, body);
  head.append(brand, btnToggle);
  document.body.append(panel);

  // --- браузер фигур ---
  const sp = el('div');
  sp.id = 'sp';
  sp.setAttribute('role', 'dialog');
  sp.setAttribute('aria-modal', 'true');
  sp.setAttribute('aria-label', 'Список фигур');
  sp.innerHTML = `
    <div class="sp-box">
      <div class="sp-top">
        <label class="sp-search">${ICON_SEARCH}<input id="spSearch" type="search" placeholder="Поиск фигуры" autocomplete="off" spellcheck="false" aria-label="Поиск фигуры"></label>
        <span class="sp-count" id="spCount"></span>
      </div>
      <div class="sp-cats" id="spCats"></div>
      <div class="sp-list" id="spList" role="listbox" aria-label="Фигуры"></div>
      <div class="sp-foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> выбор</span>
        <span><kbd>Enter</kbd> показать</span>
        <span><kbd>Esc</kbd> закрыть</span>
      </div>
    </div>`;
  document.body.append(sp);
  const spSearch = sp.querySelector('#spSearch');
  const spCount = sp.querySelector('#spCount');
  const spCats = sp.querySelector('#spCats');
  const spList = sp.querySelector('#spList');

  // данные фигур из нативного списка (порядок и категории оттуда же)
  const entries = [];
  for (const og of shapeSelect.querySelectorAll('optgroup')) {
    const cat = og.label.replace(/\s*\(\d+\)\s*$/, '');
    for (const o of og.querySelectorAll('option')) entries.push({ name: o.value, cat });
  }
  const cats = ['Все'];
  for (const e of entries) if (!cats.includes(e.cat)) cats.push(e.cat);
  let curCat = 'Все';
  let curName = '';
  let visible = [];
  let active = -1;

  const catBtns = cats.map((c) => {
    const b = button(c);
    b.className = 'sp-cat';
    b.dataset.cat = c;
    b.setAttribute('aria-pressed', c === 'Все' ? 'true' : 'false');
    b.addEventListener('click', () => {
      curCat = c;
      for (const x of catBtns) x.setAttribute('aria-pressed', String(x.dataset.cat === curCat));
      renderSp();
      spSearch.focus();
    });
    spCats.append(b);
    return b;
  });

  function updateSpCount() {
    spCount.textContent = visible.length === entries.length
      ? `${entries.length} фигур`
      : `${visible.length} из ${entries.length}`;
  }

  function setActive(i) {
    if (!visible.length) return;
    active = Math.max(0, Math.min(visible.length - 1, i));
    const nodes = spList.querySelectorAll('.sp-item');
    nodes.forEach((n, k) => n.classList.toggle('act', k === active));
    const node = nodes[active];
    if (node) node.scrollIntoView({ block: 'nearest' });
  }

  function choose(name) {
    closePicker();
    shapeSelect.value = name;
    shapeSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function renderSp() {
    const q = spSearch.value.trim().toLowerCase();
    visible = entries.filter((e) => {
      if (curCat !== 'Все' && e.cat !== curCat) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.cat.toLowerCase().includes(q);
    });
    active = -1;
    updateSpCount();
    if (!visible.length) {
      spList.innerHTML = `<div class="sp-empty">Ничего не нашлось<b>${escapeHtml(spSearch.value.trim())}</b></div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    visible.forEach((e, i) => {
      const b = button('');
      b.className = 'sp-item' + (e.name === curName ? ' cur' : '');
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', String(e.name === curName));
      const nm = el('span', '', e.name);
      b.append(nm, el('small', '', e.cat));
      b.addEventListener('click', () => choose(e.name));
      b.addEventListener('mouseenter', () => {
        active = i;
        spList.querySelectorAll('.sp-item').forEach((n, k) => n.classList.toggle('act', k === i));
      });
      frag.append(b);
    });
    spList.innerHTML = '';
    spList.append(frag);
  }

  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let pickerOpen = false;
  let lastFocus = null;

  function openPicker() {
    if (pickerOpen) return;
    pickerOpen = true;
    lastFocus = document.activeElement;
    spSearch.value = '';
    curCat = 'Все';
    for (const x of catBtns) x.setAttribute('aria-pressed', String(x.dataset.cat === 'Все'));
    renderSp();
    sp.classList.add('open');
    spSearch.focus();
    const curIdx = visible.findIndex((e) => e.name === curName);
    if (curIdx >= 0) {
      active = curIdx;
      const node = spList.querySelectorAll('.sp-item')[curIdx];
      node.classList.add('act');
      node.scrollIntoView({ block: 'center' });
    }
  }

  function closePicker() {
    if (!pickerOpen) return;
    pickerOpen = false;
    sp.classList.remove('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  shapeBtn.addEventListener('click', openPicker);
  sp.addEventListener('mousedown', (e) => { if (e.target === sp) closePicker(); });
  spSearch.addEventListener('input', renderSp);
  spSearch.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active < 0 ? 0 : active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active < 0 ? visible.length - 1 : active - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (!visible.length) return;
      const pick = visible[active >= 0 ? active : 0];
      if (pick) choose(pick.name);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (pickerOpen && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePicker();
    }
  }, true);

  // --- синхронизация с состоянием приложения ---
  const prev = {};
  const root = document.documentElement;

  function sync(s) {
    if (s.shape !== prev.shape) {
      curName = s.shape;
      shapeName.textContent = s.shape;
      const idx = entries.findIndex((e) => e.name === s.shape);
      shapeMeta.textContent = idx >= 0 ? `${String(idx + 1).padStart(3, '0')} / ${entries.length}` : '';
      if (pickerOpen) renderSp();
      prev.shape = s.shape;
    }
    if (s.modeIdx !== prev.modeIdx || s.isParticle !== prev.isParticle) {
      modeBtns.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(!s.isParticle && i === s.modeIdx));
        b.disabled = s.isParticle;
      });
      prev.modeIdx = s.modeIdx;
      prev.isParticle = s.isParticle;
    }
    if (s.hint !== prev.hint) {
      hint.textContent = s.hint;
      prev.hint = s.hint;
    }
    if (s.light !== prev.light) {
      bgBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.val === '1') === s.light)));
      prev.light = s.light;
    }
    if (s.trailOn !== prev.trailOn || s.isParticle !== prev.isParticle) {
      btnTrail.setAttribute('aria-checked', String(!!s.trailOn));
      btnTrail.disabled = !s.isParticle;
      prev.trailOn = s.trailOn;
    }
    if (s.panelOpen !== prev.panelOpen) {
      panel.classList.toggle('is-collapsed', !s.panelOpen);
      btnToggle.setAttribute('aria-expanded', String(s.panelOpen));
      btnToggle.setAttribute('aria-label', s.panelOpen ? 'Скрыть пульт' : 'Показать пульт');
      root.style.setProperty('--rail', s.panelOpen ? '316px' : '52px');
      prev.panelOpen = s.panelOpen;
    }
  }

  return {
    panel, body, btnToggle, shapeSel: shapeSelect, modeSel, hint, rotSel,
    sx, sy, sz, ax, ay, az, btnResetRot,
    zoom, speed, font, bgBtns, btnTrail,
    sync, openPicker, closePicker, isPickerOpen: () => pickerOpen,
  };
}
