// The course as a set of rails in space. Each stage is one road, or several to choose from; every point has its own "up",
// so a road can loop, roll over, climb a tube wall or leave the ground.
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
const LANE = 5, HALF = 8, TUBE = 13, STEP = 2;            // lane spacing, half the road, tube radius, distance between samples
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

class Turtle {                                             // drives a pen through space and leaves a frame at every metre
  constructor(p, h = 0) { this.p = p.clone(); this.t = V3(Math.sin(h), 0, Math.cos(h)); this.u = V3(0, 1, 0); this.f = []; this.marks = []; this.w = []; this.k = []; this.cw = 1; this.ck = 0; this.put(0); }
  static from(f, side) { const q = new Turtle(f.p.clone().addScaledVector(V3().crossVectors(f.t, f.u), side)); q.t.copy(f.t); q.u.copy(f.u); q.f.length = 0; q.put(0); return q; }
  get r() { return V3().crossVectors(this.t, this.u).normalize(); }
  put(bank) { this.f.push({ p: this.p.clone(), t: this.t.clone(), u: this.u.clone().applyAxisAngle(this.t, bank) }); }
  get len() { return this.f.length - 1; }
  go(n, step) { n = Math.round(n); for (let i = 0; i < n; i++) { const a = (i + .5) / n, e = 6 * a * (1 - a) / n, b = step(e, (i + 1) / n) || 0; this.p.addScaledVector(this.t, 1); this.u.addScaledVector(this.t, -this.u.dot(this.t)).normalize(); this.put(b); } return this; }
  st(n) { return this.go(n, () => 0); }
  turn(deg, n, bank = Math.sign(deg) * 16) { const a = -deg * Math.PI / 180, y = V3(0, 1, 0), b = bank * Math.PI / 180; return this.go(n, (e, u) => { this.t.applyAxisAngle(y, a * e); this.u.applyAxisAngle(y, a * e); return b * Math.sin(u * Math.PI) ** .8; }); }
  pitch(deg, n) { const a = deg * Math.PI / 180; return this.go(n, e => { const r = this.r; this.t.applyAxisAngle(r, a * e); this.u.applyAxisAngle(r, a * e); }); }
  roll(deg, n, name) { const a = deg * Math.PI / 180; if (name) this.mark(name, n); return this.go(n, e => { this.u.applyAxisAngle(this.t, a * e); }); }
  bend(deg, n) { const a = -deg * Math.PI / 180; return this.go(n, e => { this.t.applyAxisAngle(this.u, a * e); }); }                       // turn about the road's own up
  helix(deg, drop, n, bank) { const a = -deg * Math.PI / 180, y = V3(0, 1, 0); return this.go(n, (e, u) => { this.t.applyAxisAngle(y, a * e); this.u.applyAxisAngle(y, a * e); this.p.y -= drop * e; return bank * Math.PI / 180 * Math.min(1, Math.sin(u * Math.PI) * 2.2); }); }
  loop(R, shift, name = 'loop') { const n = Math.round(R * 7.4), r = this.r; this.mark(name, n); return this.go(n, e => { this.t.applyAxisAngle(r, Math.PI * 2 * e); this.u.applyAxisAngle(r, Math.PI * 2 * e); this.p.addScaledVector(r, shift * e); }); }
  mark(name, n, from = 0) { this.marks.push({ name, a: this.len + from, b: this.len + from + n }); return this; }
  to(f, side, k = 1) {                                     // a smooth way to a given frame
    const a = this.f[this.len], P0 = a.p.clone(), P3 = f.p.clone().addScaledVector(V3().crossVectors(f.t, f.u), side), d = P0.distanceTo(P3) * .42 * k, c = new THREE.CubicBezierCurve3(P0, P0.clone().addScaledVector(a.t, d), P3.clone().addScaledVector(f.t, -d), P3), n = Math.round(c.getLength()), u0 = a.u.clone();
    c.arcLengthDivisions = 400; for (let i = 1; i <= n; i++) { this.p.copy(c.getPointAt(i / n)); this.t.copy(c.getTangentAt(i / n)).normalize(); this.u.copy(u0).lerp(f.u, ease(i / n)); this.u.addScaledVector(this.t, -this.u.dot(this.t)).normalize(); const t2 = c.getTangentAt(Math.min(1, (i + 12) / n)), b = clamp(V3().crossVectors(this.t, t2).y * -2.2, -.35, .35) * Math.sin(i / n * Math.PI); this.put(b); } return this;
  }
}

