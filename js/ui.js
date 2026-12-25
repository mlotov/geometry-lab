// js/ui.js
// Панель управления и тема. Здесь только DOM и CSS, логика в main.js.

const CSS = `
html, body { background: #000; margin: 0; }
html.light, html.light body { background: #fff !important; }
#status { color: #8a8a8a; border-top: 1px solid #1f1f1f; }
html.light #status { color: #444; background: #fff; border-color: #e4e4e4; }

#panel {
  position: fixed; top: 12px; right: 12px; z-index: 20; width: 250px;
  font: 12px/1.45 "Segoe UI", system-ui, sans-serif; color: #ddd;
  background: rgba(18, 18, 18, 0.86); border: 1px solid #2c2c2c; border-radius: 12px;
  box-shadow: 0 10px 34px rgba(0, 0, 0, 0.5); backdrop-filter: blur(8px);
}
#panel .ph {
  display: flex; align-items: center; justify-content: space-between;
  padding: 9px 12px; border-bottom: 1px solid #262626;
}
#panel .ph .t { color: #eee; font-weight: 600; letter-spacing: 0.3px; }
#panel .ph .t small { color: #777; font-weight: 400; margin-left: 6px; }
#panel .pb { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 11px; }
#panel.collapsed .pb { display: none; }
#panel .row { display: flex; flex-direction: column; gap: 5px; }
#panel .lbl {
  display: flex; justify-content: space-between; align-items: center;
  color: #8d8d8d; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.7px;
}
#panel .lbl .val { color: #bbb; text-transform: none; letter-spacing: 0; font-variant-numeric: tabular-nums; }
#panel select, #panel button, #panel #shapeSelect {
  font: inherit; color: #eee; background: #1c1c1c; border: 1px solid #363636; border-radius: 7px;
  padding: 6px 8px; width: 100%; box-sizing: border-box; cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
#panel #shapeSelect { position: static !important; opacity: 1 !important; top: auto !important; right: auto !important; }
#panel button:hover, #panel select:hover { background: #252525; border-color: #4a4a4a; }
#panel select:focus, #panel button:focus-visible { outline: none; border-color: #6d8cff; }
#panel button:disabled, #panel select:disabled { opacity: 0.4; cursor: default; }
#panel .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
#panel input[type=range] { width: 100%; accent-color: #6d8cff; margin: 2px 0; }
#panel .ghost { width: auto; padding: 1px 9px; font-size: 14px; line-height: 1.2; }
#panel .hint { color: #666; font-size: 10.5px; line-height: 1.6; border-top: 1px solid #262626; padding-top: 9px; }

html.light #panel { background: rgba(255, 255, 255, 0.9); color: #222; border-color: #d6d6d6; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12); }
html.light #panel .ph { border-color: #e6e6e6; }
html.light #panel .ph .t { color: #111; }
html.light #panel .lbl { color: #777; }
html.light #panel .lbl .val { color: #333; }
html.light #panel select, html.light #panel button, html.light #panel #shapeSelect { background: #f5f5f5; color: #222; border-color: #cfcfcf; }
html.light #panel button:hover, html.light #panel select:hover { background: #ececec; }
html.light #panel .hint { color: #888; border-color: #e6e6e6; }
`;

export function installUI() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.append(st);
}

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids);
  return n;
}

// Список режимов в селекторе. В режиме частиц показывается одна строка
export function fillModes(sel, modes, particle) {
  if (particle) {
    sel.replaceChildren(new Option('Частицы (особая фигура)', 'particles'));
  } else {
    sel.replaceChildren(...modes.map((m, i) => {
      const o = new Option(`${i + 1}. ${m.label}`, 'm' + i);
      o.title = m.hint;
      return o;
    }));
  }
  sel.disabled = particle;
}

function row(label, ...content) {
  return el('div', { class: 'row' }, el('div', { class: 'lbl' }, label), ...content);
}

function slider(label, id, min, max, step) {
  const val = el('span', { class: 'val' });
  const input = el('input', { type: 'range', id, min: String(min), max: String(max), step: String(step) });
  const wrap = el('div', { class: 'row' }, el('div', { class: 'lbl' }, label, val), input);
  return { wrap, input, val };
}

export function createPanel(shapeSelect, modes) {
  const btnToggle = el('button', { type: 'button', class: 'ghost', title: 'Свернуть панель (H)' }, '−');
  const head = el('div', { class: 'ph' },
    el('div', { class: 't' }, 'Rotating Shapes', el('small', {}, 'ASCII 3D')),
    btnToggle);

  const modeSel = el('select', { id: 'modeSelect', title: 'Режим отрисовки (M)' });
  fillModes(modeSel, modes, false);

  const btnBg = el('button', { type: 'button' }, '');
  const btnTrail = el('button', { type: 'button' }, '');
  const btns = el('div', { class: 'grid2' }, btnBg, btnTrail);

  const z = slider('Масштаб', 'rZoom', 0.15, 1.8, 0.01);
  const s = slider('Скорость', 'rSpeed', 0.1, 5, 0.01);
  const f = slider('Шрифт', 'rFont', 8, 22, 1);

  const hint = el('div', { class: 'hint' },
    'N/P фигура · M режим · 1–0 режимы · B фон · T след · [ ] шрифт · Z/X зум · ←/→ скорость · ↑/↓ FPS · R реверс · Space пауза · D глубина · H панель · Esc сброс');

  const body = el('div', { id: 'pBody', class: 'pb' },
    row('Фигура', shapeSelect),
    row('Режим', modeSel),
    btns,
    z.wrap, s.wrap, f.wrap,
    hint);

  const panel = el('div', { id: 'panel' }, head, body);
  document.body.append(panel);

  // Кнопки не забирают фокус, иначе Space нажмёт кнопку вместо паузы
  for (const b of [btnToggle, btnBg, btnTrail]) {
    b.addEventListener('mousedown', (e) => e.preventDefault());
  }

  return {
    panel, btnToggle, modeSel, btnBg, btnTrail,
    rZoom: z.input, vZoom: z.val,
    rSpeed: s.input, vSpeed: s.val,
    rFont: f.input, vFont: f.val,
  };
}
