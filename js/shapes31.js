// js/shapes31.js — пакет 31: морские глубины, корабли и навигация. Только геометрия.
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

function ringYZ(g, n, r, x = 0, cy = 0, cz = 0) {
  const ids = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    ids.push(g.v(x, cy + Math.cos(a) * r, cz + Math.sin(a) * r));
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

export const WIREFRAME_PACK31 = {
  // 1. Подводная лодка
  submarine: () => {
    const g = G();
    // Корпус-сигара вдоль оси X
    const xs = [-0.85, -0.65, -0.3, 0.1, 0.45, 0.7, 0.85];
    const rs = [0.06, 0.22, 0.3, 0.3, 0.26, 0.16, 0.04];
    let prev = null;
    for (let i = 0; i < xs.length; i++) {
      const cur = ringYZ(g, 10, rs[i], xs[i], 0, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // Рубка (рубочный парус сверху)
    box(g, -0.1, 0.18, 0.25, 0.55, -0.08, 0.08);
    // Перископ
    path(g, [[0.02, 0.55, 0], [0.02, 0.72, 0], [0.08, 0.72, 0]]);
    // Кормовые рули и винт
    path(g, [[-0.85, -0.22, 0], [-0.85, 0.22, 0]]);
    path(g, [[-0.85, 0, -0.22], [-0.85, 0, 0.22]]);
    ringYZ(g, 4, 0.12, -0.92, 0, 0);
    return g.out();
  },

  // 2. Парусная яхта
  sailboat: () => {
    const g = G();
    // Корпус лодки
    const deck = [
      [-0.7, 0.1, -0.25], [0.4, 0.1, -0.32], [0.85, 0.18, 0],
      [0.4, 0.1, 0.32], [-0.7, 0.1, 0.25]
    ];
    const keel = [
      [-0.5, -0.35, 0], [0.2, -0.35, 0], [0.65, -0.05, 0], [-0.5, -0.35, 0]
    ];
    const dIds = path(g, deck, true);
    const kIds = path(g, keel, true);
    for (let i = 0; i < 4; i++) g.e(dIds[i], kIds[Math.min(i, kIds.length - 1)]);
    // Мачта
    g.e(g.v(0.1, 0.1, 0), g.v(0.1, 0.95, 0));
    // Грот (основной парус)
    path(g, [[0.1, 0.15, 0], [-0.6, 0.2, 0], [0.1, 0.9, 0]], true);
    // Стаксель (передний парус)
    path(g, [[0.15, 0.2, 0], [0.75, 0.2, 0], [0.12, 0.85, 0]], true);
    return g.out();
  },

  // 3. Корабельный штурвал
  ship_wheel: () => {
    const g = G();
    // Внешний и внутренний ободья
    const outR = ringXY(g, 16, 0.6, 0, 0, 0);
    const inR = ringXY(g, 16, 0.45, 0, 0, 0);
    tube(g, inR, outR);
    // Ступица
    ringXY(g, 8, 0.15, 0, 0, 0);
    // 8 спиц с рукоятками, выходящими наружу
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const c = Math.cos(a), s = Math.sin(a);
      g.e(g.v(c * 0.15, s * 0.15, 0), g.v(c * 0.85, s * 0.85, 0));
      // Рукоятка на конце
      ringXY(g, 4, 0.04, c * 0.78, s * 0.78, 0);
    }
    return g.out();
  },

  // 4. Спасательный круг
  lifebuoy: () => {
    const g = G();
    const M = 16, N = 8;
    const R = 0.62, r = 0.18;
    const rings = [];
    for (let i = 0; i < M; i++) {
      const phi = (i / M) * TAU;
      const cx = Math.cos(phi) * R;
      const cz = Math.sin(phi) * R;
      const cur = [];
      for (let j = 0; j < N; j++) {
        const th = (j / N) * TAU;
        const px = cx + Math.cos(phi) * Math.cos(th) * r;
        const pz = cz + Math.sin(phi) * Math.cos(th) * r;
        const py = Math.sin(th) * r;
        cur.push(g.v(px, py, pz));
      }
      g.poly(cur, true);
      rings.push(cur);
    }
    for (let i = 0; i < M; i++) tube(g, rings[i], rings[(i + 1) % M]);
    // Наружный леер (свободная верёвка)
    ringXZ(g, 16, 0.88, 0.88, 0);
    return g.out();
  },

  // 5. Гребной винт
  propeller: () => {
    const g = G();
    // Ступица (конус)
    const h0 = ringXY(g, 10, 0.18, 0, 0, -0.2);
    const h1 = ringXY(g, 10, 0.12, 0, 0, 0.2);
    tube(g, h0, h1);
    // 3 закрученные лопасти
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      const c = Math.cos(a), s = Math.sin(a);
      const nx = -s, ny = c;
      const b = [
        [c * 0.18, s * 0.18, -0.05],
        [c * 0.55 + nx * 0.15, s * 0.55 + ny * 0.15, -0.15],
        [c * 0.85 + nx * 0.1, s * 0.85 + ny * 0.1, 0.0],
        [c * 0.85 - nx * 0.1, s * 0.85 - ny * 0.1, 0.1],
        [c * 0.55 - nx * 0.15, s * 0.55 - ny * 0.15, 0.15],
        [c * 0.18, s * 0.18, 0.05],
      ];
      path(g, b, true);
    }
    return g.out();
  },

  // 6. Секстант
  sextant: () => {
    const g = G();
    // Треугольная рама
    const apex = g.v(0, 0.65, 0);
    const pL = g.v(-0.65, -0.45, 0);
    const pR = g.v(0.65, -0.45, 0);
    g.e(apex, pL); g.e(apex, pR);
    // Градуированная дуга (лимб)
    const arcPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.7 + (i / 10) * (Math.PI * 0.4);
      arcPts.push(g.v(Math.cos(a) * 0.85, Math.sin(a) * 0.85 + 0.2, 0));
    }
    g.poly(arcPts, false);
    // Алидада (поворотная планка по центру)
    g.e(apex, g.v(0.1, -0.55, 0));
    // Зрительная труба
    box(g, -0.45, -0.3, 0.1, 0.18, -0.4, 0.3);
    // Зеркала
    box(g, -0.08, 0.08, 0.55, 0.65, -0.05, 0.05);
    box(g, 0.25, 0.38, 0.05, 0.2, -0.05, 0.05);
    return g.out();
  },

  // 7. Водолазный шлем трёхболтовка
  diving_helmet: () => {
    const g = G();
    // Медный купол
    const d0 = ringXZ(g, 12, 0.45, 0.45, -0.15);
    const d1 = ringXZ(g, 12, 0.48, 0.48, 0.15);
    const d2 = ringXZ(g, 12, 0.35, 0.35, 0.45);
    tube(g, d0, d1); tube(g, d1, d2);
    // Круглый передний иллюминатор с решёткой
    const w = ringXY(g, 10, 0.18, 0, 0.12, 0.48);
    g.e(w[0], w[5]); g.e(w[2], w[7]);
    // Боковые иллюминаторы
    ringYZ(g, 8, 0.12, 0.48, 0.12, 0);
    ringYZ(g, 8, 0.12, -0.48, 0.12, 0);
    // Манишка (нагрудник с фланцем)
    const m0 = ringXZ(g, 12, 0.55, 0.65, -0.4);
    const m1 = ringXZ(g, 12, 0.65, 0.75, -0.65);
    tube(g, d0, m0); tube(g, m0, m1);
    return g.out();
  },

  // 8. Трезубец Посейдона
  trident: () => {
    const g = G();
    // Древко
    g.e(g.v(0, -0.95, 0), g.v(0, 0.2, 0));
    // Перекладина
    path(g, [[-0.4, 0.22, 0], [0.4, 0.22, 0]]);
    // Центральный зубец
    path(g, [[0, 0.2, 0], [0, 0.85, 0], [-0.08, 0.7, 0], [0.08, 0.7, 0], [0, 0.85, 0]]);
    // Левый изогнутый зубец
    path(g, [[-0.35, 0.22, 0], [-0.38, 0.55, 0], [-0.28, 0.78, 0], [-0.22, 0.62, 0]]);
    // Правый изогнутый зубец
    path(g, [[0.35, 0.22, 0], [0.38, 0.55, 0], [0.28, 0.78, 0], [0.22, 0.62, 0]]);
    return g.out();
  },

  // 9. Осьминог
  octopus: () => {
    const g = G();
    // Голова (мешок)
    const h0 = ringXZ(g, 10, 0.32, 0.32, 0.2);
    const h1 = ringXZ(g, 10, 0.38, 0.38, 0.5);
    const h2 = ringXZ(g, 8, 0.2, 0.2, 0.75);
    tube(g, h0, h1); tube(g, h1, h2);
    // 8 спирально закрученных щупалец
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const c = Math.cos(a), s = Math.sin(a);
      const nx = -s, ny = c;
      const pts = [
        [c * 0.25, 0.15, s * 0.25],
        [c * 0.5 + nx * 0.1, -0.05, s * 0.5 + ny * 0.1],
        [c * 0.75 + nx * 0.25, -0.3, s * 0.75 + ny * 0.25],
        [c * 0.7 + nx * 0.45, -0.55, s * 0.7 + ny * 0.45],
        [c * 0.45 + nx * 0.5, -0.65, s * 0.45 + ny * 0.5],
      ];
      path(g, pts);
    }
    return g.out();
  },

  // 10. Морской скат (хвостокол)
  stingray: () => {
    const g = G();
    // Ромбовидное тело с крыльями
    const top = [
      [0, 0.65, 0.05], [0.45, 0.2, 0.04], [0.85, -0.1, 0.01],
      [0.45, -0.4, 0.03], [0, -0.55, 0.05],
      [-0.45, -0.4, 0.03], [-0.85, -0.1, 0.01], [-0.45, 0.2, 0.04]
    ];
    const bot = top.map((p) => [p[0], p[1], -p[2]]);
    const tIds = path(g, top, true);
    const bIds = path(g, bot, true);
    for (let i = 0; i < top.length; i++) g.e(tIds[i], bIds[i]);
    // Продольный спинной гребень
    path(g, [[0, 0.65, 0.05], [0, 0.1, 0.12], [0, -0.55, 0.05]]);
    // Длинный хлыстовидный хвост с шипом
    path(g, [[0, -0.55, 0], [0.03, -0.85, -0.05], [0.08, -1.2, -0.1]]);
    g.e(g.v(0.03, -0.85, -0.05), g.v(0.03, -0.82, 0.08)); // ядовитый шип
    return g.out();
  },

  // 11. Акула
  shark: () => {
    const g = G();
    // Тело рыбы вдоль оси Y
    const ys = [0.85, 0.5, 0.1, -0.3, -0.65];
    const rxs = [0.05, 0.22, 0.26, 0.18, 0.08];
    const rzs = [0.04, 0.18, 0.24, 0.15, 0.06];
    let prev = null;
    for (let i = 0; i < ys.length; i++) {
      const cur = ringXZ(g, 10, rxs[i], rzs[i], ys[i]);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // Большой спинной плавник
    path(g, [[0, 0.18, 0.24], [0, 0.0, 0.65], [0, -0.15, 0.22]], true);
    // Грудные плавники
    path(g, [[0.22, 0.25, -0.05], [0.65, 0.05, -0.2], [0.24, 0.05, -0.05]], true);
    path(g, [[-0.22, 0.25, -0.05], [-0.65, 0.05, -0.2], [-0.24, 0.05, -0.05]], true);
    // Хвостовой плавник (асимметричный)
    path(g, [[0, -0.65, 0], [0, -0.98, 0.42], [0, -0.85, 0.05], [0, -0.92, -0.25], [0, -0.65, 0]], true);
    return g.out();
  },

  // 12. Пиратский галеон
  pirate_ship: () => {
    const g = G();
    // Корпус с высоким ютом
    const gunwale = [
      [0, -0.85, -0.22], [0.35, -0.7, -0.22], [0.38, 0.3, -0.1],
      [0.2, 0.8, 0.2], [0, 0.85, 0.2],
      [-0.2, 0.8, 0.2], [-0.38, 0.3, -0.1], [-0.35, -0.7, -0.22]
    ];
    path(g, gunwale, true);
    // Киль
    path(g, [[0, -0.8, -0.45], [0, 0.3, -0.45], [0, 0.85, -0.05]]);
    // 3 мачты
    for (const y of [-0.35, 0.1, 0.5]) {
      const h = y === 0.1 ? 0.95 : 0.75;
      g.e(g.v(0, y, -0.15), g.v(0, y, h));
      // Реи (поперечины для парусов)
      path(g, [[-0.3, y, h * 0.7], [0.3, y, h * 0.7]]);
      path(g, [[-0.22, y, h * 0.9], [0.22, y, h * 0.9]]);
    }
    // Бушприт (наклонная мачта на носу)
    g.e(g.v(0, 0.8, 0.15), g.v(0, 1.15, 0.4));
    return g.out();
  },
};
