// js/shapes29.js — пакет 29: спорт, игры и активный отдых. Только геометрия.
import { G } from './shape-kit.js';

const TAU = Math.PI * 2;

function ringXZ(g, n, rx, rz, y, cx = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz));
  }
  g.poly(ids, true);
  return ids;
}

function ringXY(g, n, r, cx = 0, cy = 0, z = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z));
  }
  g.poly(ids, true);
  return ids;
}

function ringYZ(g, n, r, x = 0, cy = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(x, cy + Math.cos(a) * r, cz + Math.sin(a) * r));
  }
  g.poly(ids, true);
  return ids;
}

function tube(g, A, B) {
  const n = Math.min(A.length, B.length);
  for (let i = 0; i < n; i++) {
    g.e(A[i], B[i]);
    g.e(A[i], B[(i + 1) % n]);
  }
}

function box(g, x0, x1, y0, y1, z0, z1) {
  const c = [
    g.v(x0, y0, z0), g.v(x1, y0, z0), g.v(x1, y0, z1), g.v(x0, y0, z1),
    g.v(x0, y1, z0), g.v(x1, y1, z0), g.v(x1, y1, z1), g.v(x0, y1, z1),
  ];
  g.poly([c[0], c[1], c[2], c[3]], true);
  g.poly([c[4], c[5], c[6], c[7]], true);
  for (let i = 0; i < 4; i++) g.e(c[i], c[i + 4]);
}

function path(g, pts, closed = false) {
  const ids = pts.map((p) => g.v(p[0], p[1], p[2]));
  g.poly(ids, closed);
  return ids;
}

