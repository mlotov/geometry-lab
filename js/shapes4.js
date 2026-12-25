// js/shapes4.js
// Пакет 4: 10 каркасных фигур. Формат: { verts: [[x,y,z], ...], edges: [a,b, a,b, ...] }

const TAU = Math.PI * 2;

function path(pts, closed = false) {
  const edges = [];
  for (let i = 0; i + 1 < pts.length; i++) edges.push(i, i + 1);
  if (closed && pts.length > 2) edges.push(pts.length - 1, 0);
  return { verts: pts, edges };
}

function merge(parts) {
  const verts = [], edges = [];
  for (const p of parts) {
    const off = verts.length;
    for (const v of p.verts) verts.push(v);
    for (const e of p.edges) edges.push(e + off);
  }
  return { verts, edges };
}

// Окружность в плоскости XY на высоте z
function circle(r, n, z = 0) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const t = TAU * k / n;
    pts.push([r * Math.cos(t), r * Math.sin(t), z]);
  }
  return pts;
}

// Параллелепипед с центром (cx, cy, cz) и полуосями hx, hy, hz
function box(cx, cy, cz, hx, hy, hz) {
  const verts = [];
  for (let i = 0; i < 8; i++) {
    verts.push([
      cx + (i & 1 ? hx : -hx),
      cy + (i & 2 ? hy : -hy),
      cz + (i & 4 ? hz : -hz),
    ]);
  }
  const edges = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++) {
      const d = i ^ j;
      if (d === 1 || d === 2 || d === 4) edges.push(i, j);
    }
  return { verts, edges };
}

// Поворот вокруг оси Y
function rotY(verts, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return verts.map(([x, y, z]) => [x * c + z * s, y, -x * s + z * c]);
}

// Тело вращения по профилю [[r, y], ...]
function lathe(profile, n) {
  const verts = [], edges = [], m = profile.length;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    for (const [r, y] of profile) verts.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * m + j;
      if (j + 1 < m) edges.push(a, a + 1);
      edges.push(a, ((i + 1) % n) * m + j);
    }
  return { verts, edges };
}

// ---------- Фигуры ----------

// 12 циклоидных дуг, повёрнутых вокруг оси Y
function cycloid_wheel() {
  const parts = [], r = 0.32;
  for (let k = 0; k < 12; k++) {
    const a = Math.PI * k / 12, pts = [];
    for (let j = 0; j <= 90; j++) {
      const t = TAU * j / 90;
      const x = r * (t - Math.sin(t)) - Math.PI * r;
      const y = r * (1 - Math.cos(t)) - r;
      pts.push([x * Math.cos(a), y, x * Math.sin(a)]);
    }
    parts.push(path(pts));
  }
  return merge(parts);
}

// Четыре локсодромы на сфере (кривые постоянного курса) и экватор
function loxodrome() {
  const parts = [];
  for (let arm = 0; arm < 4; arm++) {
    const pts = [];
    for (let k = 0; k <= 160; k++) {
      const th = 0.12 + (Math.PI - 0.24) * k / 160;
      const ph = arm * Math.PI / 2 + 2 * Math.log(Math.tan(th / 2));
      pts.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]);
    }
    parts.push(path(pts));
  }
  const eq = [];
  for (let k = 0; k < 72; k++) {
    const t = TAU * k / 72;
    eq.push([Math.cos(t), 0, Math.sin(t)]);
  }
  parts.push(path(eq, true));
  return merge(parts);
}

// Куб внутри куба, внутренний повёрнут на 45°, восемь соединительных рёбер
function cube_in_cube() {
  const outer = box(0, 0, 0, 1, 1, 1);
  const inner = box(0, 0, 0, 0.55, 0.55, 0.55);
  inner.verts = rotY(inner.verts, Math.PI / 4);
  const m = merge([outer, inner]);
  for (let i = 0; i < 8; i++) m.edges.push(i, 8 + i);
  return m;
}

// Колесо обозрения: обод, 16 спиц, 16 кабинок, ось и опоры
function ferris_wheel() {
  const parts = [];
  parts.push(path(circle(1, 72), true));
  parts.push(path(circle(0.12, 16), true));
  for (let k = 0; k < 16; k++) {
    const a = TAU * k / 16, x = Math.cos(a), y = Math.sin(a);
    parts.push(path([[0, 0, 0], [x, y, 0]]));
    parts.push(path([[x, y, 0], [x, y - 0.12, 0]]));
    parts.push(box(x, y - 0.22, 0, 0.09, 0.1, 0.09));
  }
  parts.push(path([[0, 0, -0.3], [0, 0, 0.3]]));
  for (const z of [-0.3, 0.3]) {
    parts.push(path([[-0.8, -1.6, z], [0, 0, z], [0.8, -1.6, z]]));
    parts.push(path([[-0.4, -0.8, z], [0.4, -0.8, z]]));
  }
  for (const x of [-0.8, 0.8]) parts.push(path([[x, -1.6, -0.3], [x, -1.6, 0.3]]));
  return merge(parts);
}

