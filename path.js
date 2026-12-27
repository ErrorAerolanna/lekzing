// The course as a set of rails in space. Each stage is one road, or several to choose from; every point has its own "up",
// so a road can loop, roll over, climb a tube wall or leave the ground.
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrapA = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => (t = clamp(t, 0, 1)) * t * (3 - 2 * t);
const LANE = 5, HALF = 8, TUBE = 13, STEP = 2, BANK = 7, CURVE = 5.4;            // where the bank begins and how tightly it curls; lane spacing, half the road, tube radius, distance between samples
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
  // the road curls up at both sides into a bank that can be ridden; it flattens where roads part, meet or close into a tube
  lip(s) { let k = 1; if (this.open || this.fadeIn) k = ease((s - 70) / 50); if (this.close || this.fadeOut) k = Math.min(k, ease((this.len - s - 60) / 50)); const q = this.tube; if (q) k = Math.min(k, Math.max(ease((q[0] - 10 - s) / 50), ease((s - q[1] - 10) / 50))); return k; }
  wide(s) { return this.half(s) + 4.4 * this.lip(s); }                                                                    // half the road, bank and all
  edge(s) { return this.curl(s) > .95 / TUBE ? 16 : Math.max(.6, this.wide(s) - 1.5); }                                   // how far out a car may go
  hole(s) { return !!this.breaks && this.breaks.some(q => s > q[0] && s < q[1]); }                                      // the bridge that is gone from lap two on
  gap(s) { return !!this.air && this.air.some(q => s > q[0] && s < q[1]); }
  // a point on or above the road: x to the right, h along up; also gives the local up
  at(s, x, h = 0, o = {}) { const f = this.frame(s, this.tmp ||= {}), c = this.curl(s); o.p ||= V3(); o.u ||= V3(); o.t = (o.t || V3()).copy(f.t); if (c > 1e-4) { const R = 1 / c, a = x * c, sn = Math.sin(a), cs = Math.cos(a); o.u.copy(f.u).multiplyScalar(cs).addScaledVector(f.r, -sn); o.p.copy(f.p).addScaledVector(f.r, sn * (R - h)).addScaledVector(f.u, R - cs * (R - h)); } else { const b = Math.abs(x) - BANK, k = b > 0 ? this.lip(s) / CURVE : 0; if (k > 1e-3) { const a = b * k, sg = x < 0 ? -1 : 1, sn = Math.sin(a), cs = Math.cos(a), R = 1 / k; o.u.copy(f.u).multiplyScalar(cs).addScaledVector(f.r, -sn * sg); o.p.copy(f.p).addScaledVector(f.r, sg * (BANK + sn * (R - h))).addScaledVector(f.u, R - cs * (R - h)); } else { o.u.copy(f.u); o.p.copy(f.p).addScaledVector(f.r, x).addScaledVector(f.u, h); } } return o; }
  mark(s) { return this.marks.find(m => s >= m.a && s < m.b); }
}

