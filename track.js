// The course: a closed line over the circuit board, with open ground on both sides of it.
// Forward is +z at heading 0; d is sideways distance, + to the right.
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

const HALF = 8;                 // half the road width
const Track = (() => {
  const pts = [[-150,104],[-80,108],[0,108],[80,106],[146,97],[182,62],[170,20],[128,8],[88,28],[46,42],[10,26],[10,-10],[46,-30],[92,-34],[142,-34],[178,-56],[178,-92],[142,-115],[80,-118],[20,-114],[-30,-114],[-60,-88],[-58,-50],[-42,-12],[-60,24],[-100,32],[-126,4],[-118,-38],[-126,-82],[-160,-98],[-188,-68],[-190,-10],[-190,48],[-182,86]];
  const DESK = [212, 141];     // half the playable desk
  const curve = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])), true, 'centripetal'), NP = Math.round(curve.getLength() / 1.16);
  let q = curve.getSpacedPoints(NP).slice(0, NP);
  for (let pass = 0; pass < 3; pass++) q = q.map((_, i) => {   // round off tight kinks
    const a = V3(0, 0, 0);
    for (let k = -7; k <= 7; k++) a.add(q[(i + k + NP) % NP]);
    return a.multiplyScalar(1 / 15);
  });
  const N = NP, x = [], z = [], hd = [], k = [];
  let L = 0; const s = [];
  for (let i = 0; i < N; i++) { s.push(L); L += q[i].distanceTo(q[(i + 1) % N]); x.push(q[i].x); z.push(q[i].z); }
  for (let i = 0; i < N; i++) { const a = q[(i + N - 1) % N], b = q[(i + 1) % N]; hd.push(Math.atan2(b.x - a.x, b.z - a.z)); }
  for (let i = 0; i < N; i++) k.push(wrapA(hd[(i + 3) % N] - hd[(i + N - 3) % N]) / (6 * L / N));
  const near = (px, pz) => { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const e = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (e < m) { m = e; b = i; } } return s[b]; };
  const T = { N, x, z, s, hd, k, L, near };
  T.mod = v => ((v % L) + L) % L;
  T.diff = (a, b) => { const e = T.mod(a - b); return e > L / 2 ? e - L : e; };
  T.at = v => {                       // position and heading at distance v
    v = T.mod(v); let i = Math.min(N - 1, Math.floor(v / L * N));
    while (i > 0 && s[i] > v) i--; while (i < N - 1 && s[i + 1] <= v) i++;
    const j = (i + 1) % N, f = (v - s[i]) / ((i === N - 1 ? L : s[i + 1]) - s[i]);
    return { x: lerp(x[i], x[j], f), z: lerp(z[i], z[j], f), h: hd[i] + wrapA(hd[j] - hd[i]) * f, k: k[i], i };
  };
  T.pos = (v, d = 0, y = 0) => { const p = T.at(v); return V3(p.x - Math.cos(p.h) * d, y, p.z + Math.sin(p.h) * d); };
  T.locate = (px, pz, hint) => {      // nearest road point, searched around the last one
    let b = 0, m = 1e9;
    for (let o = -14; o <= 14; o++) { const i = (hint + o + N) % N, e = (x[i] - px) ** 2 + (z[i] - pz) ** 2; if (e < m) { m = e; b = i; } }
    const h = hd[b], dx = px - x[b], dz = pz - z[b];
    return { i: b, s: T.mod(s[b] + dx * Math.sin(h) + dz * Math.cos(h)), d: -dx * Math.cos(h) + dz * Math.sin(h), h, k: k[b] };
  };
  // the deck: a graphics card you climb on to, drive along, and leap off
  const up = near(122, -117), cliff = near(26, -114), DECK = 7, ease = u => u * u * (3 - 2 * u);
  T.up = up; T.cliff = cliff; T.deck = DECK; T.start = near(-112, 107); T.gaps = [];
  T.height = v => { v = T.mod(v); if (v < up || v >= cliff) return 0; return DECK * ease(Math.min(1, (v - up) / 30)) + (v > cliff - 9 ? 1.4 * ((v - cliff + 9) / 9) ** 2 : 0); };
  T.pads = [[near(-20, 108), 0], [near(150, 13), -4], [near(110, -34), 0], [near(60, -117), 0], [near(-104, 30), 4], [near(-190, 0), 0]];
  // open ground: how far a car may wander from the racing line on each side before it reaches
  // the desk edge or the part of the desk that belongs to another stretch of the course
  const raw = [-1, 1].map(sd => T.x.map((_, i) => {
    let d = 9;
    for (; d < 12.5; d++) {
      const px = x[i] - Math.cos(hd[i]) * sd * (d + 1), pz = z[i] + Math.sin(hd[i]) * sd * (d + 1);
      if (Math.abs(px) > DESK[0] || Math.abs(pz) > DESK[1]) break;
      let bad = false;
      for (let j = 0; j < N && !bad; j += 2) { const o = Math.min((j - i + N) % N, (i - j + N) % N), e = Math.hypot(x[j] - px, z[j] - pz); if (o > 14 ? e < d + 4 : o > 3 && e < d * .93) bad = true; }
      if (bad) break;
    }
    return d;
  }));
  T.limits = raw.map(a => { const m = a.map((_, i) => { let v = 99; for (let k = -5; k <= 5; k++) v = Math.min(v, a[(i + k + N) % N]); return v; }); return m.map((_, i) => { let v = 0; for (let k = -5; k <= 5; k++) v += m[(i + k + N) % N]; return v / 11; }); });
  T.lim = (v, sd) => { const p = T.at(v), a = T.limits[sd > 0 ? 1 : 0], j = (p.i + 1) % N; return a[p.i] + (a[j] - a[p.i]) * clamp((T.mod(v) - s[p.i]) / (L / N), 0, 1); };
  T.ground = (v, d) => Math.abs(d) <= HALF + .9 ? T.height(v) : 0;
  // solid things on the desk, kept in a coarse grid: { x, z, a, hw, hl, h } boxes or { x, z, r, h } rounds
  const grid = new Map(), cell = v => Math.floor(v / 16); T.solids = [];
  T.solid = o => { T.solids.push(o); const e = o.r || Math.hypot(o.hw, o.hl); for (let i = cell(o.x - e - 2); i <= cell(o.x + e + 2); i++) for (let j = cell(o.z - e - 2); j <= cell(o.z + e + 2); j++) { const k = i * 1000 + j; grid.has(k) ? grid.get(k).push(o) : grid.set(k, [o]); } return o; };
  T.moving = [];
  const push = (o, px, pz, rad) => {
    const dx = px - o.x, dz = pz - o.z;
    if (o.r) { const e = Math.hypot(dx, dz) || .01, p = o.r + rad - e; return p > 0 ? [dx / e, dz / e, p, o] : null; }
    const c = Math.cos(o.a), n = Math.sin(o.a), u = dx * c - dz * n, w = dx * n + dz * c, qu = clamp(u, -o.hw, o.hw), qw = clamp(w, -o.hl, o.hl); let nu = u - qu, nw = w - qw, e = Math.hypot(nu, nw), p = rad - e;
    if (e < .001) { const a = o.hw - Math.abs(u), b = o.hl - Math.abs(w); if (a < b) { nu = Math.sign(u) || 1; nw = 0; p = a + rad; } else { nu = 0; nw = Math.sign(w) || 1; p = b + rad; } e = 1; }
    return p > 0 ? [(nu * c + nw * n) / e, (-nu * n + nw * c) / e, p, o] : null;
  };
  T.hit = (px, py, pz, rad) => { for (const list of [grid.get(cell(px) * 1000 + cell(pz)) || [], T.moving]) for (const o of list) if (py < o.h) { const q = push(o, px, pz, rad); if (q) return q; } return null; };
  T.clear = (px, pz, rad) => { for (const o of T.solids) if (push(o, px, pz, rad)) return false; return true; };
  T.lane = (px, pz) => { let m = 1e9; for (let i = 0; i < N; i++) m = Math.min(m, (x[i] - px) ** 2 + (z[i] - pz) ** 2); return Math.sqrt(m); };
  return T;
})();