class Rail {
  constructor(id, stage, t, o = {}) {
    Object.assign(this, { id, stage, marks: t.marks, look: 'toy', world: 'garden', name: '', side: 0, open: false, close: false, air: null, tube: null, ...o }); const f = t.f, n = Math.floor((f.length - 1) / STEP); this.len = f.length - 1; this.n = n + 2;
    this.P = new Float32Array(this.n * 3); this.T = new Float32Array(this.n * 3); this.U = new Float32Array(this.n * 3); for (let i = 0; i < this.n; i++) { const q = f[Math.min(i * STEP, this.len)]; q.p.toArray(this.P, i * 3); q.t.toArray(this.T, i * 3); q.u.toArray(this.U, i * 3); }
  }
  frame(s, o = {}) {
    const last = (this.len / STEP), a = clamp(s / STEP, 0, last), i = Math.min(this.n - 2, Math.floor(a)), k = Math.min(1, i * STEP + STEP > this.len ? (s - i * STEP) / Math.max(.001, this.len - i * STEP) : a - i), over = s < 0 ? s : s > this.len ? s - this.len : 0; const v = (A, q) => q.set(lerp(A[i * 3], A[i * 3 + 3], k), lerp(A[i * 3 + 1], A[i * 3 + 4], k), lerp(A[i * 3 + 2], A[i * 3 + 5], k));
    o.p = v(this.P, o.p || V3()); o.t = v(this.T, o.t || V3()).normalize(); o.u = v(this.U, o.u || V3()); o.u.addScaledVector(o.t, -o.u.dot(o.t)).normalize(); o.r = (o.r || V3()).crossVectors(o.t, o.u); if (over) o.p.addScaledVector(o.t, over); return o;
  }
  curl(s) { const q = this.tube; return q ? ease((s - q[0]) / 60) * ease((q[1] - s) / 60) / TUBE : 0; }             // 1 / radius of the road's cross-section
  lim(s) { return this.open && s < 46 || this.close && s > this.len - 50 ? 0 : this.curl(s) > .95 / TUBE ? 3 : 1; }                                              // how many lanes either side of the middle
  half(s) { let w = HALF; if (this.open) w = lerp(3, w, ease((s - 8) / 46)); if (this.close) w = Math.min(w, lerp(3, HALF, ease((this.len - s - 8) / 50))); return w; }
  hole(s) { return !!this.breaks && this.breaks.some(q => s > q[0] && s < q[1]); }                                      // the bridge that is gone from lap two on
  gap(s) { return !!this.air && this.air.some(q => s > q[0] && s < q[1]); }
  // a point on or above the road: x to the right, h along up; also gives the local up
  at(s, x, h = 0, o = {}) { const f = this.frame(s, this.tmp ||= {}), c = this.curl(s); o.p ||= V3(); o.u ||= V3(); o.t = (o.t || V3()).copy(f.t); if (c > 1e-4) { const R = 1 / c, a = x * c, sn = Math.sin(a), cs = Math.cos(a); o.u.copy(f.u).multiplyScalar(cs).addScaledVector(f.r, -sn); o.p.copy(f.p).addScaledVector(f.r, sn * (R - h)).addScaledVector(f.u, R - cs * (R - h)); } else { o.u.copy(f.u); o.p.copy(f.p).addScaledVector(f.r, x).addScaledVector(f.u, h); } return o; }
  mark(s) { return this.marks.find(m => s >= m.a && s < m.b); }
}