export const WIREFRAME_PACK29 = {
  // 1. Бейсбольная бита
  baseball_bat: () => {
    const g = G();
    const prof = [
      [0.05, -0.9], [0.08, -0.87], [0.04, -0.83], [0.045, -0.4],
      [0.065, 0.0], [0.09, 0.4], [0.1, 0.8], [0.08, 0.88], [0.02, 0.9]
    ];
    let prev = null;
    for (const [r, y] of prof) {
      const cur = ringXZ(g, 10, r, r, y);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    return g.out();
  },

  // 2. Воланчик для бадминтона
  shuttlecock: () => {
    const g = G();
    // Пробка (полусфера внизу)
    const b0 = ringXZ(g, 12, 0.08, 0.08, -0.7);
    const b1 = ringXZ(g, 12, 0.14, 0.14, -0.55);
    tube(g, b0, b1);
    // Перья (расширяющийся раструб)
    const m = ringXZ(g, 12, 0.28, 0.28, -0.1);
    const t = ringXZ(g, 12, 0.55, 0.55, 0.6);
    tube(g, b1, m);
    tube(g, m, t);
    // Продольные ребра перьев
    for (let i = 0; i < 12; i++) {
      g.e(b1[i], t[i]);
    }
    return g.out();
  },

  // 3. Свисток тренера
  whistle: () => {
    const g = G();
    // Камера (цилиндр сзади)
    const r0 = ringXY(g, 12, 0.28, -0.3, 0.0, -0.15);
    const r1 = ringXY(g, 12, 0.28, -0.3, 0.0, 0.15);
    tube(g, r0, r1);
    // Мундштук (сопло вперед)
    box(g, -0.2, 0.6, -0.15, 0.15, -0.12, 0.12);
    // Верхняя прорезь
    const s0 = g.v(-0.05, 0.15, -0.12);
    const s1 = g.v(-0.05, 0.15, 0.12);
    g.e(s0, s1);
    // Колечко для шнурка
    ringYZ(g, 8, 0.08, -0.6, 0.0, 0.0);
    return g.out();
  },

  // 4. Роликовый конёк
  roller_skate: () => {
    const g = G();
    // Ботинок
    box(g, -0.6, 0.6, -0.2, -0.05, -0.25, 0.25); // подошва
    box(g, -0.55, -0.05, -0.05, 0.5, -0.22, 0.22); // голенище
    box(g, -0.05, 0.55, -0.05, 0.15, -0.22, 0.22); // носок
    // 4 колеса (слева и справа, спереди и сзади)
    for (const x of [-0.35, 0.35]) {
      for (const z of [-0.32, 0.32]) {
        ringYZ(g, 8, 0.14, x, -0.4, z);
      }
    }
    // Рама подвески
    path(g, [[-0.45, -0.25, 0], [0.45, -0.25, 0], [0.45, -0.4, 0]]);
    // Передний стопор
    ringXZ(g, 8, 0.1, 0.1, -0.38, 0.65, 0);
    return g.out();
  },

  // 5. Боксёрская перчатка
  boxing_glove: () => {
    const g = G();
    // Манжета на запястье
    const c0 = ringXZ(g, 12, 0.22, 0.28, -0.8);
    const c1 = ringXZ(g, 12, 0.25, 0.3, -0.4);
    tube(g, c0, c1);
    // Основная ударная часть (пухлая)
    const f0 = ringXZ(g, 12, 0.45, 0.4, -0.1);
    const f1 = ringXZ(g, 12, 0.5, 0.42, 0.3);
    const f2 = ringXZ(g, 8, 0.3, 0.25, 0.65);
    tube(g, c1, f0);
    tube(g, f0, f1);
    tube(g, f1, f2);
    // Большой палец сбоку
    const t0 = ringYZ(g, 8, 0.15, -0.35, -0.1, 0.1);
    const t1 = ringYZ(g, 8, 0.12, -0.42, 0.2, 0.15);
    tube(g, t0, t1);
    return g.out();
  },

  // 6. Велосипед
  bicycle: () => {
    const g = G();
    // Колеса (обод + спицы)
    for (const [cx, cz] of [[-0.65, 0], [0.65, 0]]) {
      const rim = ringXY(g, 16, 0.38, cx, -0.3, cz);
      const hub = g.v(cx, -0.3, cz);
      for (let i = 0; i < 16; i += 2) g.e(hub, rim[i]);
    }
    // Узлы рамы
    const bb = g.v(-0.05, -0.3, 0); // каретка
    const seat = g.v(-0.25, 0.25, 0); // подседельный узел
    const head = g.v(0.45, 0.35, 0); // рулевая колонка
    const rear = g.v(-0.65, -0.3, 0); // задняя ось
    const front = g.v(0.65, -0.3, 0); // передняя ось
    // Трубы рамы
    g.e(rear, seat); g.e(rear, bb); g.e(bb, seat);
    g.e(seat, head); g.e(bb, head); g.e(head, front);
    // Седло
    path(g, [[-0.4, 0.3, 0], [-0.15, 0.3, 0], [-0.25, 0.25, 0]], true);
    // Руль
    const hb = g.v(0.42, 0.5, 0);
    g.e(head, hb);
    path(g, [[0.38, 0.48, -0.25], [0.42, 0.5, 0], [0.38, 0.48, 0.25]]);
    return g.out();
  },

  // 7. Мишень для дартса
  dartboard: () => {
    const g = G();
    const rads = [0.06, 0.12, 0.38, 0.44, 0.72, 0.8];
    const rings = rads.map((r) => ringXY(g, 20, r, 0, 0, 0));
    // Сектора (20 радиальных лучей)
    for (let i = 0; i < 20; i++) {
      g.e(rings[1][i], rings[5][i]);
    }
    // Воткнутый дротик
    path(g, [[0.15, 0.15, 0], [0.3, 0.3, 0.4], [0.4, 0.4, 0.6]]);
    ringXY(g, 4, 0.08, 0.38, 0.38, 0.55);
    return g.out();
  },

  // 8. Гиря
  kettlebell: () => {
    const g = G();
    // Тело гири
    const b0 = ringXZ(g, 12, 0.3, 0.3, -0.65); // плоское дно
    const b1 = ringXZ(g, 12, 0.55, 0.55, -0.35);
    const b2 = ringXZ(g, 12, 0.58, 0.58, -0.05);
    const b3 = ringXZ(g, 12, 0.45, 0.45, 0.25);
    tube(g, b0, b1); tube(g, b1, b2); tube(g, b2, b3);
    // Ручка дугой
    const hL = path(g, [[-0.3, 0.25, 0], [-0.32, 0.65, 0], [0.32, 0.65, 0], [0.3, 0.25, 0]]);
    const hR = path(g, [[-0.22, 0.25, 0], [-0.22, 0.55, 0], [0.22, 0.55, 0], [0.22, 0.25, 0]]);
    for (let i = 0; i < 4; i++) g.e(hL[i], hR[i]);
    return g.out();
  },

  // 9. Доска для сёрфинга
  surfboard: () => {
    const g = G();
    const N = 12;
    const top = [];
    const bot = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * 2 - 1; // -1 .. 1
      const w = Math.cos(t * Math.PI * 0.48) * 0.32;
      const y = t * 0.95;
      const rocker = Math.pow(Math.max(0, t), 2) * 0.2 + (t < -0.6 ? (t + 0.6) * 0.1 : 0);
      top.push(g.v(-w, y, rocker + 0.03));
      top.push(g.v(w, y, rocker + 0.03));
      bot.push(g.v(-w, y, rocker - 0.03));
      bot.push(g.v(w, y, rocker - 0.03));
    }
    // Соединение контура
    for (let i = 0; i < N * 2; i += 2) {
      g.e(top[i], top[i + 2]); g.e(top[i + 1], top[i + 3]);
      g.e(bot[i], bot[i + 2]); g.e(bot[i + 1], bot[i + 3]);
      g.e(top[i], bot[i]); g.e(top[i + 1], bot[i + 1]);
    }
    // Плавник снизу у хвоста
    path(g, [[0, -0.6, -0.03], [0, -0.75, -0.25], [0, -0.85, -0.03]], true);
    return g.out();
  },

  // 10. Лыжи и палки
  ski_poles: () => {
    const g = G();
    // Две лыжи с загнутыми носками
    for (const z of [-0.2, 0.2]) {
      path(g, [
        [-0.1, -0.85, z], [-0.1, 0.55, z], [-0.1, 0.75, z + 0.08], [-0.08, 0.85, z + 0.2],
        [0.1, 0.85, z + 0.2], [0.1, 0.75, z + 0.08], [0.1, 0.55, z], [0.1, -0.85, z]
      ], true);
      // Крепления
      box(g, -0.12, 0.12, -0.1, 0.1, z - 0.05, z + 0.05);
    }
    // Две скрещенные палки
    path(g, [[-0.4, 0.8, -0.35], [0.4, -0.8, 0.35]]);
    path(g, [[0.4, 0.8, -0.35], [-0.4, -0.8, 0.35]]);
    // Кольца-лапки
    ringXZ(g, 8, 0.1, 0.1, -0.65, -0.3, 0.25);
    ringXZ(g, 8, 0.1, 0.1, -0.65, 0.3, 0.25);
    return g.out();
  },

  // 11. Штанга с блинами
  barbell: () => {
    const g = G();
    // Гриф
    const g0 = g.v(0, 0, -0.95);
    const g1 = g.v(0, 0, 0.95);
    g.e(g0, g1);
    // Блины слева и справа (по 3 штуки разного размера)
    for (const s of [-1, 1]) {
      const z1 = s * 0.65;
      const z2 = s * 0.75;
      const z3 = s * 0.83;
      tube(g, ringXY(g, 12, 0.42, 0, 0, z1), ringXY(g, 12, 0.42, 0, 0, z1 + s * 0.04));
      tube(g, ringXY(g, 12, 0.34, 0, 0, z2), ringXY(g, 12, 0.34, 0, 0, z2 + s * 0.04));
      tube(g, ringXY(g, 12, 0.26, 0, 0, z3), ringXY(g, 12, 0.26, 0, 0, z3 + s * 0.04));
      // Замок
      ringXY(g, 8, 0.1, 0, 0, z3 + s * 0.08);
    }
    return g.out();
  },

  // 12. Ракетка для настольного тенниса
  table_tennis: () => {
    const g = G();
    // Лопасть (эллиптический обод)
    const bladeF = ringXY(g, 16, 0.48, 0, 0.22, 0.02);
    const bladeB = ringXY(g, 16, 0.48, 0, 0.22, -0.02);
    tube(g, bladeF, bladeB);
    // Рукоятка
    box(g, -0.1, 0.1, -0.85, -0.22, -0.04, 0.04);
    // Шарик, висящий рядом
    const ball0 = ringXZ(g, 8, 0.12, 0.12, 0.25, 0.4, 0.2);
    const ball1 = ringXY(g, 8, 0.12, 0.4, 0.25, 0.2);
    tube(g, ball0, ball1);
    return g.out();
  },
};