// Циферблат: два обода, 60 делений, часовая, минутная и секундная стрелки
function clock_face() {
  const parts = [];
  const top = circle(1, 96), bot = circle(1, 96, -0.12);
  parts.push(path(top, true));
  parts.push(path(bot, true));
  for (let k = 0; k < 96; k += 8) parts.push(path([top[k], bot[k]]));
  parts.push(path(circle(0.85, 96), true));
  for (let k = 0; k < 60; k++) {
    const a = TAU * k / 60;
    const r0 = k % 5 === 0 ? 0.72 : 0.86;
    parts.push(path([
      [r0 * Math.cos(a), r0 * Math.sin(a), 0],
      [0.96 * Math.cos(a), 0.96 * Math.sin(a), 0],
    ]));
  }
  const hand = (len, t) => {
    const a = Math.PI / 2 - TAU * t;
    return path([[0, 0, 0.04], [len * Math.cos(a), len * Math.sin(a), 0.04]]);
  };
  parts.push(hand(0.5, 0.85));
  parts.push(hand(0.8, 42 / 60));
  parts.push(hand(0.9, 50 / 60));
  parts.push(path(circle(0.06, 12, 0.05), true));
  return merge(parts);
}

// Дракон Хартера–Хейтуэя, 10 итераций (1023 сегмента), с волной по глубине
function dragon_curve() {
  let s = [];
  for (let it = 0; it < 10; it++) s = [...s, 1, ...s.slice().reverse().map(x => -x)];
  const pts = [[0, 0, 0]];
  let x = 0, y = 0, a = 0;
  for (let i = 0; i < s.length; i++) {
    a += s[i] * Math.PI / 2;
    x += Math.cos(a);
    y += Math.sin(a);
    pts.push([x, y, 0.25 * Math.sin(i * 0.02)]);
  }
  return path(pts);
}

// Ракета: корпус, иллюминатор и четыре стабилизатора
function rocket() {
  const body = lathe([
    [0, 1.2], [0.12, 1.1], [0.22, 0.95], [0.29, 0.75], [0.31, 0.5],
    [0.31, -0.6], [0.27, -0.7], [0.2, -0.8], [0.26, -0.9], [0.38, -1.0],
  ], 20);
  const parts = [body];
  for (let k = 0; k < 4; k++) {
    const a = TAU * k / 4;
    const P = (r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
    parts.push(path([P(0.31, -0.35), P(0.6, -1.0), P(0.31, -0.85)], true));
  }
  const port = [];
  for (let k = 0; k < 24; k++) {
    const t = TAU * k / 24;
    port.push([0.13 * Math.cos(t), 0.5 + 0.13 * Math.sin(t), 0.31]);
  }
  parts.push(path(port, true));
  return merge(parts);
}

// Рожок с шариком мороженого
function ice_cream() {
  const cone = Array.from({ length: 9 }, (_, k) => {
    const t = k / 8;
    return [0.5 * t, -1.2 + 1.2 * t];
  });
  const scoop = Array.from({ length: 13 }, (_, k) => {
    const th = 0.7 * Math.PI * k / 12;
    return [0.62 * Math.sin(th), 0.35 + 0.62 * Math.cos(th)];
  });
  return merge([lathe(cone, 24), lathe(scoop, 24)]);
}

// Пентаграмма в двух плоскостях, соединённая по вершинам
function pentagram() {
  const top = [], bot = [];
  for (let k = 0; k < 5; k++) {
    const a = TAU * k / 5 - Math.PI / 2;
    top.push([Math.cos(a), Math.sin(a), 0.35]);
    bot.push([Math.cos(a), Math.sin(a), -0.35]);
  }
  const order = [0, 2, 4, 1, 3];
  const parts = [
    path(order.map(i => top[i]), true),
    path(order.map(i => bot[i]), true),
    path(top, true),
    path(bot, true),
  ];
  for (let k = 0; k < 5; k++) parts.push(path([top[k], bot[k]]));
  return merge(parts);
}

// Арочный мост: три арки, подвески, настил, опоры и вода
function arch_bridge() {
  const parts = [];
  const archY = (x) => 0.9 * (1 - x * x) - 0.5;
  for (const z of [-0.45, 0, 0.45]) {
    const pts = [];
    for (let k = 0; k <= 40; k++) {
      const x = -1 + 2 * k / 40;
      pts.push([x, archY(x), z]);
    }
    parts.push(path(pts));
    for (let k = 1; k < 10; k++) {
      const x = -1 + 2 * k / 10;
      parts.push(path([[x, archY(x), z], [x, -0.5, z]]));
    }
  }
  for (const z of [-0.5, 0.5]) parts.push(path([[-1.4, -0.5, z], [1.4, -0.5, z]]));
  for (let k = 0; k <= 12; k++) {
    const x = -1.4 + 2.8 * k / 12;
    parts.push(path([[x, -0.5, -0.5], [x, -0.5, 0.5]]));
  }
  for (const x of [-1, 1])
    for (const z of [-0.5, 0.5]) parts.push(path([[x, -0.5, z], [x, -1.1, z]]));
  const water = [];
  for (let k = 0; k <= 80; k++) {
    const x = -1.8 + 3.6 * k / 80;
    water.push([x, -1.1 + 0.06 * Math.sin(x * 9), 0]);
  }
  parts.push(path(water));
  return merge(parts);
}

export const WIREFRAME_PACK4 = {
  cycloid_wheel, loxodrome, cube_in_cube, ferris_wheel, clock_face,
  dragon_curve, rocket, ice_cream, pentagram, arch_bridge
};