// ---- the courses --------------------------------------------------------------------------------------------
// Where one road ends the next begins; `warp` marks a road reached through a portal, so it may lie anywhere.
const ICO = { down: 'M4 10h40v5H4zM21 18h6v13h8L24 44 13 31h8z', arch: 'M3 14c12-8 30-8 42 0v6h-4v20h-6V26c0-14-22-14-22 0v14H7V20H3z', wave: 'M3 25 45 6 32 42l-10-10-6 8-1-13z', tube: 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 6a14 14 0 1 0 0 28 14 14 0 0 0 0-28zM21 31h6v6h-6z', star: 'M24 3l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 18l14-2z', coil: 'M8 38c22 4 34-6 32-14S20 12 15 20s12 11 17 6l3 5c-9 8-30 3-26-9S38 3 45 18 34 47 8 44z' };
const beside = (q, x) => ({ p: q.p.clone().addScaledVector(V3().crossVectors(q.t, q.u), x), t: q.t, u: q.u });
// three ways apart and back together: one dips under the ground, one runs straight, one climbs and rolls. m = -1 turns it all over
function fork3(fA, m, stage, low, mid, high, o = {}) {
  const { a = 40, b = -70, c = 50, w = 0 } = o, M = Turtle.from(fA, 0).st(140).turn(a * m, 130).st(40).mark('under', 60, 20).st(100 + w).turn(b * m, 190).st(60).mark('under', 60, 0).st(90).turn(c * m, 150), fB = M.f[M.len];
  const L = Turtle.from(fA, -5 * m).st(26).turn(-26 * m, 70, -8 * m).pitch(-30, 60).st(48).pitch(30, 60).turn(-24 * m, 80).turn(70 * m, 170, 22 * m).pitch(6, 30).turn(55 * m, 150, 20 * m).pitch(24, 60).st(20).to(fB, -5 * m, 1.05);
  const H = Turtle.from(fA, 5 * m).st(26).turn(20 * m, 60, 8 * m).pitch(26, 60).st(60).pitch(-26, 70).turn(36 * m, 120).roll(360 * m, 170, 'twist').turn(-95 * m, 200, -24 * m).pitch(-14, 50).st(20).to(fB, 5 * m, 1.1);
  const R = [new Rail(low.id, stage, L, { world: 'cave', side: -m, ...low }), new Rail(mid.id, stage, M, mid), new Rail(high.id, stage, H, { side: m, ...high })]; for (const r of R) r.open = r.close = true; return { R: m > 0 ? R : R.reverse(), f: fB };
}
// three ways down from the heights: a tube, a comet road for the last lap, and a coil
function sky3(fD, m, stage, tube, comet, coil, o = {}) {
  const { turn = 400, drop = 34 } = o, rb = Turtle.from(fD, 5 * m).st(30).turn(30 * m, 80).helix(turn * m, drop, 420, 28 * m).roll(360 * m, 190, 'twist').turn(-20 * m, 80).st(60), fE = beside(rb.f[rb.len], -5 * m);
  const tb = Turtle.from(fD, -5 * m).st(40).turn(-18 * m, 70).pitch(12, 60).turn(80 * m, 190, 18 * m).pitch(-24, 90).turn(70 * m, 150, 14 * m).pitch(12, 40).st(40).to(fE, -5 * m, .9), cm = Turtle.from(fD, 0).st(40).pitch(48, 70).st(90).pitch(-48, 70).turn(100 * m, 200, 24 * m).roll(360 * m, 170, 'twist').to(fE, 0, 1.1);
  const R = [new Rail(tube.id, stage, tb, { look: 'sky', side: -m, tube: [70, tb.len - 70], ...tube }), new Rail(comet.id, stage, cm, { look: 'neon', last: true, ...comet }), new Rail(coil.id, stage, rb, { look: 'sky', side: m, ...coil })]; for (const r of R) r.open = r.close = true; return { R: m > 0 ? R : R.reverse(), f: fE };
}
const TRACKS = [
  { id: 'garden', name: 'สวนยักษ์', about: 'ถ้ำ ท่อ และเมืองแผงวงจร', world: 'garden', build(add) {
  // 0 garden
    const a = new Turtle(V3(0, 16, 0)).st(150).turn(55, 170).pitch(-7, 40).st(60).pitch(7, 40).turn(-85, 210, -20).pitch(8, 40).st(50).pitch(-8, 40).st(40), A = add(new Rail('garden', 0, a, { name: 'สวนยักษ์', breaks: [[384, 402]] }))[0], fA = a.f[a.len];
    // 1 three ways through it
    const m = Turtle.from(fA, 0).st(60).pitch(-6, 40).st(40).turn(40, 130).pitch(6, 40).mark('under', 60, 20).st(100).turn(-70, 190).st(60).mark('under', 60, 0).st(90).turn(50, 150), fB = m.f[m.len];
    const u = Turtle.from(fA, -5).st(26).turn(-26, 70, -8).pitch(-30, 60).st(48).pitch(30, 60).turn(-24, 80).turn(70, 170, 22).pitch(6, 30).turn(55, 150, 20).pitch(24, 60).st(20).to(fB, -5, 1.05);
    const h = Turtle.from(fA, 5).st(26).turn(20, 60, 8).pitch(26, 60).st(60).pitch(-26, 70).turn(36, 120).roll(360, 170, 'twist').turn(-95, 200, -24).pitch(-14, 50).st(20).to(fB, 5, 1.1);
    add(new Rail('under', 1, u, { name: 'ลงใต้ดิน', world: 'cave', side: -1, open: true, close: true, sign: ['ผลึกและทางคดเคี้ยว', 'M4 10h40v5H4zM21 18h6v13h8L24 44 13 31h8z'] }), new Rail('mid', 1, m, { name: 'ลอดสะพาน', sign: ['สั้นที่สุด', 'M3 14c12-8 30-8 42 0v6h-4v20h-6V26c0-14-22-14-22 0v14H7V20H3z'], open: true, close: true }), new Rail('high', 1, h, { name: 'ทางกระดาษ', sign: ['สูงและตีเกลียว', 'M3 25 45 6 32 42l-10-10-6 8-1-13z'], look: 'paper', side: 1, open: true, close: true }));
    // 2 loop and roll
    const l = Turtle.from(fB, 0).st(110).loop(27, 25).st(80).turn(35, 110).pitch(10, 40).roll(-360, 230, 'twist').pitch(-10, 40).st(70), fC = l.f[l.len]; add(new Rail('loop', 2, l, { name: 'ตีลังกา' }));
    // 3 over the pond on paper wings
    const f = Turtle.from(fC, 0).st(60).pitch(24, 50).st(16), a0 = f.len; f.mark('leap', 190).pitch(-44, 210).mark('fly', 640, 0).pitch(20, 60).turn(75, 240, 34).pitch(32, 90).turn(-60, 170, -30).pitch(-32, 90); const a1 = f.len; f.st(70); const fD = f.f[f.len]; add(new Rail('fly', 3, f, { name: 'กระดาษเหาะ', look: 'sky', air: [[a0, a1]] }));
    // 4 roads in the clouds
    const rb = Turtle.from(fD, 5).st(30).turn(30, 80).helix(400, 34, 420, 28).roll(360, 190, 'twist').turn(-20, 80).st(60), fE = (() => { const q = rb.f[rb.len]; return { p: q.p.clone().addScaledVector(V3().crossVectors(q.t, q.u), -5), t: q.t, u: q.u }; })();
    const tb = Turtle.from(fD, -5).st(40).turn(-18, 70).pitch(12, 60).turn(80, 190, 18).pitch(-24, 90).turn(70, 150, 14).pitch(12, 40).st(40).to(fE, -5, .9);
    const cm = Turtle.from(fD, 0).st(40).pitch(48, 70).st(90).pitch(-48, 70).turn(100, 200, 24).roll(360, 170, 'twist').to(fE, 0, 1.1);
    add(new Rail('tube', 4, tb, { name: 'ท่อแก้ว', sign: ['ไต่ผนังได้', 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 6a14 14 0 1 0 0 28 14 14 0 0 0 0-28zM21 31h6v6h-6z'], look: 'sky', side: -1, open: true, close: true, tube: [70, tb.len - 70] }), new Rail('comet', 4, cm, { name: 'ทางดาวตก', sign: ['เปิดเฉพาะรอบสุดท้าย', 'M24 3l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 18l14-2z'], look: 'neon', open: true, close: true, last: true }), new Rail('ribbon', 4, rb, { name: 'เกลียวฟ้า', sign: ['วนลงแล้วม้วนกลับหัว', 'M8 38c22 4 34-6 32-14S20 12 15 20s12 11 17 6l3 5c-9 8-30 3-26-9S38 3 45 18 34 47 8 44z'], look: 'sky', side: 1, open: true, close: true }));
    // 5 straight down into the gate
    const d = Turtle.from(fE, 0).st(50).mark('dive', 250).pitch(-72, 80).st(80).pitch(60, 90).st(40); add(new Rail('dive', 5, d, { name: 'ดิ่ง', look: 'sky' }));
    // 6 the other dimension
    const n = new Turtle(V3(6000, 0, 0)).st(90).roll(180, 130, 'flip').st(60).bend(50, 150).roll(180, 120, 'flip').turn(-70, 180, -24).loop(30, 26).st(40).loop(30, 26).turn(60, 150, 24).pitch(-20, 60).roll(360, 200, 'twist').pitch(20, 60).st(100); add(new Rail('neon', 6, n, { name: 'ทะลุมิติ', look: 'neon', world: 'neon', warp: true }));
    // 7 home straight
    add(new Rail('home', 7, new Turtle(V3(0, 16, -380)).st(380), { name: 'ทางตรงสุดท้าย', home: true, warp: true, breaks: [[190, 208]] }));
  } },
  { id: 'counter', name: 'เคาน์เตอร์น้ำล้น', about: 'น้ำไหลเร็วแต่ลื่น อุโมงค์ชีส', world: 'kitchen', build(add) {
    const a = new Turtle(V3(0, 16, 0)).st(210).pitch(5, 40).pitch(-10, 70).pitch(5, 40).turn(-50, 160).st(60).turn(65, 180, 20).st(60); add(new Rail('k1a', 0, a, { name: 'เขียงออกตัว', look: 'board', breaks: [[262, 280]] }));
    const F = fork3(a.f[a.len], -1, 1, { id: 'k1cheese', name: 'อุโมงค์ชีส', look: 'board', sign: ['ลอดใต้เคาน์เตอร์', ICO.down] }, { id: 'k1plate', name: 'ลอดกองจาน', look: 'tile', sign: ['สั้นที่สุด', ICO.arch] }, { id: 'k1pasta', name: 'เส้นสปาเกตตี', look: 'pasta', sign: ['สูงและตีเกลียว', ICO.wave] }, { a: 30, b: -55, c: 45 }); add(...F.R);
    const l = Turtle.from(F.f, 0).st(80).loop(24, 23).st(46).loop(24, 23).st(60).turn(-45, 130).st(50); add(new Rail('k1loop', 2, l, { name: 'ตะกร้อตีลังกา', look: 'steel' }));
    const c = Turtle.from(l.f[l.len], 0).st(50).pitch(20, 60).st(150).pitch(-20, 60).turn(-40, 110).helix(-400, 46, 460, -26).st(70); add(new Rail('k1slide', 3, c, { name: 'สไลเดอร์น้ำล้น', look: 'water', flood: true }));
    const f = Turtle.from(c.f[c.len], 0).st(60).pitch(24, 50).st(16), a0 = f.len; f.mark('leap', 190).pitch(-42, 200).mark('fly', 300, 0).pitch(18, 60).turn(50, 200, 26).pitch(20, 70).pitch(-20, 70); const a1 = f.len; f.st(70); add(new Rail('k1fly', 4, f, { name: 'ร่อนข้ามอ่าง', look: 'sky', air: [[a0, a1]] }));
    const d = Turtle.from(f.f[f.len], 0).st(50).mark('dive', 160).pitch(-50, 80).pitch(50, 80).st(40); add(new Rail('k1drain', 5, d, { name: 'ลงท่ออ่าง', look: 'steel' }));
    const n = new Turtle(V3(6000, 0, 0)).st(90).turn(50, 170, 18).pitch(-16, 60).st(40).pitch(16, 60).roll(360, 200, 'twist').turn(-80, 220, -20).pitch(14, 60).turn(60, 170, 16).pitch(-14, 60).loop(28, 25).st(60).turn(-60, 180, -16).st(110); add(new Rail('k1pipe', 6, n, { name: 'ท่อใต้น้ำ', look: 'pipe', world: 'neon', mood: 'deep', set: 'deep', warp: true, tube: [70, n.len - 80], wet: true }));
    add(new Rail('k1home', 7, new Turtle(V3(0, 16, -380)).st(380), { name: 'ทางตรงสุดท้าย', look: 'board', home: true, warp: true, breaks: [[190, 208]] }));
  } },
  { id: 'stove', name: 'เตาไฟเดือด', about: 'เปลวไฟติดดับเป็นจังหวะ', world: 'kitchen', build(add) {
    const a = new Turtle(V3(0, 16, 0)).st(220).turn(60, 180).pitch(5, 40).st(90).pitch(-5, 40).turn(-45, 130).st(50); add(new Rail('k2a', 0, a, { name: 'หน้าเตา', look: 'stone', fire: true, breaks: [[456, 474]] }));
    const l = Turtle.from(a.f[a.len], 0).st(80).loop(28, 25).st(70).roll(360, 200, 'twist').st(70).turn(30, 100); add(new Rail('k2loop', 1, l, { name: 'วนก้นหม้อ', look: 'steel', fire: true })); const fB = l.f[l.len];
    const w = Turtle.from(fB, 5).st(40).turn(24, 80).pitch(24, 60).st(70).pitch(-24, 60).turn(-70, 200, -26).roll(-360, 180, 'twist').turn(-20, 90).pitch(-15, 60).st(60).pitch(15, 60).st(60), fC = beside(w.f[w.len], -5), v = Turtle.from(fB, -5).st(50).turn(-20, 80).st(70).mark('under', 120, 0).st(120).turn(-10, 60).st(40).to(fC, -5, 1);
    add(new Rail('k2pan', 2, v, { name: 'ลอดกระทะ', look: 'stone', side: -1, open: true, close: true, fire: true, sign: ['เตาไฟเยอะ ทางสั้น', ICO.arch] }), new Rail('k2lid', 2, w, { name: 'ขอบฝาหม้อ', look: 'steel', side: 1, open: true, close: true, sign: ['สูงและตีเกลียว', ICO.wave] }));
    const c = Turtle.from(fC, 0).st(60).turn(35, 110).helix(430, -58, 520, 26).st(80); add(new Rail('k2steam', 3, c, { name: 'เกลียวไอน้ำ', look: 'sky' }));
    const S = sky3(c.f[c.len], -1, 4, { id: 'k2pipe', name: 'ท่อดูดควัน', sign: ['ไต่ผนังได้', ICO.tube] }, { id: 'k2comet', name: 'ทางประกายไฟ', sign: ['เปิดเฉพาะรอบสุดท้าย', ICO.star] }, { id: 'k2noodle', name: 'เส้นบะหมี่', look: 'pasta', sign: ['วนลงแล้วม้วนกลับหัว', ICO.coil] }, { turn: 380, drop: 30 }); add(...S.R);
    const d = Turtle.from(S.f, 0).st(50).mark('dive', 150).pitch(-42, 80).pitch(42, 80).st(40); add(new Rail('k2dive', 5, d, { name: 'ดิ่งเข้าเตาอบ', look: 'stone' }));
    const n = new Turtle(V3(6000, 0, 0)).st(100).turn(-60, 170, -20).st(60).loop(30, 26).st(60).turn(80, 210, 24).pitch(-16, 60).roll(-360, 200, 'twist').pitch(16, 60).st(60).turn(-50, 150, -18).roll(180, 120, 'flip').st(50).roll(180, 120, 'flip').st(110); add(new Rail('k2oven', 6, n, { name: 'ในเตาอบ', look: 'ember', world: 'neon', mood: 'oven', set: 'oven', warp: true, fire: true }));
    add(new Rail('k2home', 7, new Turtle(V3(0, 16, -380)).st(380), { name: 'ทางตรงสุดท้าย', look: 'stone', home: true, warp: true, breaks: [[190, 208]] }));
  } },
  { id: 'fridge', name: 'ตู้เย็นขั้วโลก', about: 'ถ้ำน้ำแข็งและช่องแช่แข็ง', world: 'fridge', build(add) {
    const a = new Turtle(V3(0, 16, 0)).st(210).turn(-35, 130).turn(70, 220, 20).turn(-35, 130).st(60); add(new Rail('k3a', 0, a, { name: 'ชั้นนม', look: 'ice', wet: true, breaks: [[690, 708]] }));
    const f = Turtle.from(a.f[a.len], 0).st(50).pitch(24, 50).st(16), a0 = f.len; f.mark('leap', 190).pitch(-40, 200).mark('fly', 420, 0).pitch(16, 60).turn(-60, 210, -30).turn(60, 180, 28); const a1 = f.len; f.st(70); add(new Rail('k3fly', 1, f, { name: 'ร่อนข้ามชั้นวาง', look: 'ice', air: [[a0, a1]] }));
    const c = Turtle.from(f.f[f.len], 0).st(60).helix(380, 22, 420, 28).roll(-360, 190, 'twist').st(90); add(new Rail('k3coil', 2, c, { name: 'ลานน้ำแข็งเกลียว', look: 'ice', wet: true }));
    const F = fork3(c.f[c.len], 1, 3, { id: 'k3cave', name: 'ถ้ำน้ำแข็ง', look: 'ice', sign: ['ลอดใต้ชั้นวาง', ICO.down] }, { id: 'k3egg', name: 'แผงไข่', look: 'ice', sign: ['สั้นที่สุด', ICO.arch] }, { id: 'k3milk', name: 'ทางนมหก', look: 'paper', sign: ['สูงและตีเกลียว', ICO.wave] }, { a: 45, b: -60, c: 30 }); add(...F.R);
    const l = Turtle.from(F.f, 0).st(80).loop(25, 23).st(40).loop(29, 25).st(60).turn(40, 130).pitch(18, 60).st(90).pitch(-18, 60).st(40); add(new Rail('k3loop', 4, l, { name: 'วงน้ำแข็งคู่', look: 'ice' }));
    const d = Turtle.from(l.f[l.len], 0).st(50).mark('dive', 140).pitch(-38, 70).pitch(38, 70).st(40); add(new Rail('k3dive', 5, d, { name: 'ดิ่งเข้าช่องแข็ง', look: 'ice' }));
    const n = new Turtle(V3(6000, 0, 0)).st(90).roll(360, 200, 'twist').turn(70, 200, 24).pitch(18, 70).st(40).pitch(-18, 70).helix(-360, 44, 420, -26).st(50).loop(28, 25).turn(60, 170, 22).roll(-360, 190, 'twist').st(110); add(new Rail('k3freeze', 6, n, { name: 'ช่องแช่แข็ง', look: 'ice', world: 'neon', mood: 'freezer', set: 'ice', warp: true, wet: true }));
    add(new Rail('k3home', 7, new Turtle(V3(0, 16, -380)).st(380), { name: 'ทางตรงสุดท้าย', look: 'ice', home: true, warp: true, wet: true, breaks: [[190, 208]] }));
  } }
];
// Hills: a soft rise laid over a flat stretch. It starts and ends at nothing, so the roads before and after still meet.
const HILL = 96; function raiseHills(R) {
  R.humps = []; if (R.world !== 'garden' || R.home || R.last || R.tube) return; const o = {}, far = (a, b) => ![...R.marks.map(m => [m.a, m.b]), ...(R.air || []), ...(R.breaks || [])].some(q => a < q[1] + 24 && b > q[0] - 24);
  for (let s = R.stage ? 70 : 230; s + HILL < R.len - 70 && R.humps.length < 3; s += 12) { let ok = far(s, s + HILL); for (let d = 0; ok && d <= HILL; d += 8) { R.frame(s + d, o); ok = o.u.y > .93 && Math.abs(o.t.y) < .1; } if (!ok) continue; R.humps.push({ a: s, b: s + HILL }); s += HILL + 90; }
  for (const q of R.humps) for (let i = Math.ceil(q.a / STEP); i * STEP < q.b; i++) { const u = (i * STEP - q.a) / HILL, k = Math.PI / HILL * 5.6 * Math.sin(u * 2 * Math.PI); R.P[i * 3 + 1] += 5.6 * Math.sin(u * Math.PI) ** 2; const t = V3().fromArray(R.T, i * 3); t.y += k; t.normalize().toArray(R.T, i * 3); }
}
// Shortcuts: a plank from the rim of a bend straight across its inside. No sign points to it.
function findCut(R) {
  R.cut = null; if (R.world !== 'garden' || R.home || R.last || R.tube) return; const busy = [...R.marks.filter(m => m.name !== 'under').map(m => [m.a, m.b]), ...(R.air || []), ...(R.breaks || [])]; let best = 13;
  for (let s0 = R.stage ? 130 : 210; s0 < R.len - 260; s0 += 12) for (const L of [140, 170, 200, 230]) { const s1 = s0 + L; if (s1 > R.len - 120 || busy.some(q => s0 - 30 < q[1] && s1 + 30 > q[0]) || R.lip(s0) < .97 || R.lip(s1) < .97) continue;
    const a = R.frame(s0), b = R.frame(s1), m = R.frame((s0 + s1) / 2), c = a.p.clone().lerp(b.p, .5), out = c.clone().sub(m.p), side = Math.sign(out.dot(m.r)), bow = Math.hypot(out.x, out.z); if (a.u.y < .85 || b.u.y < .85 || m.u.y < .85 || bow < 24 || a.p.distanceTo(b.p) < L * .72 || Math.abs(out.y) > 9) continue;
    const v = L - a.p.distanceTo(b.p) + bow * .2; if (v > best) { best = v; R.cut = { s0, s1, side }; } }
  const c = R.cut; if (!c) return; const X = c.X = c.side * 10.6, A = R.at(c.s0, X, .25, {}), B = R.at(c.s1, X, .25, {}), chord = B.p.clone().sub(A.p), d = chord.length(), n = chord.normalize(), up = V3(0, 1, 0), t0 = A.t.clone().multiplyScalar(.75).addScaledVector(n, .5).addScaledVector(up, .3).normalize(), t1 = B.t.clone().multiplyScalar(.75).addScaledVector(n, .5).addScaledVector(up, -.3).normalize();
  const cv = new THREE.CubicBezierCurve3(A.p, A.p.clone().addScaledVector(t0, d * .32), B.p.clone().addScaledVector(t1, -d * .32), B.p); cv.arcLengthDivisions = 300; c.len = cv.getLength(); c.f = []; const N = c.n = Math.round(c.len / 2); for (let i = 0; i <= N; i++) { const u = i / N, p = cv.getPointAt(u), t = cv.getTangentAt(u).normalize(), w = u < .5 ? ease(u * 5) : ease((1 - u) * 5), g = (u < .5 ? A.u : B.u).clone().lerp(up, w); g.addScaledVector(t, -g.dot(t)).normalize(); c.f.push({ p, t, u: g }); }
}
// a point on the plank, d along it; before and after its ends the road itself goes on
function cutAt(R, d, x, h, o = {}) { const c = R.cut; if (d <= 0) return R.at(c.s0 + d, c.X + x, h, o); if (d >= c.len) return R.at(c.s1 + d - c.len, c.X + x, h, o); const a = d / c.len * c.n, i = Math.min(c.n - 1, Math.floor(a)), k = a - i, A = c.f[i], B = c.f[i + 1]; o.p = (o.p || V3()).lerpVectors(A.p, B.p, k); o.t = (o.t || V3()).lerpVectors(A.t, B.t, k).normalize(); o.u = (o.u || V3()).lerpVectors(A.u, B.u, k).normalize(); o.p.addScaledVector(V3().crossVectors(o.t, o.u), x).addScaledVector(o.u, h); return o; }
// what the cameras look at: the road, or the plank while a car is on it
const roadAt = (r, s, x, h) => r.cut ? cutAt(r.rail, r.cut.d + (s - r.s), x - r.x, h, {}) : r.rail.at(s, x, h, {});
let COURSE, TRACK; function buildCourse(k) {
  const S = []; TRACK = TRACKS[k]; TRACK.build((...r) => { S.push(r); return r; }); let at = 0; const nom = S.map(r => r.reduce((t, q) => t + q.len, 0) / r.length), from = nom.map(q => (at += q) - q), all = S.flat();
  for (const r of all) r.exit = S[(r.stage + 1) % S.length].some(q => q.warp); for (const r of all) { const n = S[(r.stage + 1) % S.length], q = S[(r.stage + S.length - 1) % S.length]; r.fadeOut = !r.exit && (n.length > 1 || n[0].tube && n[0].tube[0] < 80); r.fadeIn = !r.warp && (q.length > 1 || q[0].tube && q[0].tube[1] > q[0].len - 80); } const cave = all.find(r => r.world === 'cave'); S.forEach((n, i) => n.forEach(r => { raiseHills(r); })); for (const r of all) findCut(r); COURSE = { k, stages: S, nom, from, total: at, all, GATE: 70, cave, id: Object.fromEntries(all.map(q => [q.id, q])) };
}
buildCourse(0);
const progress = (rail, s) => COURSE.from[rail.stage] + clamp(s / rail.len, 0, 1) * COURSE.nom[rail.stage];
const waysTo = (rail, lap) => { const L = COURSE.stages[(rail.stage + 1) % COURSE.stages.length]; return L.some(q => q.last) && !(LAPS > 1 && lap >= LAPS - 1) ? L.filter(q => !q.last) : L; };   // the comet road opens on the last lap
