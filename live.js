// Living things that get in the way of everybody: a cat's paw, a giant hand, a line of ants. And once a race, a boss in the middle of the road.
let LV = null, BOSS = null, balls = []; const LIVE = ['paw', 'hand', 'ants'];
Object.assign(PAINTS, { fur: [0xf0943a, .85, 0, .05], furd: [0xc4601c, .85, 0, .03], cream: [0xfff1dc, .8, 0, .06], bean: [0xff8fa4, .55, 0, .1], skin: [0xf6b98e, .6, 0, .06], nail: [0xffdcd0, .3, 0, .08], sleeve: [0x2a63d8, .8, 0, 0], ant: [0x5a2a1c, .35, 0, .03], sugar: [0xffffff, .5, 0, .2], pot: [0xf4efe6, .22, .05, .03], potd: [0xd8342c, .3, .1, .04], eye: [0xffe25a, .3, 0, 3.2], vent: [0xff7a1e, .4, 0, 2], rice: [0xffffff, .6, 0, .16], nori: [0x14281c, .6, 0, 0], ember: [0xff3a2a, .5, 0, 1.6], leaf2: [0x3dffb0, .4, 0, 1.5], steamb: [0x6ec4ff, .4, 0, 1.1] });
function liveKit() {
  if (KIT.lv_paw) return; const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), rod = (r, l, n = 20, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n), ball = (r, sx = 1, sy = 1, sz = 1, n = 22) => new THREE.SphereGeometry(r, n, 14).scale(sx, sy, sz), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 18), H = Math.PI / 2;
  // both reach in from +x and strike with their underside at the origin
  const arm = 34, up = .42, ax = d => [2 + Math.cos(up) * d, 2.4 + Math.sin(up) * d, 0], AR = [0, 0, -(H - up)];
  KIT.lv_paw = mergeOf([[ball(3.1, 1.15, .72, 1.08, 30), 'cream', [0, 2.2, 0]], [cap(2.5, arm), 'fur', ax(arm / 2 + 1), AR], ...[4, 8, 12.5, 17, 22, 27].map((d, i) => [new THREE.TorusGeometry(2.42, .34, 8, 26, 4.4), 'furd', ax(d + 1), [0, H, 0].map((v, k) => k === 0 ? up * -0 : v)]), ...[-1.9, -.65, .65, 1.9].flatMap((z, i) => [[ball(1.12, 1.2, .82, .84, 18), 'cream', [-2.7 + Math.abs(z) * .32, 1.35, z]], [ball(.5, 1, .5, .8, 12), 'bean', [-2.9 + Math.abs(z) * .32, .42, z]], [new THREE.ConeGeometry(.17, .9, 8), 'steel', [-3.9 + Math.abs(z) * .32, .95, z], [0, 0, H + .35]]]), [ball(1.35, 1, .35, 1.2, 18), 'bean', [-.1, .3, 0]]]);
  KIT.lv_hand = mergeOf([[ball(3, 1.12, .52, 1.05, 28), 'skin', [0, 1.7, 0]], ...[[-2.1, 0], [-.72, .5], [.72, .45], [2.05, -.1]].flatMap(([z, l], i) => [[cap(.74, 2.6 + l), 'skin', [-3.5 - l * .5, 1.25, z], [0, 0, H - .16]], [ball(.5, 1.1, .32, .8, 12), 'nail', [-5.2 - l, 1.5, z]]]), [cap(.82, 2.2), 'skin', [-.7, 1.2, 3.3], [H - .1, -.75, 0]], [cap(1.75, 10), 'skin', ax(6), AR], [rod(2.6, 26, 26, 3.2), 'sleeve', ax(23), AR], [rod(2.75, 1.5, 26), 'yellow', ax(10), AR]]);
  KIT.lv_ant = mergeOf([[ball(.52, 1, .85, 1.25, 14), 'ant', [0, .72, -.85]], [ball(.34, 1, .9, 1.1, 12), 'ant', [0, .7, 0]], [ball(.42, 1, .9, 1, 12), 'ant', [0, .82, .68]], ...[-1, 1].flatMap(s => [[ball(.12, 1, 1, 1, 8), 'white', [s * .2, 1, 1]], [rod(.045, .7, 5), 'ant', [s * .2, 1.3, 1.1], [.7, 0, -s * .35]], ...[-.35, 0, .35].map(z => [rod(.06, 1, 5), 'ant', [s * .6, .4, z], [0, 0, s * .85]])])]);
  KIT.lv_cube = mergeOf([[box(1.2, 1.2, 1.2), 'sugar', [0, 2, 0], [.1, .4, .05]]]);
  // the boss: a rice cooker that stood up. Its face looks back down the road
  const prof = [[0, 0], [2.3, .05], [2.9, .5], [3.2, 1.6], [3.2, 3.6], [3.05, 4.1], [0, 4.1]].map(q => new THREE.Vector2(...q)), pot = new THREE.LatheGeometry(prof, 36);
  KIT.lv_body = mergeOf([[pot, 'pot'], [rod(3.27, .5, 36), 'potd', [0, .95, 0]], [rod(3.3, .22, 36), 'steel', [0, 4.05, 0]], [box(3.7, 1.9, .5), 'dark', [0, 2.6, -3]], ...[-1, 1].flatMap(s => [[box(1.05, .5, .3), 'eye', [s * .95, 2.95, -3.2], [0, 0, s * .32]], [ball(.95, 1, 1, 1, 18), 'gun', [s * 3.35, 2.9, 0]], [box(.5, 1.3, 2), 'potd', [s * 3.3, 1.3, .6]], [rod(.8, 1.1, 18), 'dark', [s * 1.7, -.5, .3], [0, 0, H]], [rod(.42, 1.14, 14), 'steel', [s * 1.7, -.5, .3], [0, 0, H]]]), ...[-.9, -.3, .3, .9].map(x => [box(.34, .3, .24), 'vent', [x, 2, -3.2]]), [box(1.5, .55, .5), 'steel', [0, .95, -3.2]], [ball(.26, 1, 1, 1, 12), 'vent', [0, .95, -3.5]], [rod(1.5, .9, 24, 1.9), 'gun', [0, -.4, 0]], [rod(.9, .8, 20, 1.2), 'vent', [0, -1, 0]]]);
  KIT.lv_lid = mergeOf([[ball(3.15, 1, .5, 1, 34).translate(0, 0, -3), 'potd', [0, 0, 0]], [rod(3.2, .3, 36).translate(0, 0, -3), 'steel'], [rod(.55, .8, 16).translate(0, 1.8, -3), 'dark'], [ball(.75, 1, .6, 1, 16).translate(0, 2.3, -3), 'yellow'], ...[-1, 1].map(s => [new THREE.ConeGeometry(.42, 1.7, 5).translate(s * 1.9, 1.7, -3), 'steel', [0, 0, 0]])]);
  KIT.lv_armL = mergeOf([[cap(.5, 2), 'gun', [0, -1.2, 0]], [ball(.72, 1, 1, 1, 16), 'potd', [0, -2.6, 0]], [cap(.46, 1.8), 'pot', [0, -2.9, -1.3], [H, 0, 0]], [rod(.2, 3.4, 10), 'wood', [0, -2.9, -4], [H, 0, 0]], [ball(1.35, .85, .18, 1.25, 18), 'wood', [0, -2.9, -6.2]]]);
  KIT.lv_armR = mergeOf([[cap(.5, 2), 'gun', [0, -1.2, 0]], [ball(.72, 1, 1, 1, 16), 'potd', [0, -2.6, 0]], [cap(.46, 1.8), 'pot', [0, -2.9, -1.3], [H, 0, 0]], [rod(1.9, .35, 28), 'steel', [0, -2.9, -3], [H, 0, 0]], [ball(.6, 1, 1, .6, 14), 'potd', [0, -2.9, -3.4]]]);
  const tri = new THREE.ExtrudeGeometry(new THREE.Shape([[-1.5, -1.1], [1.5, -1.1], [0, 1.5]].map(q => new THREE.Vector2(...q))), { depth: .9, bevelEnabled: true, bevelSize: .4, bevelThickness: .3, bevelSegments: 3 }).translate(0, 0, -.45);
  KIT.lv_hot = mergeOf([[ball(1.75, 1, 1, 1, 20), 'ember'], ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, y = 1 - (i + .5) / 13, r = Math.sqrt(1 - y * y); return [ball(.42, 1, .7, 1.5, 8), 'rice', [Math.cos(a) * r * 1.62, y * 1.62, Math.sin(a) * r * 1.62], [i, a, 0]]; })]);
  KIT.lv_oni = mergeOf([[tri, 'rice'], [box(1.5, 1.5, 1.62), 'nori', [0, -.9, 0]], ...[-1, 1].map(s => [new THREE.TorusGeometry(2.3, .13, 6, 30), 'leaf2', [0, 0, s * .1]])]);
  KIT.lv_wave = mergeOf([[cap(.85, 17), 'steamb', [0, 0, 0], [0, 0, H]], ...[-7, -3.5, 0, 3.5, 7].map(x => [ball(1.35, 1.2, .8, 1, 12), 'rice', [x, .25, 0]])]);
}
const liveThings = () => { liveKit(); for (const [n, m] of [['lv_ant', 34], ['lv_cube', 4], ['lv_hot', 10], ['lv_oni', 4], ['lv_wave', 3]]) addThing(n, m); };
const part = k => { const m = new THREE.Mesh(KIT[k], toyMat); m.userData.keep = true; m.castShadow = true; m.frustumCulled = false; return m; };
const meow = () => { beep(620, 1050, .16, .16, 'triangle'); beep(1050, 480, .34, .15, 'triangle', .15); };

