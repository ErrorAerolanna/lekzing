// The sworn rival: whoever hit you most in the last race comes back marked, stays close, and pays well when taken apart.
const FOE_PAY = [40, 80, 140], foePay = () => FOE_PAY[clamp((profile.foeN || 1) - 1, 0, 2)], foeCar = () => profile.foe && CARS.find(c => c.id === profile.foe), isFoe = r => !!r && r !== me && r.id === profile.foe;
let foeMark = null, foeSeen = -1;
function foeSign() {
  const q = document.createElement('canvas'); q.width = q.height = 128; const x = q.getContext('2d'); x.lineJoin = 'round'; x.fillStyle = '#ff2436'; x.strokeStyle = '#fff'; x.lineWidth = 6;
  x.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? 46 : 59; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#fff'; x.font = 'italic 700 40px "Chakra Petch", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('แค้น', 62, 70);
  const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; foeMark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide })); foeMark.frustumCulled = false; scene.add(foeMark);
}
function foeStep() {
  if (!foeMark) foeSign(); const r = state === 'race' && !me.done && racers.find(isFoe); foeMark.visible = false; if (!r || r.wreck > 0 || r.cloak > 0) return; const p = pos(r, (r.robotT > 0 ? 7.4 : 4.6) + Math.sin(clock * 5) * .25), d = p.distanceTo(camera.position); if (d < 9 || d > 330) return;
  foeMark.visible = true; foeMark.position.copy(p); foeMark.quaternion.copy(camera.quaternion); foeMark.scale.setScalar(clamp(d * .052, 1.7, 7));
  const g = gapTo(r, me); if (me.t > 6 && foeSeen !== me.lap && g > 8 && g < 60 && sameWay(r, me) && !me.ult) { foeSeen = me.lap; pop('คู่แค้นอยู่ข้างหน้า เอาคืนเลย!'); }
}
const foeStart = () => { foeSeen = -1; me.paid = me.newFoe = 0; me.foeWas = profile.foe; const r = racers.find(isFoe); if (r) later(1.6, () => pop(`คู่แค้นลงแข่งด้วย: ${r.spec.name}`, true)); };
function foePaid(t) { const n = foePay(); profile.foe = null; profile.foeN = 0; me.paid = n; me.total += n; count2('foe'); slow(.2, .7); flash(.5, 0xff2436); ringOn(me, 7, HDR(0xffc917, 1.8)); prize(pos(t, 1), 6); later(.25, () => pop(`ล้างแค้นสำเร็จ! +${n}`, true)); }
// after a race: a rival left unpaid grows bolder, and without one the car that hit you most takes the place
function foeAfter() {
  const r = racers.find(isFoe); if (r) { if ((r.done || 1e9) < me.done) profile.foeN = Math.min(3, (profile.foeN || 1) + 1); return; }
  const f = Object.entries(me.foe || {}).filter(e => e[0] !== me.foeWas).sort((a, b) => b[1] - a[1])[0]; if (f && !profile.foe) { profile.foe = f[0]; profile.foeN = 1; me.newFoe = f[1]; }
}
const foeLine = () => { const f = foeCar(); return (me.paid ? `ล้างแค้นสำเร็จ รับ ${me.paid} น็อต` : '') + (me.paid && f ? ' · ' : '') + (f ? me.newFoe ? `คู่แค้นใหม่: ${f.name} ชนคุณ ${me.newFoe} ครั้ง ค่าหัว ${foePay()} น็อต` : `คู่แค้น: ${f.name} ค่าหัว ${foePay()} น็อต` : ''); };

// The finish again, slowly, from beside the line. Bodies are put back where they were; nothing is raced twice.
const REP = { buf: [], on: false, t: 0, now: 0, cross: 0 }, repReady = () => !calm && !warming && REP.buf.length > 20 && REP.cross > 0;
function repKeep(dt) {
  if (REP.on || calm || warming || state !== 'race' || !(LAPS * COURSE.total - me.prog < 260 || me.done)) return; REP.now += dt; if (me.done && !REP.cross) REP.cross = REP.now; if (REP.cross && REP.now > REP.cross + .5) return;
  REP.buf.push({ t: REP.now, L: racers.map(r => [r.root.position.clone(), r.root.quaternion.clone(), r.root.visible]) }); while (REP.buf.length > 20 && REP.buf[1].t < REP.now - 1.6) REP.buf.shift();
}
const repClear = () => { REP.on = false; REP.buf.length = 0; REP.now = REP.cross = 0; $('rep').hidden = true; document.body.classList.remove('rep'); };
function repStart() { REP.on = true; REP.t = Math.max(REP.buf[0].t, REP.cross - .8); REP.hit = false; REP.last = Math.min(REP.cross + .36, REP.buf[REP.buf.length - 1].t); REP.sd = Math.sign(me.x) || 1; $('big').className = ''; $('pop').className = ''; $('rep').hidden = false; document.body.classList.add('rep'); hiss(420, 1.4, .3, 0, 1); }
function repEnd() { if (!REP.on) return; repClear(); camSnap = true; results(); }
function repStep(raw) {
  const k = Math.abs(REP.t - REP.cross) < .26 ? .2 : .8, dt = raw * k; REP.t += dt; if (REP.t >= REP.last) { repEnd(); return; } const B = REP.buf; let i = 0; while (i < B.length - 2 && B[i + 1].t < REP.t) i++; const a = B[i], b = B[i + 1], u = clamp((REP.t - a.t) / Math.max(1e-4, b.t - a.t), 0, 1);
  racers.forEach((r, n) => { const A = a.L[n], C = b.L[n]; if (!A || !C) return; r.root.position.lerpVectors(A[0], C[0], u); r.root.quaternion.slerpQuaternions(A[1], C[1], u); r.root.visible = A[2]; r.root.updateMatrixWorld(true); r.trail.forEach(t => { t.m.visible = false; }); });
  const R = COURSE.all[0], g = COURSE.GATE, m = me.root.position, e = R.at(g + 33, REP.sd * 6.9, 1.9, {}), c = R.at(g, 0, 1.4, {}); if (!REP.hit && REP.t >= REP.cross) { REP.hit = true; flash(.3); boom(.5); for (let j = 0; j < 5; j++) burst(R.at(g + 3, (j - 2) * 4, 8, {}).p, 30, HDR([0xff7a14, 0xffc917, 0x18b5c9, 0xff6fae][j % 4], 2.2), 15, { g: 16, life: 1.2, s: .16 }); }
  const w = clamp((REP.t - REP.cross + .5) / .5, 0, 1); camera.position.copy(e.p); camera.up.copy(e.u); camera.lookAt(c.p.lerp(m, .35 + w * .55)); camera.fov = lerp(view[1] > view[0] ? 66 : 50, view[1] > view[0] ? 50 : 34, w); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  stepFX(dt); stepWorld(dt, m, R, g); flashV *= Math.exp(-raw * 7); const f = film.uniforms; f.flash.value = flashV * .8; f.speed.value = 0; f.hurt.value = 0;
}
addEventListener('pointerdown', e => { if (REP.on && !e.target.closest?.('#pause')) { e.preventDefault(); e.stopPropagation(); repEnd(); } }, true);
addEventListener('keydown', e => { if (REP.on && /Space|Enter/.test(e.code)) { e.preventDefault(); e.stopPropagation(); repEnd(); } }, true);
