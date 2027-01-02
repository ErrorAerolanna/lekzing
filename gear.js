// Spare parts. Each one hangs on the road in the plastic frame of a model kit; drive through it and it snaps onto the car at once.
// Three different parts make the full-power form. A hit knocks one loose, and it is anybody's.
const GEAR = {
  eng: { n: 'เครื่องซิ่ง', w: 'วิ่งเร็วขึ้น', i: 'M8 18h6l4-6h12l4 6h6v8h4v10h-4v4H14l-6-6zM17 4h14v5H17z' },
  wng: { n: 'ปีกลอยลม', w: 'ลอยนาน พุ่งหลบได้ถี่ขึ้น', i: 'M3 11h42v9H3zM12 20h6l-3 18H9zM30 20h6l3 18h-6zM3 7h5v18H3zM40 7h5v18h-5z' },
  bld: { n: 'ใบมีดหน้า', w: 'ชนของสีแดงพังได้เลย', i: 'M24 5 45 40 24 31 3 40zM24 15l9 15-9-4-9 4z' },
  arm: { n: 'เกราะข้าง', w: 'รับแรงชนแทนหนึ่งครั้ง', i: 'M24 3 42 10v14c0 10-7 17-18 21C13 41 6 34 6 24V10zM22 11v25h4V11z' }
}, KINDS = Object.keys(GEAR), MINT = 0x3dffb0, loose = [], has = (r, k) => r.gear?.includes(k);
// where a part sits: on the car, and on the robot (which bone, place, turn, size)
const SEATS = { eng: [[0, 1.12, -1.05], 'torso', [0, .55, -.95], [-.5, 0, 0], .95], wng: [[0, 1.0, -2.25], 'torso', [0, 1.25, -1.05], [-.35, 0, 0], 1.05], bld: [[0, .55, 2.75], 'forearm_L', [.3, -.55, .2], [1.4, .3, 0], .62], arm: [[0, .78, 0], 'torso', [0, .7, .15], [0, 0, 0], .9] };
function gearKit() {
  if (KIT.p_eng) return; const box = (x, y, z) => new THREE.BoxGeometry(x, y, z), rod = (r, l, n = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, l, n), poly = (p, d) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: d, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 1 }).translate(0, 0, -d / 2);
  const STEEL = [0xb9c4d2, .25, .9, 0], DARK = [0x1b2230, .45, .3, 0], GUN = [0x4b5668, .32, .8, 0], HOTC = [0xff7a1e, .4, 0, 1], WHITE = [0xf3f6fb, .3, 0, 0], GREEN = [MINT, .4, 0, .75], TEAL = [0x12a594, .28, .1, 0], PURPLE = [0x7c4dff, .28, .1, 0];
  const two = f => [...f(1), ...f(-1)], both = (g, m, p, a = [0, 0, 0]) => two(s => [[g.clone(), m, [p[0] * s, p[1], p[2]], [a[0], a[1] * s, a[2] * s]]]);
  const PART = {
    eng: () => [[box(1.05, .5, 1.25), DARK, [0, .1, 0]], ...two(s => [[box(.42, .42, 1.3), GUN, [s * .42, .42, 0], [0, 0, -s * .6]], [box(.3, .1, 1.2), HOTC, [s * .56, .62, 0], [0, 0, -s * .6]], ...[-.42, 0, .42].flatMap(z => [[rod(.1, .62, 12, .13), STEEL, [s * .92, .42, z - .1], [-.5, 0, -s * 1.0]], [rod(.095, .03, 12), HOTC, [s * 1.17, .57, z - .24], [-.5, 0, -s * 1.0]]])]), [box(.62, .46, .8), STEEL, [0, .86, 0]], [box(.5, .3, .1), DARK, [0, .9, .4]], ...[-.12, .02, .16].map(y => [box(.5, .05, .06), HOTC, [0, .87 + y, .45]]), [rod(.2, .16, 18), GUN, [0, .12, .7], [Math.PI / 2, 0, 0]]],
    wng: () => [...both(poly([[-.28, 0], [.22, 0], [.04, 1.05], [-.3, 1.05]], .08), GUN, [.62, 0, 0], [0, -Math.PI / 2, 0]).map(q => q), [box(3.5, .1, .82), PURPLE, [0, 1.12, -.1], [.16, 0, 0]], [box(3.5, .09, .3), WHITE, [0, 1.3, -.55], [.5, 0, 0]], [box(3.3, .04, .07), GREEN, [0, 1.2, .32], [.16, 0, 0]], ...both(poly([[-.7, -.22], [.5, -.12], [.42, .34], [-.8, .5]], .07), PURPLE, [1.78, 1.12, -.1], [0, -Math.PI / 2, 0])],
    bld: () => [...two(s => [[poly([[0, -.36], [1.75, -.24], [1.95, .3], [0, .5]].map(([x, y]) => [x * s, y]), .1), STEEL, [0, 0, .42], [-.18, s * .62, 0]], [poly([[0, -.46], [1.82, -.34], [1.78, -.22], [0, -.32]].map(([x, y]) => [x * s, y]), .16), HOTC, [0, 0, .45], [-.18, s * .62, 0]], [box(.12, .12, .8), GUN, [s * .5, 0, -.15]]]), [new THREE.ConeGeometry(.16, .8, 4), STEEL, [0, .05, .85], [Math.PI / 2, .785, 0]]],
    arm: () => [...two(s => [[poly([[-1.15, -.3], [1.0, -.3], [1.3, .05], [.85, .42], [-.9, .42], [-1.35, .1]], .14), TEAL, [s * 1.42, 0, 0], [0, -Math.PI / 2, 0]], [box(.06, .1, 1.5), GREEN, [s * 1.54, .05, 0]], ...[-.75, .75].map(z => [rod(.09, .08, 6), STEEL, [s * 1.54, .24, z], [0, 0, Math.PI / 2]]), [box(.4, .1, .16), GUN, [s * 1.2, -.12, .5]], [box(.4, .1, .16), GUN, [s * 1.2, -.12, -.5]]])]
  };
  // the kit frame it hangs in: rods, corner pegs and the thin gates that hold the part
  const frame = () => [...[.35, 3.5].map(y => [rod(.09, 3.7, 8), GREEN, [0, y, 0], [0, 0, Math.PI / 2]]), ...[-1.85, 1.85].map(x => [rod(.09, 3.2, 8), GREEN, [x, 1.92, 0]]), ...[-1.85, 1.85].flatMap(x => [.35, 3.5].map(y => [new THREE.IcosahedronGeometry(.17, 0), WHITE, [x, y, 0]])), ...[[-1.35, 1.92, 0, 1], [1.35, 1.92, 0, 1], [0, .75, 1, .8], [0, 3.1, 1, .8]].map(([x, y, up, l]) => [rod(.05, l, 6), GREEN, [x, y, 0], [0, 0, up ? 0 : Math.PI / 2]]), [box(.7, .26, .08), WHITE, [1.25, 3.5, 0]]];
  const mid = { eng: [0, -.4, 0], wng: [0, -.75, 0], bld: [0, 0, -.4], arm: [0, 0, 0] }, fit = { eng: 1.05, wng: .78, bld: .78, arm: .8 }, tilt = { eng: [.35, .5], wng: [.3, .35], bld: [.5, 0], arm: [.3, .55] };
  for (const k of KINDS) { const p = KIT['p_' + k] = mergeOf(PART[k]()); const shown = p.clone().applyMatrix4(new THREE.Matrix4().compose(V3(0, 1.95, 0), qx(...tilt[k]), V3(fit[k], fit[k], fit[k])).multiply(new THREE.Matrix4().makeTranslation(...mid[k]))), f = mergeOf(frame()), g = KIT['g_' + k] = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'aMat']) { const A = shown.attributes[n], B = f.attributes[n], c = new Float32Array(A.array.length + B.array.length); c.set(A.array); c.set(B.array, A.array.length); g.setAttribute(n, new THREE.BufferAttribute(c, A.itemSize)); } }
  KIT.g_stick = mergeOf([[rod(.09, 1.6, 8), GREEN], [new THREE.IcosahedronGeometry(.17, 0), WHITE, [0, .8, 0]]]); KIT.g_ring = mergeOf([[new THREE.TorusGeometry(1.7, .09, 6, 28), GREEN], ...[0, 1, 2].map(i => [new THREE.ConeGeometry(.24, .5, 4), WHITE, [Math.sin(i * 2.094) * 1.7, Math.cos(i * 2.094) * 1.7, 0], [0, 0, -i * 2.094 + Math.PI]])]);
}