// ---- who comes, and where ---------------------------------------------------------------------------------------------------------
const flatAt = (R, s) => { const f = R.frame(s, {}); return f.u.y > .9 && Math.abs(f.t.y) < .22 && R.lip(s) > .9 && !R.gap(s) && !R.hole(s) && !(R.cut && s > R.cut.s0 - 30 && s < R.cut.s1 + 30); };
function callLive(kind, R = me.rail, s = me.s + 190) {
  dropLive(); const side = Math.random() < .5 ? -1 : 1; LV = { kind, rail: R, s, side, x: side * 7, h: 9, t: 0, st: 'wait', n: 0, hit: new Set(), near: false }; if (kind !== 'ants') { LV.m = part('lv_' + kind); scene.add(LV.m); }
  if (!profile.seen['lv' + kind] && !warming) { profile.seen['lv' + kind] = 1; $('hint').textContent = { paw: 'แมวตบ! หนีเงาบนถนน', hand: 'มือยักษ์จะตบ! หนีเงาบนถนน', ants: 'ขบวนมดข้ามถนน กระโดดข้าม!' }[kind]; $('hint').hidden = false; hintT = clock + 2.6; }
  if (kind === 'paw' && me.t > 1) meow();
}
function dropLive() { if (LV?.m) scene.remove(LV.m); LV = null; }
function clearLive() { dropLive(); dropBoss(); balls.length = 0; me && (me.lvAt = '', me.bossed = false); }
function planLive() {
  if (lesson || learning() || me.done || BOSS) return; const R = me.rail, whole = COURSE.total * LAPS, p = me.prog / whole;
  if (!me.bossed && p > (LAPS > 1 ? .44 : .4) && p < .74 && R.world === 'garden' && !R.last && !me.ult && !me.cut) { me.bossed = true; callBoss(); return; }
  const key = R.id + me.lap; if (me.lvAt === key || LV) return; if (me.s < 60) return; me.lvAt = key; if (R.world !== 'garden' || R.last || R.tube || me.t < 14 || Math.random() > .62) return;
  for (let s = me.s + 170; s < Math.min(R.len - 70, me.s + 420); s += 12) if (flatAt(R, s) && flatAt(R, s - 24) && !thingsOn(R, me.lap).some(e => !SAFE.has(e.t) && Math.abs(e.s - s) < 26 && e.dead < clock)) { const n = me.lvN = (me.lvN ?? Math.random() * 3 | 0) + 1; callLive(LIVE[n % 3], R, s); return; }
}
function stepBeasts(dt) {
  if (state === 'race' && !warming) planLive(); const e = LV; if (e) { e.t += dt; e.kind === 'ants' ? stepAnts(e, dt) : stepPaw(e, dt); if (LV && (e.rail !== me.rail || me.s > e.s + 45 || e.t > 30) && e.st !== 'down') dropLive(); }
  if (BOSS) stepBoss(dt); stepBalls(dt);
}
// It waits above the edge, picks the car that is about to pass, shows where it will land, and lands there.
function stepPaw(e, dt) {
  const R = e.rail, edge = R.edge(e.s); e.c = (e.c || 0) + dt;
  if (e.st === 'wait') { e.h += (8 + Math.sin(e.t * 5) * .6 - e.h) * (1 - Math.exp(-dt * 6)); e.x += (e.side * 7 - e.x) * (1 - Math.exp(-dt * 4)); const L = racers.filter(r => r.rail === R && !(r.wreck > 0) && !r.done && !r.cut && e.s - r.s > r.v * .45 && e.s - r.s < r.v * 1.05), r = L.includes(me) ? me : L[0]; if (r && e.c > .3) { e.st = 'aim'; e.c = 0; e.to = clamp(r.tx, -edge, edge); if (r === me) { beep(1500, 1500, .07, .2, 'square'); } } }
  else if (e.st === 'aim') { e.x += (e.to - e.x) * (1 - Math.exp(-dt * 12)); e.h += (9.5 - e.h) * (1 - Math.exp(-dt * 8)); if (e.c > .72) { e.st = 'fall'; e.c = 0; } }
  else if (e.st === 'fall') { e.h = 9.5 * (1 - (e.c / .11) ** 2); if (e.c > .11) { e.h = 0; e.st = 'down'; e.c = 0; e.n++; const p = R.at(e.s, e.x, .3, {}).p; if (p.distanceTo(me.p) < 120) { quake(.7); boom(.7); if (e.kind === 'paw') cutSound(); for (let i = 0; i < 5; i++) puff(p.clone().add(V3(rnd(3), 0, rnd(3))), 2, new THREE.Color(.75, .7, .62), 8, 1.8, .7, .5); ring(p, 8, HDR(0xffffff, 1.3), .4); } } }
  else if (e.st === 'down') {
    e.h = Math.abs(Math.sin(e.c * 16)) * .5 * Math.exp(-e.c * 9); for (const r of racers) { const d = e.s - r.s; if (r.rail !== R || r.cut || Math.abs(d) > 4 + r.v * dt || e.hit.has(r)) continue; const dx = Math.abs(r.x - e.x); if (dx < 4 && r.h < 4.5) { e.hit.add(r); if (strike(r, 30, null, e.kind, { world: true, stun: .8, lift: 17 }) && mine(r)) pop(e.kind === 'paw' ? 'โดนแมวตบ!' : 'โดนมือยักษ์ตบ!'); } else if (mine(r) && dx < 7.5) { e.hit.add(r); gain(16); prize(pos(r, 1.5), 4); combo(e.kind === 'paw' ? 'หลบแมวตบ' : 'หลบมือยักษ์', 2); } }
    for (const b of shells) if (mine(b.from) && b.rail === R && Math.abs(b.s - e.s) < 5 && Math.abs(b.x - e.x) < 4.5 && !b.dead) { e.hurt = true; endShell(b); gain(14); prize(R.at(e.s, e.x, 3, {}).p, 6); combo('ไล่กลับ'); if (e.kind === 'paw') meow(); break; }
    if (e.c > .5 || e.hurt) { e.st = e.n > 1 || e.hurt ? 'gone' : 'wait'; e.c = 0; }
  } else { e.h += dt * 30; e.x += e.side * dt * 26; if (e.c > 1.2) { dropLive(); return; } }
  if (e.m) { const a = R.at(e.s, clamp(e.x, -BANK, BANK), e.h, {}); a.p.addScaledVector(V3().crossVectors(a.t, a.u), e.x - clamp(e.x, -BANK, BANK)); e.m.position.copy(a.p); basis(a, e.m.quaternion); if (e.side > 0) e.m.quaternion.multiply(FACE); e.m.quaternion.multiply(YQ.setFromAxisAngle(ZA, e.st === 'aim' ? .25 : e.st === 'fall' || e.st === 'down' ? 0 : .12 + Math.sin(e.t * 5) * .08)); }
}
// The line has a gap that wanders along; otherwise it takes a jump. Ants carry a part away when somebody drives through them.
const antGap = e => Math.sin(e.t * .5 + e.side) * 5;
function stepAnts(e, dt) {
  const R = e.rail; for (const r of racers) { if (r.rail !== R || r.cut || e.hit.has(r) || r.wreck > 0) continue; const d = e.s - r.s; if (d > 1.5 || d < -r.v * dt - 2) continue; e.hit.add(r); const g = Math.abs(r.x - antGap(e)) < 2.6; if (r.h > 1.1 || g) { if (mine(r)) { gain(12); combo(g && r.h < 1 ? 'ลอดช่องมด' : 'กระโดดข้ามมด', 2); prize(pos(r, 1.5), 3); } continue; }
    if (r.safe > 0 || r.full > 0) continue; r.v *= .72; r.boost = 0; r.slide = 0; e.shy = e.t; e.sx = r.x; sparkle(pos(r, .6), 14, r, HDR(0xffd9a0, 1.5), 9); if (r.gear.length) knocked(r); if (mine(r)) { quake(.4); clang(.4); buzz(40); pop('ชนขบวนมด!'); } }
}
function liveCost(r, add) { const e = LV; if (e && e.rail === r.rail && e.s > r.s && e.s - r.s < r.v * 1.1) { if (e.kind === 'ants') { if (e.s - r.s < r.v * .3 && !r.air && Math.abs(r.x - antGap(e)) > 2.4 && Math.random() < .5) jump(r); } else if ((e.st === 'aim' || e.st === 'fall' || e.st === 'down') && Math.random() < .5 + r.ai.skill * .4) add(e.to, 4.4, 14); } for (const b of balls) if (b.rail === r.rail && b.s > r.s && b.s - r.s < r.v && b.k === 'hot') add(b.x, 3, 10); }

