// js/shapes54.js — пакет 54: животные и насекомые.
import { G, tube, ringXY, ringXZ, ringYZ } from './shape-kit.js';

const TAU = Math.PI * 2;

// Шарик из горизонтальных колец.
function ball(g, cx, cy, cz, r, n = 10) {
  let prev = null;
  for (let k = -2; k <= 2; k++) {
    const f = k / 2.4;
    const rr = r * Math.sqrt(Math.max(0.04, 1 - f * f));
    const y = cy + f * r;
    const cur = ringXZ(g, n, rr, y, rr, cx, cz);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

// Тело из колец вдоль оси X: prof = [[x, radius], ...]
function bodyX(g, prof, n = 12, cy = 0, cz = 0) {
  let prev = null;
  for (const [x, r] of prof) {
    const cur = ringYZ(g, n, r, x, cy, cz);
    if (prev) tube(g, prev, cur);
    prev = cur;
  }
}

export const WIREFRAME_PACK54 = {
  // 1. Жук-олень
  beetle: () => {
    const g = G();
    bodyX(g, [[-0.62, 0.03], [-0.52, 0.16], [-0.32, 0.27], [-0.08, 0.3], [0.14, 0.26], [0.28, 0.16], [0.34, 0.06]], 12, 0.02);
    ringYZ(g, 10, 0.13, 0.42, 0.04, 0);
    ringYZ(g, 10, 0.08, 0.52, 0.06, 0);
    // шов надкрылий
    g.curve((t) => [-0.6 + 0.9 * t, 0.02 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, t + 0.05))), 0], 0, 1, 12, false);
    // рога
    for (const sz of [-1, 1]) {
      g.curve((t) => [0.54 + 0.44 * t, 0.1 + 0.2 * Math.sin(Math.PI * t * 0.9), sz * (0.06 + 0.12 * Math.sin(Math.PI * t))], 0, 1, 8, false);
    }
    // лапы
    for (const x of [-0.32, -0.02, 0.22]) for (const sz of [-1, 1]) {
      g.e(g.v(x, -0.08, sz * 0.24), g.v(x + 0.06, -0.26, sz * 0.46));
      g.e(g.v(x + 0.06, -0.26, sz * 0.46), g.v(x + 0.02, -0.44, sz * 0.5));
    }
    return g.out();
  },

  // 2. Паук
  spider: () => {
    const g = G();
    ball(g, -0.42, 0.12, 0, 0.42, 12);
    ball(g, 0.26, 0.04, 0, 0.25, 10);
    ball(g, 0.5, 0.02, 0, 0.1, 8);
    for (let i = 0; i < 8; i++) {
      const sz = i < 4 ? -1 : 1;
      const k = i % 4;
      const baseX = 0.24 - k * 0.07;
      const ang = (0.35 + k * 0.42) * sz;
      const kneeX = baseX + Math.cos(ang) * 0.32, kneeZ = Math.sin(ang) * 0.5;
      const footX = baseX + Math.cos(ang) * 0.52, footZ = Math.sin(ang) * 0.78;
      g.e(g.v(baseX, 0.0, sz * 0.1), g.v(kneeX, 0.28, kneeZ));
      g.e(g.v(kneeX, 0.28, kneeZ), g.v(footX, -0.55, footZ));
    }
    for (const sz of [-1, 1]) g.e(g.v(0.55, 0.04, sz * 0.04), g.v(0.68, 0.14, sz * 0.12));
    return g.out();
  },

  // 3. Муравей
  ant: () => {
    const g = G();
    ball(g, -0.62, 0.04, 0, 0.27, 10);
    ball(g, -0.08, 0.02, 0, 0.19, 10);
    ball(g, 0.36, 0.04, 0, 0.19, 10);
    g.e(g.v(-0.38, 0.03, 0), g.v(-0.24, 0.02, 0));
    g.e(g.v(0.08, 0.03, 0), g.v(0.18, 0.03, 0));
    for (const sz of [-1, 1]) {
      g.curve((t) => [0.5 + 0.26 * t, 0.1 + 0.3 * t * t, sz * 0.22 * t * t], 0, 1, 8, false);
      g.e(g.v(0.52, 0.02, sz * 0.06), g.v(0.62, -0.06, sz * 0.07));
      for (const x of [-0.18, 0.0, 0.18]) {
        g.e(g.v(x, -0.05, sz * 0.16), g.v(x + 0.06, 0.12, sz * 0.34));
        g.e(g.v(x + 0.06, 0.12, sz * 0.34), g.v(x + 0.02, -0.28, sz * 0.46));
      }
    }
    return g.out();
  },

  // 4. Пчела
  bee: () => {
    const g = G();
    bodyX(g, [[-0.66, 0.04], [-0.56, 0.2], [-0.42, 0.26], [-0.3, 0.23], [-0.16, 0.26], [-0.02, 0.22], [0.1, 0.2], [0.2, 0.16]], 12);
    // полоски на брюшке
    for (const x of [-0.52, -0.36, -0.2, -0.04]) ringYZ(g, 12, 0.265, x, 0, 0);
    ball(g, 0.36, 0.04, 0, 0.18, 10);
    // крылья
    for (const sz of [-1, 1]) {
      g.poly([g.v(0.18, 0.2, sz * 0.08), g.v(0.05, 0.46, sz * 0.42), g.v(-0.28, 0.44, sz * 0.46), g.v(-0.24, 0.24, sz * 0.2)], true);
      g.poly([g.v(0.14, 0.18, sz * 0.08), g.v(0.0, 0.34, sz * 0.34), g.v(-0.22, 0.3, sz * 0.36), g.v(-0.14, 0.18, sz * 0.16)], true);
    }
    for (const x of [-0.28, 0.02, 0.24]) for (const sz of [-1, 1]) {
      g.e(g.v(x, -0.14, sz * 0.15), g.v(x + 0.04, -0.3, sz * 0.32));
      g.e(g.v(x + 0.04, -0.3, sz * 0.32), g.v(x, -0.42, sz * 0.36));
    }
    // жало
    g.e(g.v(-0.68, 0, 0), g.v(-0.82, -0.02, 0));
    return g.out();
  },

  // 5. Фламинго
  flamingo: () => {
    const g = G();
    bodyX(g, [[-0.38, 0.06], [-0.28, 0.2], [-0.05, 0.28], [0.18, 0.24], [0.3, 0.14]], 12, 0);
    // S-образная шея
    const neck = [[0.26, 0.05], [0.3, 0.3], [0.26, 0.52], [0.34, 0.72], [0.48, 0.8]];
    let prev = null;
    for (let i = 0; i < neck.length; i++) {
      const [x, y] = neck[i];
      const r = 0.1 - i * 0.012;
      const cur = ringXY(g, 8, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    ball(g, 0.52, 0.8, 0, 0.09, 8);
    g.e(g.v(0.6, 0.8, 0), g.v(0.74, 0.76, 0));
    g.e(g.v(0.74, 0.76, 0), g.v(0.68, 0.62, 0));
    // ноги: одна прямая, другая согнута
    g.e(g.v(-0.05, -0.24, 0.06), g.v(-0.05, -0.95, 0.06));
    g.e(g.v(0.02, -0.24, -0.06), g.v(0.14, -0.62, -0.06));
    g.e(g.v(0.14, -0.62, -0.06), g.v(0.02, -0.95, -0.06));
    g.poly([g.v(-0.05, -0.95, 0.06), g.v(0.12, -0.95, 0.1), g.v(-0.02, -0.95, 0.2)], true);
    g.poly([g.v(0.02, -0.95, -0.06), g.v(0.18, -0.95, -0.02), g.v(0.04, -0.95, 0.08)], true);
    // крыло
    g.poly([g.v(-0.26, 0.1, 0.2), g.v(-0.05, 0.2, 0.26), g.v(0.16, 0.12, 0.22), g.v(0.0, 0.02, 0.14)], true);
    return g.out();
  },

  // 6. Коала
  koala: () => {
    const g = G();
    ball(g, 0, -0.32, 0, 0.42, 12);
    ball(g, 0, 0.34, 0, 0.3, 12);
    for (const sx of [-1, 1]) {
      ringXY(g, 12, 0.17, sx * 0.32, 0.5, 0);
      ringXY(g, 12, 0.11, sx * 0.32, 0.5, 0);
      g.e(g.v(sx * 0.15, 0.42, 0), g.v(sx * 0.24, 0.4, 0));
      g.e(g.v(sx * 0.4, -0.1, 0.25), g.v(sx * 0.3, -0.36, 0.38));
      g.e(g.v(sx * 0.36, -0.62, 0.2), g.v(sx * 0.18, -0.68, 0.4));
      ball(g, sx * 0.28, -0.72, 0.3, 0.12, 8);
    }
    ringXY(g, 10, 0.1, 0, 0.3, 0.3);
    for (const sx of [-1, 1]) ringXY(g, 8, 0.03, sx * 0.11, 0.4, 0.28);
    return g.out();
  },

  // 7. Панда
  panda: () => {
    const g = G();
    ball(g, 0, -0.34, 0, 0.46, 12);
    ball(g, 0, 0.36, 0.04, 0.34, 12);
    for (const sx of [-1, 1]) {
      ball(g, sx * 0.26, 0.63, 0, 0.13, 8);
      ringXY(g, 10, 0.1, sx * 0.14, 0.42, 0.33);
      ringXY(g, 8, 0.08, sx * 0.14, 0.42, 0.34);
      g.e(g.v(sx * 0.14, 0.42, 0.36), g.v(sx * 0.14, 0.42, 0.42));
      // лапы
      g.e(g.v(sx * 0.4, -0.12, 0.1), g.v(sx * 0.56, -0.36, 0.26));
      g.e(g.v(sx * 0.56, -0.36, 0.26), g.v(sx * 0.46, -0.52, 0.38));
      ball(g, sx * 0.28, -0.74, 0.26, 0.13, 8);
    }
    ball(g, 0, 0.32, 0.34, 0.07, 8);
    ball(g, 0, 0.25, 0.33, 0.045, 8);
    // веточка бамбука
    g.e(g.v(0.66, -0.78, 0.08), g.v(0.72, 0.3, 0.06));
    for (const y of [-0.5, -0.2, 0.1]) {
      g.e(g.v(0.7, y, 0.07), g.v(0.86, y + 0.1, 0.1));
    }
    return g.out();
  },

  // 8. Слон
  elephant: () => {
    const g = G();
    bodyX(g, [[-0.62, 0.1], [-0.5, 0.36], [-0.2, 0.48], [0.1, 0.46], [0.32, 0.36]], 14);
    ball(g, 0.6, 0.12, 0, 0.36, 12);
    // уши
    for (const sz of [-1, 1]) {
      g.poly([
        g.v(0.5, 0.4, sz * 0.24), g.v(0.28, 0.52, sz * 0.62), g.v(0.18, 0.1, sz * 0.66),
        g.v(0.34, -0.2, sz * 0.52), g.v(0.58, -0.12, sz * 0.26),
      ], true);
    }
    // хобот кольцами
    const trunk = [[0.82, 0.02, 0.16], [0.94, -0.2, 0.13], [0.98, -0.44, 0.11], [0.92, -0.66, 0.09], [0.8, -0.82, 0.08], [0.76, -0.98, 0.07]];
    let prev = null;
    for (const [x, y, r] of trunk) {
      const cur = ringXY(g, 10, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // бивни
    for (const sz of [-1, 1]) {
      g.curve((t) => [0.86 + 0.3 * t, -0.08 - 0.28 * t * t, sz * (0.12 + 0.1 * t)], 0, 1, 8, false);
    }
    // ноги
    for (const x of [-0.42, -0.1, 0.22, 0.38]) for (const sz of [-1, 1]) {
      const z = sz * (x < 0.05 ? 0.3 : 0.24);
      const cur = ringXZ(g, 8, 0.12, -0.9, 0.12, x, z);
      void cur;
      g.e(g.v(x, -0.5, z), g.v(x, -0.9, z));
      g.e(g.v(x - 0.1, -0.5, z), g.v(x - 0.1, -0.9, z));
      g.e(g.v(x + 0.1, -0.5, z), g.v(x + 0.1, -0.9, z));
    }
    g.e(g.v(-0.68, 0.06, 0), g.v(-0.86, -0.12, 0));
    return g.out();
  },

  // 9. Олень
  deer: () => {
    const g = G();
    bodyX(g, [[-0.5, 0.06], [-0.4, 0.22], [-0.12, 0.28], [0.16, 0.26], [0.32, 0.18]], 12);
    // шея и голова
    let prev = null;
    for (const [x, y, r] of [[0.32, 0.1, 0.14], [0.44, 0.34, 0.11], [0.54, 0.52, 0.09]]) {
      const cur = ringXY(g, 8, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    ball(g, 0.64, 0.58, 0, 0.13, 8);
    g.e(g.v(0.74, 0.56, 0), g.v(0.88, 0.52, 0));
    // уши
    for (const sz of [-1, 1]) g.poly([g.v(0.58, 0.66, sz * 0.08), g.v(0.5, 0.84, sz * 0.24), g.v(0.64, 0.72, sz * 0.1)], true);
    // рога
    for (const sz of [-1, 1]) {
      g.e(g.v(0.6, 0.68, sz * 0.06), g.v(0.5, 0.94, sz * 0.18));
      g.e(g.v(0.5, 0.94, sz * 0.18), g.v(0.56, 1.16, sz * 0.3));
      g.e(g.v(0.5, 0.94, sz * 0.18), g.v(0.28, 1.06, sz * 0.26));
      g.e(g.v(0.28, 1.06, sz * 0.26), g.v(0.3, 1.22, sz * 0.3));
      g.e(g.v(0.56, 1.16, sz * 0.3), g.v(0.72, 1.26, sz * 0.38));
    }
    // ноги
    for (const x of [-0.38, -0.22, 0.16, 0.3]) for (const sz of [-1, 1]) {
      const z = sz * 0.16;
      g.e(g.v(x, -0.2, z), g.v(x + 0.03, -0.58, z));
      g.e(g.v(x + 0.03, -0.58, z), g.v(x - 0.01, -0.95, z));
    }
    g.e(g.v(-0.52, 0.1, 0), g.v(-0.64, 0.2, 0));
    return g.out();
  },

  // 10. Белка
  squirrel: () => {
    const g = G();
    ball(g, 0, -0.15, 0, 0.3, 10);
    ball(g, 0.12, 0.26, 0.12, 0.22, 10);
    for (const sz of [-1, 1]) {
      g.poly([g.v(0.08, 0.42, 0.12 + sz * 0.1), g.v(0.04, 0.6, 0.12 + sz * 0.16), g.v(0.18, 0.44, 0.12 + sz * 0.14)], true);
    }
    g.e(g.v(0.3, 0.22, 0.12), g.v(0.44, 0.18, 0.12));
    ringXY(g, 8, 0.03, 0.46, 0.2, 0.12);
    // пушистый хвост дугой
    const tail = [[-0.2, -0.28], [-0.52, -0.2], [-0.72, 0.08], [-0.66, 0.44], [-0.42, 0.66], [-0.16, 0.62], [-0.06, 0.44]];
    let prev = null;
    for (let i = 0; i < tail.length; i++) {
      const [x, y] = tail[i];
      const r = 0.12 + 0.14 * Math.sin((i / (tail.length - 1)) * Math.PI);
      const cur = ringXY(g, 10, r, x, y, 0);
      if (prev) tube(g, prev, cur);
      prev = cur;
    }
    // лапки
    g.e(g.v(0.2, -0.08, 0.16), g.v(0.34, -0.02, 0.18));
    g.e(g.v(-0.02, -0.36, 0.2), g.v(0.16, -0.42, 0.24));
    ball(g, 0.04, -0.48, 0.24, 0.09, 8);
    return g.out();
  },
};
