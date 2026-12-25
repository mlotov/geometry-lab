// ui.js — DOM и CSS панели управления. Геометрию и рисование не трогает.

const CSS = `
#panel{position:fixed;top:8px;right:8px;width:260px;max-height:calc(100vh - 16px);overflow:auto;z-index:10;box-sizing:border-box;padding:8px 10px;border:1px solid #333;border-radius:10px;background:rgba(18,18,18,.88);color:#ddd;font:12px/1.35 system-ui,"Segoe UI",sans-serif;backdrop-filter:blur(4px)}
html.light #panel{background:rgba(255,255,255,.92);color:#222;border-color:#bbb}
#panel .ph{display:flex;justify-content:space-between;align-items:center;gap:8px}
#panel .pt{font-size:11px;letter-spacing:.08em;opacity:.7}
#panel .tgl{width:auto!important;padding:0 10px!important}
#panel .sec{margin-top:8px;padding-top:6px;border-top:1px solid #333}
html.light #panel .sec{border-top-color:#ccc}
#panel .sec-t{font-size:10px;text-transform:uppercase;letter-spacing:.1em;opacity:.55;margin-bottom:4px}
#panel select,#panel button{width:100%;box-sizing:border-box;margin:2px 0;padding:4px 6px;border:1px solid #444;border-radius:6px;background:#222;color:inherit;font:inherit;cursor:pointer}
html.light #panel select,html.light #panel button{background:#f2f2f2;border-color:#bbb}
#panel button:disabled,#panel select:disabled{opacity:.4;cursor:default}
#panel .row{margin:4px 0}
#panel .row-top{display:flex;justify-content:space-between;font-size:11px;opacity:.85}
#panel input[type=range]{width:100%;margin:2px 0}
#panel .pair{display:flex;gap:6px}
#panel .pair button{flex:1}
#panel .hint{font-size:10px;opacity:.6;margin-top:4px;min-height:1.2em}
#pBody.collapsed{display:none}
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
  b.addEventListener('mousedown', e => e.preventDefault());
  return b;
}

function section(title) {
  const s = el('div', 'sec');
  s.append(el('div', 'sec-t', title));
  return s;
}

function sliderRow(parent, label, min, max, step, value) {
  const row = el('div', 'row');
  const out = el('span', '', '');
  const top = el('div', 'row-top');
  top.append(el('span', '', label), out);
  const input = document.createElement('input');
  input.type = 'range';
  input.min = min;
  input.max = max;
  input.step = step;
  input.value = value;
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

export function createPanel(shapeSelect, modes, presets) {
  const panel = el('div');
  panel.id = 'panel';

  const btnToggle = button('▾');
  btnToggle.className = 'tgl';
  const head = el('div', 'ph');
  head.append(el('span', 'pt', 'ПАНЕЛЬ · H'), btnToggle);

  const body = el('div');
  body.id = 'pBody';

  const secShape = section('Фигура');
  shapeSelect.style.width = '100%';
  secShape.append(shapeSelect);

  const secMode = section('Режим');
  const modeSel = el('select');
  modeSel.id = 'modeSelect';
  const hint = el('div', 'hint');
  secMode.append(modeSel, hint);
  fillModes(modeSel, modes, false);

  const secRot = section('Вращение');
  const rotSel = el('select');
  rotSel.id = 'rotPreset';
  for (const [id, p] of Object.entries(presets)) rotSel.add(new Option(p.label, id));
  rotSel.add(new Option('Своя скорость', 'custom'));
  rotSel.value = 'auto';
  secRot.append(rotSel);
  const sx = sliderRow(secRot, 'Скорость X', -4, 4, 0.05, 1.25);
  const sy = sliderRow(secRot, 'Скорость Y', -4, 4, 0.05, 1.75);
  const sz = sliderRow(secRot, 'Скорость Z', -4, 4, 0.05, 0);
  const ax = sliderRow(secRot, 'Угол X, °', 0, 359, 1, 0);
  const ay = sliderRow(secRot, 'Угол Y, °', 0, 359, 1, 0);
  const az = sliderRow(secRot, 'Угол Z, °', 0, 359, 1, 0);
  const btnResetRot = button('Сбросить углы');
  secRot.append(btnResetRot, el('div', 'hint', 'Тяните мышью по фигуре — вращение вручную'));

  const secView = section('Вид');
  const zoom = sliderRow(secView, 'Масштаб', 0.15, 1.8, 0.01, 0.65);
  const speed = sliderRow(secView, 'Скорость', 0.1, 5, 0.01, 1);
  const font = sliderRow(secView, 'Шрифт, px', 8, 22, 1, 14);
  const pair = el('div', 'pair');
  const btnBg = button('');
  const btnTrail = button('');
  pair.append(btnBg, btnTrail);
  secView.append(pair);

  body.append(secShape, secMode, secRot, secView);
  panel.append(head, body);
  document.body.append(panel);

  return {
    panel, body, btnToggle, shapeSel: shapeSelect, modeSel, hint, rotSel,
    sx, sy, sz, ax, ay, az, btnResetRot,
    zoom, speed, font, btnBg, btnTrail,
  };
}
