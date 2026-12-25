// js/shapes-extra.js
// 16 дополнительных каркасных фигур. Рёбра могут быть вложенными парами,
// main.js приводит их к плоскому виду.
const PHI = (1 + Math.sqrt(5)) / 2;

const nrm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};

// Сетка: fn(s, t), s и t в [0, 1]. wu / wv — замыкание по осям.
function grid(nu, nv, fn, wu = false, wv = false) {
  const su = wu ? nu : nu - 1, sv = wv ? nv : nv - 1;
  const verts = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) verts.push(fn(i / su, j / sv));
  const id = (i, j) => i * nv + j;
  const edges = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (i + 1 < nu || wu) edges.push([id(i, j), id((i + 1) % nu, j)]);
    if (j + 1 < nv || wv) edges.push([id(i, j), id(i, (j + 1) % nv)]);
  }
  return { verts, edges };
}

// Тело вращения по профилю [[r, y], ...]
function lathe(profile, n) {
  const verts = [], edges = [], np = profile.length;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    for (const [r, y] of profile) verts.push([r * Math.cos(a), y, r * Math.sin(a)]);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < np; j++) {
    if (j + 1 < np) edges.push([i * np + j, i * np + j + 1]);
    edges.push([i * np + j, ((i + 1) % n) * np + j]);
  }
  return { verts, edges };
}

// Рёбра между всеми парами точек на расстоянии dist
function linkByDist(V, dist) {
  const edges = [], lim = dist * dist + 1e-6;
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const dx = V[i][0] - V[j][0], dy = V[i][1] - V[j][1], dz = V[i][2] - V[j][2];
    if (dx * dx + dy * dy + dz * dz <= lim) edges.push([i, j]);
  }
  return edges;
}