// ---- on the car ------------------------------------------------------------------------------------------------------
function fitOn(r, k, quiet) {
  if (r.done || r.wreck > 0) return; const human = mine(r), near = away(r, me) < 90; if (human) { learn(k); me.fits++; count2('coin'); }
  if (near) { ringOn(r, 5, HDR(MINT, 1.8), .35); sparkle(pos(r, 1.5), 12, r, HDR(MINT, 2.4), 10); }
  if (r.full > 0) { r.full = Math.min(9, r.full + 1.4); if (human) { gain(6); fitSound(3); combo('เติมเต็มสูบ'); } return; }
  if (has(r, k)) { if (human) { gain(16); fitSound(0); combo('อะไหล่ซ้ำ ได้พลัง'); } else r.energy = Math.min(FULL, r.energy + 12); return; }
  r.gear.push(k); r.gearAt[k] = clock; if (human) { fitSound(r.gear.length); buzz(20); gain(5); combo(GEAR[k].n); if (!quiet && r.gear.length < 3) pop(profile.seen['g' + k] ? `ติด${GEAR[k].n}` : `${GEAR[k].n}: ${GEAR[k].w}`); if (!profile.seen['g' + k]) { profile.seen['g' + k] = 1; save(); } }
  if (r.gear.length === 3) fullOn(r);
}
const fitSound = n => { clang(.25); const f = [520, 587, 784, 1175][n]; beep(f, f, .07, .13, 'square', .03); beep(f * 1.5, f * 1.5, .14, .11, 'square', .09); };
function fullOn(r) {
  r.full = mine(r) ? 8 : 5.5; r.hp = 100; r.safe = Math.max(r.safe, .4); boost(r, .9, 20); if (away(r, me) > 110) return;
  ringOn(r, 11, HDR(MINT, 2)); sparkle(pos(r, 1.5), 40, r, HDR(MINT, 3), 20); light(pos(r, 2), MINT, 260, 10); voice(r, () => { shiftSound(); boom(.5); });
  if (mine(r)) { pop('ร่างเต็มสูบ!', true); flash(.5, MINT); slow(.35, .35); kick = 1; quake(.5); buzz([40, 40, 90]); combo('เต็มสูบ', 2); me.fulls++; } else if (away(r, me) < 60 && !profile.seen.foeFull) { profile.seen.foeFull = 1; pop(`${r.spec.name} เต็มสูบแล้ว หลบก่อน!`); }
}
// used up: the parts fall apart into nuts
function fullOff(r) { const p = pos(r, 1.4), near = away(r, me) < 110; if (near) for (const k of r.gear) scrap(r, k); r.gear.length = 0; r.full = 0; if (near) puff(p, 6, new THREE.Color(.7, .7, .75), 6, 1.2, .6, .5); if (mine(r)) { prize(p, 6); pop('อะไหล่หมดแรง เก็บใหม่ได้เลย'); } }
function scrap(r, k) { const m = new THREE.Mesh(KIT['p_' + k], toyMat), v = velo(r, .7).addScaledVector(r.u, 13 + rnd(4)).add(V3(rnd(11), 0, rnd(11))), p = pos(r, 1.6), w = V3(rnd(8), rnd(8), rnd(8)); m.userData.keep = true; m.castShadow = true; show(m, 1, (q, dt) => { v.addScaledVector(r.u, -36 * dt); p.addScaledVector(v, dt); m.position.copy(p); m.rotateX(w.x * dt); m.rotateY(w.y * dt); m.rotateZ(w.z * dt); m.scale.setScalar(1 - q * .8); }); }
// knocked off: it flies ahead and lies on the road for whoever gets there first
function shed(r, k = r.gear[Math.random() * r.gear.length | 0], to = null) {
  const i = r.gear.indexOf(k); if (i < 0) return null; r.gear.splice(i, 1); const o = walk(r, 24 + r.v * .7 + Math.random() * 14), m = Math.min(6.5, o.rail.edge(o.s)), x = to ?? clamp(r.x + (Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 2.5), -m, m);
  if (loose.length > 9) loose.shift(); loose.push({ k, rail: o.rail, s: Math.min(o.s, o.rail.len - 2), x: clamp(x, -m, m), p: pos(r, 1.8), t: 0, from: r }); return k;
}
function shedAll(r) { const L = [...r.gear]; r.full = 0; L.forEach((k, i) => shed(r, k, (i - 1) * 4.5)); }
function knocked(r) { if (r.full > 0 || !r.gear.length) return; const k = shed(r); if (mine(r)) pop(`${GEAR[k].n}หลุด! รีบเก็บคืน`, true); }
const snapFrame = (e, r) => { const a = r.rail.at(e.s, e.x, (e.h || 0) + 1.9, {}); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(KIT.g_stick, toyMat), v = velo(r, .95).add(V3(rnd(14), 6 + rnd(8), rnd(14))), p = a.p.clone().add(V3(rnd(1.6), rnd(1.4), 0)), w = rnd(14); m.userData.keep = true; m.rotation.set(rnd(3), rnd(3), rnd(3)); show(m, .6, (k, dt) => { v.addScaledVector(r.u, -34 * dt); p.addScaledVector(v, dt); m.position.copy(p); m.rotateX(w * dt); m.rotateZ(w * .7 * dt); m.scale.setScalar(1 - k * .7); }); } };
function gearTouch(r, e, side) { const pull = r.mag > 0; if (!(side < (pull ? 13 : 2.6) && (pull || Math.abs((e.h || 0) - r.h) < 3.2))) return; if (mine(r)) { if (e.got === r.lap) return; e.got = r.lap; snapFrame(e, r); fitOn(r, e.k2); } else if (r.gearCd <= clock) { r.gearCd = clock + 2.2; fitOn(r, e.k2); } }
function gearStep(dt) {
  for (let i = loose.length - 1; i >= 0; i--) { const q = loose[i]; q.t += dt; if (q.t > 6.5) { loose.splice(i, 1); continue; } if (q.t < .5) continue; const r = racers.find(r => !r.wreck && !r.done && r.rail === q.rail && Math.abs(q.s - r.s) < 3.4 && (Math.abs(q.x - r.x) < 2.8 && r.h < 5 || r.mag > 0 && Math.abs(q.x - r.x) < 13)); if (!r) continue; loose.splice(i, 1); if (mine(r)) { fitOn(r, q.k, true); if (q.from !== r) { pop(`แย่ง${GEAR[q.k].n}มาได้!`, true); combo('แย่งอะไหล่'); } else pop('เก็บคืนได้!'); } else { fitOn(r, q.k); if (q.from === me && away(r, me) < 120) pop(`${r.spec.name} แย่ง${GEAR[q.k].n}ไป!`); } }
  for (const r of racers) { if (!(r.full > 0)) continue; r.full -= dt; if (r.full <= 0) { fullOff(r); continue; } if (r.wreck > 0 || r.done) continue;
    for (const o of others(r)) if (o.rail === r.rail && Math.abs(o.s - r.s) < 5 && Math.abs(o.x - r.x) < 3.6 && Math.abs(o.h - r.h) < 3 && !(o.safe > 0) && !(o.full > 0) && (mine(r) || o !== me || r.t > 8)) { if (o === me && DIFF < 2) { if (o.shoveT > clock) continue; o.shoveT = clock + 1.2; const m = o.rail.edge(o.s); o.tx = clamp(o.tx + (Math.sign(o.x - r.x) || 1) * 3, -m, m); sparkle(pos(o, 1), 10, o); } else if (strike(o, 45, r, 'ชนกระเด็น') && !(o.wreck > 0)) { const m = o.rail.edge(o.s); o.tx = clamp(o.tx + (Math.sign(o.x - r.x) || 1) * 5, -m, m); } }
    if (away(r, me) < 90 && Math.random() < dt * 80) { const s = Math.random() < .5 ? 1 : -1, c = V3(s * 1.1, 1.6, -1.6).applyQuaternion(r.root.quaternion).add(r.root.position), v = velo(r, .5); sparks.add(c.x, c.y, c.z, v.x + rnd(4), v.y + 5 + rnd(4), v.z + rnd(4), .22, .34, Math.random() < .5 ? HDR(MINT, 2.6) : HOT, { drag: 1.5 }); } }
}
function drawLoose(put) { for (const q of loose) { const d = q.rail === me.rail ? q.s - me.s : waysTo(me.rail, me.lap).includes(q.rail) ? me.rail.len - me.s + q.s : 999; if (d > 240 || d < -14) continue; const u = clamp(q.t / .5, 0, 1), a = q.rail.at(q.s, q.x, 1.9 + Math.sin(clock * 5) * .2, ptmp), p = q.p.clone().lerp(a.p, u).addScaledVector(a.u, Math.sin(u * Math.PI) * 5), b = basis(a, Q4), blink = q.t > 5 && Math.sin(clock * 26) < 0; if (blink) continue; YQ.setFromAxisAngle(YA, clock * 3); put('p_' + q.k, p, b.clone().multiply(YQ), 1); if (u >= 1) { YQ.setFromAxisAngle(ZA, clock * 2.4); put('g_ring', p, b.multiply(YQ), 1 + Math.sin(clock * 8) * .06); } } }
// Parts follow the machine from car to robot: each is hung on the bone that carries it.
function gearLook(r) {
  const b = r.body; if (!b.lean) return; r.gearM ||= {}; const robot = b.m > .72, full = r.full > 0;
  for (const k of KINDS) { let m = r.gearM[k]; const on = has(r, k); if (!on) { if (m) m.visible = false; continue; } if (!m) { m = r.gearM[k] = new THREE.Mesh(KIT['p_' + k], toyMat); m.castShadow = true; m.userData.keep = true; }
    const S = SEATS[k], home = robot ? b.robot.by[S[1]] : b.lean; if (m.parent !== home) { home.add(m); if (robot) { m.position.set(...S[2]); m.rotation.set(...S[3]); } else { m.position.set(...S[0]); m.rotation.set(0, 0, 0); } }
    const t = clock - (r.gearAt[k] || 0), u = t < .34 && t >= 0 ? overshoot(t / .34) : 1; m.visible = !(r.cloak > 0) && !(b.m > .1 && b.m < .72); m.scale.setScalar(Math.max(.02, u) * (robot ? S[4] : 1) * (full ? 1.18 + Math.sin(clock * 22) * .04 : 1)); if (!robot) m.position.y = S[0][1] + (1 - Math.min(1, u)) * 2.4 + (full && k === 'eng' ? Math.sin(clock * 60) * .03 : 0); }
}
// ---- on the screen: three sockets that fill, then drain while the form lasts ---------------------------------------------
function gearHud() { const L = me.gear, key = L.join() + (me.full > 0 ? '!' : ''), b = $('gear'); if (b.v !== key) { b.v = key; b.classList.toggle('full', me.full > 0); b.innerHTML = [0, 1, 2].map(i => `<i class="${L[i] ? 'on' : ''}">${L[i] ? svg(GEAR[L[i]].i) : ''}</i>`).join('') + '<u></u>'; } if (me.full > 0) b.lastChild.style.width = clamp(me.full / 8, 0, 1) * 100 + '%'; }