// ---- the boss --------------------------------------------------------------------------------------------------------------------
function callBoss() {
  dropLive(); const g = new THREE.Group(), body = part('lv_body'), lid = part('lv_lid'), L = part('lv_armL'), R = part('lv_armR'); lid.position.set(0, 4.2, 3); L.position.set(-3.6, 3, 0); R.position.set(3.6, 3, 0); g.add(body, lid, L, R); g.scale.setScalar(2.1); scene.add(g);
  BOSS = { g, lid, L, R, t: 0, d: 150, x: 0, tx: 0, h: 34, hp: 100, atk: 2.6, open: 0, hurt: 0, wave: 0, max: warming ? 9 : 24, n: 0 }; if (warming) return; $('bossT').textContent = 'หม้อข้าวเหล็ก'; $('boss').hidden = false; pop('บอสมาแล้ว!', true); beep(110, 70, .7, .4, 'sawtooth'); later(.35, () => beep(110, 60, .9, .4, 'sawtooth')); quake(.8);
  if (!profile.seen.boss) later(1.4, () => { profile.seen.boss = 1; $('hint').textContent = 'ชนก้อนวงเขียวส่งคืนบอส หลบก้อนแดง'; $('hint').hidden = false; hintT = clock + 3.4; });
}
function dropBoss() { if (BOSS) scene.remove(BOSS.g); BOSS = null; $('boss').hidden = true; }
const bossAt = (h = 2) => { const o = walk(me, BOSS.d, BOSS.x); return { o, a: o.rail.at(clamp(o.s, 0, o.rail.len), clamp(BOSS.x, -BANK, BANK), BOSS.h + h, {}) }; };
function hurtBoss(n, why) { const b = BOSS; if (!b || b.end) return; b.hp -= n; b.hurt = 1; const p = bossAt(3).a.p; sparkle(p, 40, me, HOT, 24); light(p, 0xffa050, 260, 12); shock(p, .8); quake(.6); boom(.5); crashSound(.7); stop(.05); buzz(40); gain(9); me.hits++; combo(why || 'ตีบอส'); if (b.hp <= 0) beatBoss(p); }
function beatBoss(p) {
  const b = BOSS; b.end = 'dead'; b.et = 0; pop('ล้มบอสสำเร็จ!', true); slow(.22, .8); flash(.6, 0xffd23a); boom(1); quake(1); prize(p, 40); gain(100); boost(me, 2.6, 40); balls.length = 0; me.bossWon = true; const vel = velo(me, .8);
  for (const m of [b.lid, b.L, b.R]) { m.updateWorldMatrix(true, false); const q = part('lv_' + (m === b.lid ? 'lid' : m === b.L ? 'armL' : 'armR')); m.matrixWorld.decompose(q.position, q.quaternion, q.scale); m.visible = false; const v = vel.clone().add(V3(rnd(26), 22 + Math.random() * 16, rnd(26))), w = V3(rnd(7), rnd(7), rnd(7)); show(q, 2, (k, dt) => { v.y -= 40 * dt; q.position.addScaledVector(v, dt); q.rotation.x += w.x * dt; q.rotation.y += w.y * dt; q.scale.setScalar(2.1 * (1 - ease((k - .8) / .2))); }); }
  for (let i = 0; i < 6; i++) later(i * .12, () => { if (BOSS === b) { const q = bossAt(2 + rnd(3)).a.p.add(V3(rnd(4), rnd(3), rnd(4))); sparkle(q, 34, me, HOT, 26); light(q, 0xff8a3c, 380, 9); puff(q, 5, new THREE.Color(.6, .6, .65), 9, 2, 1, .5); boom(.4); } });
}
function stepBoss(dt) {
  const b = BOSS; b.t += dt; if (me.done && !b.end) { b.end = 'left'; b.et = 0; } if (b.end) { b.et += dt; if (b.end === 'dead') { b.h += dt * (6 - b.et * 20); b.d -= dt * 14; if (b.et > 1.1) { dropBoss(); return; } } else { b.h += dt * 34 * b.et; b.d += dt * 90; if (b.et > 1.5) { dropBoss(); return; } } }
  else {
    b.h += (4 + Math.sin(b.t * 3) * .5 - b.h) * (1 - Math.exp(-dt * 2.6)); b.d += (46 + Math.sin(b.t * .8) * 7 - b.d) * (1 - Math.exp(-dt * 2.2)); b.x += (b.tx - b.x) * (1 - Math.exp(-dt * 2.6)); if (b.t > b.max) { b.end = 'left'; b.et = 0; pop('บอสหนีไปแล้ว'); }
    // nothing else is in the way while it is here
    for (const [R, from] of [[me.rail, me.s], ...me.s > me.rail.len - 280 ? [[nextOf(me), 0]] : []]) for (const e of thingsOn(R, R.stage ? me.lap : me.lap + (R !== me.rail ? 1 : 0))) if (!SAFE.has(e.t) && e.s > from + 20 && e.s < from + 330 && e.dead < clock + 3) e.dead = clock + 7;
    if ((b.atk -= dt) < 0 && me.rail.world !== 'neon' && !me.cut) { b.atk = lvl([2.5, 2.1, 1.7]) * (b.hp < 45 ? .8 : 1); b.n++; b.tx = rnd(4.5); bossThrow(b.n % 4 === 3 ? 'wave' : 'balls'); }
    if (me.ult && me.ult.t > 1.6 && b.ult !== me.ult) { b.ult = me.ult; hurtBoss(48, 'ไม้ตายใส่บอส'); }
    const { o } = bossAt(); for (const s of shells) if (mine(s.from) && !s.dead && s.rail === o.rail && s.s > o.s - 3 && s.s < o.s + 10 && !s.bossed) { s.bossed = true; hurtBoss(s.dmg > 40 ? 13 : 9); if (!s.pierce && !s.wide) endShell(s); }
  }
  if (BOSS !== b) return; b.open *= Math.exp(-dt * 3); b.hurt *= Math.exp(-dt * 6); const { a } = bossAt(0); b.g.position.copy(a.p); basis(a, b.g.quaternion); b.g.quaternion.multiply(YQ.setFromAxisAngle(ZA, clamp((b.tx - b.x) * -.06, -.3, .3) + Math.sin(clock * 40) * .08 * b.hurt)); b.lid.rotation.x = b.open * 1.1 + Math.abs(Math.sin(clock * 14)) * .05; b.L.rotation.set(-.5 - b.open * 1.6 + Math.sin(b.t * 3) * .15, 0, -.25); b.R.rotation.set(-.5 + Math.sin(b.t * 3 + 1) * .15, 0, .25);
  if (Math.random() < dt * 40) { const p = b.g.localToWorld(V3(0, -1.2, 0)), v = velo(me, .7); sparks.add(p.x + rnd(1), p.y, p.z + rnd(1), v.x + rnd(3), v.y - 9, v.z + rnd(3), .2, .35, HOT, { g: 0 }); } if (!warming) $('bossB').style.width = Math.max(0, b.hp) + '%';
}
function bossThrow(k) {
  const b = BOSS, o = walk(me, b.d - 6); b.open = 1; if (o.s > o.rail.len - 10 || o.s < 4) return; const add = (k, x, wait = 0) => balls.push({ k, rail: o.rail, s: o.s, x, lane: clamp(Math.round(x / LANE), -1, 1), h: k === 'wave' ? .9 : 1.9, v: me.v * .32, t: -wait, y: 7, id: Math.random() }); beep(300, 900, .14, .2, 'square');
  if (k === 'wave') { add('wave', 0); return; } const m = Math.min(6.4, o.rail.edge(o.s)), good = rnd(m * .8), L = [-6, -2, 2, 6].map(x => clamp(x + rnd(1), -m, m)).filter(x => Math.abs(x - good) > 4).sort(() => Math.random() - .5).slice(0, lvl([1, 2, 3])); add('oni', good); L.forEach((x, i) => add('hot', x, .08 + i * .08));
}
function stepBalls(dt) {
  for (let i = balls.length - 1; i >= 0; i--) {
    const q = balls[i]; if (!q) continue; q.t += dt; if (q.t < 0) continue; if (q.back) { q.back.k += dt / .38; const B = BOSS; if (!B || q.back.k >= 1) { balls.splice(i, 1); if (B) hurtBoss(21, 'ส่งคืน'); } continue; } q.y = Math.max(0, q.y - dt * 24); const s0 = q.s; q.s += q.v * dt; if (q.s > q.rail.len) hop(q); if (q.t > 6 || q.rail === me.rail && q.s < me.s - 12) { balls.splice(i, 1); continue; }
    for (const r of racers) { if (r.rail !== q.rail || r.wreck > 0 || r.cut || (q.hit ||= new Set()).has(r)) continue; const d = q.s - r.s; if (d > 2.4 || d < -r.v * dt - 2) continue; const dx = Math.abs(r.x - q.x), human = mine(r);
      if (q.k === 'oni') { if (human && dx < 3.1 && r.h < 5) { q.back = { k: 0, p: q.rail.at(q.s, q.x, 1.9, {}).p }; clang(.8); quake(.3); beep(500, 1500, .2, .2, 'triangle'); pop('ส่งคืน!', true); break; } }
      else { q.hit.add(r); const swat = human && (r.trick || r.rush > 0 || r.dash > 0) && q.k === 'hot'; if (q.k === 'wave' ? r.h < 1.5 : dx < 2.7 && r.h < 3.6) { if (swat) { q.k = 'oni'; q.back = { k: 0, p: q.rail.at(q.s, q.x, 1.9, {}).p }; combo('ตบกลับ', 2); clang(1); break; } if (human || Math.random() < .5) strike(r, 24, null, 'ข้าวร้อน', { world: true, stun: .7 }) && human && pop(q.k === 'wave' ? 'โดนไอน้ำ!' : 'โดนข้าวร้อน!'); if (q.k === 'hot') { balls.splice(i, 1); break; } } else if (human && (q.k === 'wave' || dx < 5.5)) { gain(10); combo('หลบบอส'); } } }
  }
}
function drawLive(put) {
  const e = LV; if (e?.kind === 'ants' && e.rail === me.rail && e.s - me.s < 260) { const g = antGap(e); for (let i = 0; i < 30; i++) { let x = ((i * .78 + e.t * 2.2) % 23.4) - 11.7; if (e.side < 0) x = -x; if (Math.abs(x - g) < 2.5 || Math.abs(x) > e.rail.wide(e.s) - .4) continue; const sh = e.shy ? Math.max(0, 1 - Math.abs(x - e.sx) / 6) * ease((e.t - e.shy) * 3) : 0, a = e.rail.at(e.s + (i % 2) * 1.1 + sh * (i % 3 - 1) * 6, x, Math.abs(Math.sin(clock * 16 + i)) * .12, ptmp), q = basis(a, Q4); YQ.setFromAxisAngle(YA, e.side > 0 ? Math.PI / 2 : -Math.PI / 2); q.multiply(YQ); put('lv_ant', a.p, q, 1.25); if (i % 9 === 4) put('lv_cube', a.p, q, 1); } }
  for (const b of balls) { if (b.t < 0) continue; if (b.back) { if (!BOSS) continue; const p = b.back.p.clone().lerp(BOSS.g.position, b.back.k); p.addScaledVector(me.u, Math.sin(b.back.k * Math.PI) * 6 + 2); put('lv_oni', p, Q4.setFromAxisAngle(XA, clock * 16), 1.1); continue; } if (b.rail !== me.rail && b.rail.stage !== me.rail.stage + 1) continue; const a = b.rail.at(b.s, b.x, b.h + b.y, ptmp), q = basis(a, Q4); if (b.k === 'hot') q.multiply(YQ.setFromAxisAngle(XA, -clock * 7)); else if (b.k === 'oni') q.multiply(YQ.setFromAxisAngle(YA, Math.sin(clock * 3) * .4)); put('lv_' + b.k, a.p, q, b.k === 'oni' ? 1.15 : 1); if (b.k === 'oni') put('h_ring', b.rail.at(b.s, b.x, 0, ptmp).p, basis(ptmp, Q4), 1.3); }
}
function liveDanger(seg) { const e = LV; if (e && e.rail === me.rail && (e.st === 'aim' || e.st === 'fall' || e.st === 'down')) for (let i = 0; i < 2; i++) seg(e.s - 8 + i * 6, 6, e.to, 7.4, e.st === 'aim' ? .5 + .4 * Math.sin(clock * 30) : 1.1, i); for (const b of balls) if (b.k !== 'oni' && b.t > 0 && b.rail === me.rail && b.s > me.s) { if (b.k === 'wave') for (const x of [-4.6, 0, 4.6]) seg(b.s - 10, 10, x, 4.5, .7, 0); else for (let i = 0; i < 3; i++) seg(b.s - 9 - i * 9, 9, b.x, 4, 1 - i * .3, i); } }