export const WIRE_EXTRA = {

  // Геосфера: икосаэдр, дважды разбитый на треугольники (162 вершины)
  geosphere() {
    const raw = [[0,1,PHI],[0,-1,PHI],[0,1,-PHI],[0,-1,-PHI],[1,PHI,0],[-1,PHI,0],
                 [1,-PHI,0],[-1,-PHI,0],[PHI,0,1],[-PHI,0,1],[PHI,0,-1],[-PHI,0,-1]];
    let V = raw.map(nrm);
    const d = (a, b) => Math.hypot(V[a][0]-V[b][0], V[a][1]-V[b][1], V[a][2]-V[b][2]);
    let L = Infinity;
    for (let j = 1; j < 12; j++) L = Math.min(L, d(0, j));
    let F = [];
    for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++)
      if ([d(a,b), d(b,c), d(a,c)].every((x) => Math.abs(x - L) < 1e-6)) F.push([a, b, c]);
    for (let it = 0; it < 2; it++) {
      const NV = V.slice(), cache = new Map(), NF = [];
      const mid = (a, b) => {
        const k = a < b ? a * 1000 + b : b * 1000 + a;
        if (!cache.has(k)) {
          NV.push(nrm([(V[a][0]+V[b][0])/2, (V[a][1]+V[b][1])/2, (V[a][2]+V[b][2])/2]));
          cache.set(k, NV.length - 1);
        }
        return cache.get(k);
      };
      for (const [a, b, c] of F) {
        const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        NF.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      V = NV; F = NF;
    }
    const seen = new Set(), edges = [];
    for (const [a, b, c] of F) for (const [x, y] of [[a,b],[b,c],[c,a]]) {
      const k = Math.min(x, y) * 100000 + Math.max(x, y);
      if (!seen.has(k)) { seen.add(k); edges.push([x, y]); }
    }
    return { verts: V, edges };
  },

  // Футбольный мяч: усечённый икосаэдр (60 вершин)
  soccer() {
    const p = PHI, base = [[0, 1, 3*p], [1, 2+p, 2*p], [p, 2, 2*p+1]], map = new Map();
    for (const b of base) for (let c = 0; c < 3; c++) {
      const q = [b[c], b[(c+1)%3], b[(c+2)%3]];
      for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
        const v = [q[0]*sx, q[1]*sy, q[2]*sz];
        map.set(v.map((x) => x.toFixed(5)).join(','), v);
      }
    }
    const V = [...map.values()];
    return { verts: V, edges: linkByDist(V, 2) };
  },

  // Огранённый камень: стол, звёздчатые грани, рондист, павильон
  gem() {
    const V = [], E = [];
    const T = 0, CT = 8, S = 9, G = 17, P = 33, B = 41;
    for (let k = 0; k < 8; k++) { const a = 2*Math.PI*k/8; V.push([0.55*Math.cos(a), 0.5, 0.55*Math.sin(a)]); }
    V.push([0, 0.5, 0]);
    for (let k = 0; k < 8; k++) { const a = 2*Math.PI*(k+0.5)/8; V.push([0.8*Math.cos(a), 0.3, 0.8*Math.sin(a)]); }
    for (let k = 0; k < 16; k++) { const a = 2*Math.PI*k/16; V.push([Math.cos(a), 0, Math.sin(a)]); }
    for (let k = 0; k < 8; k++) { const a = 2*Math.PI*(k+0.5)/8; V.push([0.5*Math.cos(a), -0.5, 0.5*Math.sin(a)]); }
    V.push([0, -1, 0]);
    const ring = (o, n) => { for (let k = 0; k < n; k++) E.push([o+k, o+(k+1)%n]); };
    ring(T, 8); ring(G, 16);
    for (let k = 0; k < 8; k++) {
      E.push([CT, T+k]);
      E.push([T+k, S+k], [S+k, T+(k+1)%8]);
      E.push([S+k, G+2*k], [S+k, G+(2*k+1)%16], [S+k, G+(2*k+2)%16]);
      E.push([P+k, B]);
    }
    for (let i = 0; i < 16; i++) E.push([G+i, P+(i>>1)]);
    return { verts: V, edges: E };
  },

  // Звёздчатый октаэдр: 6 вершин и 8 шипов на гранях
  stellated_octa() {
    const V = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], E = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++)
      if (Math.floor(i/2) !== Math.floor(j/2)) E.push([i, j]);
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
      const t = V.length;
      V.push([1.1*sx, 1.1*sy, 1.1*sz]);
      E.push([sx > 0 ? 0 : 1, t], [sy > 0 ? 2 : 3, t], [sz > 0 ? 4 : 5, t]);
    }
    return { verts: V, edges: E };
  },

  // Кристаллическая решётка 5×5×5
  lattice() {
    const N = 5, V = [], E = [];
    const id = (i, j, k) => (i*N + j)*N + k;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++)
      V.push([-1 + i/2, -1 + j/2, -1 + k/2]);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) {
      if (i+1 < N) E.push([id(i,j,k), id(i+1,j,k)]);
      if (j+1 < N) E.push([id(i,j,k), id(i,j+1,k)]);
      if (k+1 < N) E.push([id(i,j,k), id(i,j,k+1)]);
    }
    return { verts: V, edges: E };
  },

  // Поверхность Дини: спиральная псевдосфера
  dini() {
    return grid(80, 22, (s, t) => {
      const u = 4*Math.PI*s, v = 0.15 + (Math.PI - 0.3)*t, b = 0.15;
      const x = Math.cos(u)*Math.sin(v), y = Math.sin(u)*Math.sin(v);
      const z = Math.cos(v) + Math.log(Math.tan(v/2)) + b*u;
      return [x, z, y];
    });
  },

  // Трактриса: горн с двумя бесконечными концами
  tractroid() {
    return grid(44, 40, (s, t) => {
      const u = -3 + 6*s, v = 2*Math.PI*t, sech = 1/Math.cosh(u);
      return [sech*Math.cos(v), u - Math.tanh(u), sech*Math.sin(v)];
    }, false, true);
  },

  // Зонт Уитни: (uv, u, v²)
  whitney() {
    return grid(34, 34, (s, t) => {
      const u = 2*s - 1, v = 2*t - 1;
      return [u*v, u, v*v];
    });
  },

  // Обезьянье седло: z = (x³ − 3xy²)/2
  monkey() {
    return grid(36, 36, (s, t) => {
      const x = 2*s - 1, y = 2*t - 1;
      return [x, y, 0.5*(x*x*x - 3*x*y*y)];
    });
  },

  // Фигура Хладни: узловые линии колебания пластины
  chladni() {
    return grid(48, 48, (s, t) => {
      const x = 2*s - 1, y = 2*t - 1;
      const z = Math.cos(3*Math.PI*x)*Math.cos(2*Math.PI*y) - Math.cos(2*Math.PI*x)*Math.cos(3*Math.PI*y);
      return [x, y, 0.35*z];
    });
  },

  // Сфера с гармонической деформацией
  harmonic() {
    return grid(40, 64, (s, t) => {
      const th = Math.PI*s, ph = 2*Math.PI*t;
      const r = 1 + 0.3*Math.sin(3*th)*Math.cos(4*ph);
      return [r*Math.sin(th)*Math.cos(ph), r*Math.cos(th), r*Math.sin(th)*Math.sin(ph)];
    }, false, true);
  },

  // Бокал
  goblet() {
    return lathe([[0.5,-1],[0.5,-0.96],[0.3,-0.9],[0.12,-0.84],[0.1,-0.3],
                  [0.2,-0.2],[0.6,0.15],[0.75,0.5],[0.72,0.8],[0.66,0.95]], 32);
  },

  // Ручной колокольчик (не путать с bell из shapes2.js)
  handbell() {
    const P = [];
    for (let i = 0; i <= 24; i++) {
      const t = i/24;
      P.push([0.18 + 0.85*Math.pow(t, 0.8) + 0.12*Math.pow(t, 8), 0.95 - 1.9*t]);
    }
    return lathe(P, 32);
  },

  // Поганка (не путать с mushroom из shapes2.js)
  toadstool() {
    const P = [[0,-1],[0.3,-1],[0.22,-0.5],[0.2,0.1]];
    for (let i = 0; i <= 12; i++) {
      const t = (Math.PI/2)*i/12;
      P.push([0.2 + 0.85*Math.sin(t), 0.1 + 0.45*Math.cos(t)]);
    }
    P.push([0.9, 0.02], [0.4, 0]);
    return lathe(P, 32);
  },

  // Шахматная пешка
  pawn() {
    const P = [[0,-1],[0.55,-1],[0.55,-0.9],[0.38,-0.8],[0.25,-0.6],[0.2,-0.3],[0.15,0]];
    for (let k = 0; k <= 14; k++) {
      const a = -1.2 + (Math.PI/2 + 1.2)*k/14;
      P.push([0.4*Math.cos(a), 0.5 + 0.4*Math.sin(a)]);
    }
    return lathe(P, 32);
  },

  // Слои волокон Хопфа (проекция на R³): 9 замкнутых кривых
  hopf() {
    const V = [], E = [], N = 64;
    for (const a of [0.4, 0.8, 1.2]) for (const ph of [0, Math.PI/3, 2*Math.PI/3]) {
      const base = V.length;
      for (let i = 0; i < N; i++) {
        const t = 2*Math.PI*i/N;
        V.push([Math.cos(a)*Math.cos(t+ph), Math.cos(a)*Math.sin(t+ph), Math.sin(a)*Math.cos(t)]);
      }
      for (let i = 0; i < N; i++) E.push([base+i, base+(i+1)%N]);
    }
    return { verts: V, edges: E };
  },
};