const COURSE = (() => {
  const S = [], add = (...r) => { S.push(r); return r; };
  // 0 garden
  const a = new Turtle(V3(0, 16, 0)).st(150).turn(55, 170).pitch(-7, 40).st(60).pitch(7, 40).turn(-85, 210, -20).pitch(8, 40).st(50).pitch(-8, 40).st(40), A = add(new Rail('garden', 0, a, { name: 'สวนยักษ์', breaks: [[384, 402]] }))[0], fA = a.f[a.len];
  // 1 three ways through it
  const m = Turtle.from(fA, 0).st(60).pitch(-6, 40).st(40).turn(40, 130).pitch(6, 40).mark('under', 60, 20).st(100).turn(-70, 190).st(60).mark('under', 60, 0).st(90).turn(50, 150), fB = m.f[m.len];
  const u = Turtle.from(fA, -5).st(26).turn(-26, 70, -8).pitch(-30, 60).st(48).pitch(30, 60).turn(-24, 80).turn(70, 170, 22).pitch(6, 30).turn(55, 150, 20).pitch(24, 60).st(20).to(fB, -5, 1.05);
  const h = Turtle.from(fA, 5).st(26).turn(20, 60, 8).pitch(26, 60).st(60).pitch(-26, 70).turn(36, 120).roll(360, 170, 'twist').turn(-95, 200, -24).pitch(-14, 50).st(20).to(fB, 5, 1.1);
  add(new Rail('under', 1, u, { name: 'ลงใต้ดิน', world: 'cave', side: -1, open: true, close: true }), new Rail('mid', 1, m, { name: 'ลอดสะพาน', open: true, close: true }), new Rail('high', 1, h, { name: 'ทางกระดาษ', look: 'paper', side: 1, open: true, close: true }));
  // 2 loop and roll
  const l = Turtle.from(fB, 0).st(110).loop(27, 25).st(80).turn(35, 110).pitch(10, 40).roll(-360, 230, 'twist').pitch(-10, 40).st(70), fC = l.f[l.len]; add(new Rail('loop', 2, l, { name: 'ตีลังกา' }));
  // 3 over the pond on paper wings
  const f = Turtle.from(fC, 0).st(60).pitch(24, 50).st(16), a0 = f.len; f.mark('leap', 190).pitch(-44, 210).mark('fly', 640, 0).pitch(20, 60).turn(75, 240, 34).pitch(32, 90).turn(-60, 170, -30).pitch(-32, 90); const a1 = f.len; f.st(70); const fD = f.f[f.len]; add(new Rail('fly', 3, f, { name: 'กระดาษเหาะ', look: 'sky', air: [[a0, a1]] }));
  // 4 roads in the clouds
  const rb = Turtle.from(fD, 5).st(30).turn(30, 80).helix(400, 34, 420, 28).roll(360, 190, 'twist').turn(-20, 80).st(60), fE = (() => { const q = rb.f[rb.len]; return { p: q.p.clone().addScaledVector(V3().crossVectors(q.t, q.u), -5), t: q.t, u: q.u }; })();
  const tb = Turtle.from(fD, -5).st(40).turn(-18, 70).pitch(12, 60).turn(80, 190, 18).pitch(-24, 90).turn(70, 150, 14).pitch(12, 40).st(40).to(fE, -5, .9);
  const cm = Turtle.from(fD, 0).st(40).pitch(48, 70).st(90).pitch(-48, 70).turn(100, 200, 24).roll(360, 170, 'twist').to(fE, 0, 1.1);
  add(new Rail('tube', 4, tb, { name: 'ท่อแก้ว', look: 'sky', side: -1, open: true, close: true, tube: [70, tb.len - 70] }), new Rail('comet', 4, cm, { name: 'ทางดาวตก', look: 'neon', open: true, close: true, last: true }), new Rail('ribbon', 4, rb, { name: 'เกลียวฟ้า', look: 'sky', side: 1, open: true, close: true }));
  // 5 straight down into the gate
  const d = Turtle.from(fE, 0).st(50).mark('dive', 250).pitch(-72, 80).st(80).pitch(60, 90).st(40); add(new Rail('dive', 5, d, { name: 'ดิ่ง', look: 'sky' }));
  // 6 the other dimension
  const n = new Turtle(V3(6000, 0, 0)).st(90).roll(180, 130, 'flip').st(60).bend(50, 150).roll(180, 120, 'flip').turn(-70, 180, -24).loop(30, 26).st(40).loop(30, 26).turn(60, 150, 24).pitch(-20, 60).roll(360, 200, 'twist').pitch(20, 60).st(100); add(new Rail('neon', 6, n, { name: 'ทะลุมิติ', look: 'neon', world: 'neon' }));
  // 7 home straight
  add(new Rail('home', 7, new Turtle(V3(0, 16, -380)).st(380), { name: 'ทางตรงสุดท้าย', breaks: [[190, 208]] }));
  let at = 0; const nom = S.map(r => r.reduce((t, q) => t + q.len, 0) / r.length), from = nom.map(q => (at += q) - q); return { stages: S, nom, from, total: at, all: S.flat(), GATE: 70, id: Object.fromEntries(S.flat().map(q => [q.id, q])) };
})();
const progress = (rail, s) => COURSE.from[rail.stage] + clamp(s / rail.len, 0, 1) * COURSE.nom[rail.stage];
const waysTo = (rail, lap) => { const L = COURSE.stages[(rail.stage + 1) % COURSE.stages.length]; return L.some(q => q.last) && !(LAPS > 1 && lap >= LAPS - 1) ? L.filter(q => !q.last) : L; };   // the comet road opens on the last lap
