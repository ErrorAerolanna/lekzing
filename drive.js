// Driving freely across the road: steering, being warned, and seeing what is behind.
let lookB = false, sv = 0; const held2 = { left: 0, right: 0 }, DANGER = 0xff2a9c;
// The finger moves the car, not the wheel: it goes as far as the finger went and runs straight on when the finger stops.
const dragBy = px => { if (state !== 'race' || me.done || me.ult || me.wreck > 0) return; const m = edgeOf(me); me.tx = clamp(me.tx + px * (lookB ? -1 : 1) * 13 / (.34 * Math.min(innerWidth, 520)) * [.72, 1, 1.4][sens], -m, m); if (Math.abs(px) > .5) me.dir = Math.sign(px); me.steered = clock; };
function steer(raw) {
  const k = clamp(held2.right - held2.left + (held2.stick || 0), -1, 1) * (lookB ? -1 : 1); me.held = k !== 0 || pads > 0; if (auto) return; if (me.dodge > 0 || me.done) { me.sv = 0; return; }
  me.sv = lerp(me.sv || 0, k * 23 * (ctlMode() === 'keys' ? 1 : [.78, 1, 1.25][sens]), 1 - Math.exp(-raw * (k ? 11 : 26))); if (Math.abs(me.sv) < .05) { me.sv = 0; return; } const m = edgeOf(me); me.tx = clamp(clamp(me.tx, me.x - 4, me.x + 4) + me.sv * raw, -m, m); if (k) me.dir = Math.sign(k);
}
let pads = 0;

// A rival lines up behind you and the road shows where the shot will go; then the line stops following, and that is the moment to move.
function stepAims(dt) {
  for (const r of racers) { const a = r.aim; if (!a) continue; const g = gapTo(me, r); if (r.stun > 0 || r.frozen > 0 || r.wreck > 0 || r.done || me.done || !a.go && r.items[0] !== 'F' || a.go && !(r.robotT > 0) || g < 3 || !sameWay(me, r)) { r.aim = null; continue; } a.t -= dt; if (a.t > .34) { if (DIFF > 1) a.x += clamp(me.x - a.x, -20 * dt, 20 * dt); } else if (!a.set) { a.set = true; if (g < 80) { beep(1500, 1500, .07, .2, 'square'); } } const m = r.rail.edge(r.s); r.tx = clamp(a.x, -m, m); if (a.t <= 0) { r.aim = null; letHit(r, 2.4); a.go ? a.go() : useItem(r, 0); } }
}
// everything that is about to land on the player: where across the road, how wide, how soon
const threats = []; function findThreats() {
  threats.length = 0; const r = me; if (state !== 'race' || r.done) return;
  for (const b of shells) { if (b.from === r || b.spare || b.v <= r.v) continue; const d = b.rail === r.rail ? r.s - b.s : b.rail.stage + 1 === r.rail.stage ? r.s + b.rail.len - b.s : -1; if (d < 0 || d > 120) continue; threats.push({ x: b.x, w: b.wide ? 7 : 2.4, wide: !!b.wide, t: d / (b.v - r.v), from: b.from, s0: r.s - Math.min(d, 14) }); }
  for (const o of racers) { if (o === r || o.rail !== r.rail || o.s > r.s) continue; if (o.aim) threats.push({ x: o.aim.wide ? 0 : o.aim.x, w: o.aim.wide ? 7 : 2.4, wide: o.aim.wide, t: Math.max(0, o.aim.t) + .45, aim: !o.aim.set, from: o, s0: Math.max(o.s + 3, r.s - 14) }); else if (o.id === 'asani' && o.fire > 0 && o.lic > me.t && r.s - o.s < 88) threats.push({ x: o.x, w: 2.4, t: o.fire, from: o, s0: r.s - 14 }); }
}
// the strip on the road where it will pass
function dangerThing() { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, .15, .5), m = things.danger = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, blending: THREE.AdditiveBlending, uniforms: { time: TIME, color: U(HDR(DANGER, 1.5)) }, vertexShader: 'attribute vec2 kind; varying vec2 u, k; void main(){ u = uv; k = kind; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float time; uniform vec3 color; varying vec2 u, k; void main(){ float q = abs(u.x - .5) * 2., e = smoothstep(.86, .93, q), run = smoothstep(.5, .56, fract(k.y - u.y * 1. + q * .5 + time * 5.)); gl_FragColor = vec4(color * (e * 1.3 + .22 + run * .5 * (1. - q * .4)) * k.x, 1.); }' }), 60); g.setAttribute('kind', new THREE.InstancedBufferAttribute(new Float32Array(120), 2)); m.frustumCulled = false; m.renderOrder = 3; m.count = 0; scene.add(m); }
function drawDanger() {
  const m = things.danger; if (!m) return; const seg = (s, len, x, w, al, ph) => { const i = m.count; if (i >= 60 || s < 0 || s + len > me.rail.len) return; const a = me.rail.at(s, x, 0, ptmp); m.setMatrixAt(m.count++, M4.compose(a.p, basis(a, Q4), S4.set(w, 1, len * 1.02))); m.geometry.attributes.kind.setXY(i, al, ph); };
  for (const t of threats) { const al = t.aim ? .35 + .15 * Math.sin(clock * 30) : clamp(1.6 - t.t * .7, .45, 1.1), x = t.x; for (let s = t.s0, i = 0; s < me.s + 40; s += 9, i++) { if (t.wide) for (const q of [-4.6, 0, 4.6]) seg(s, 9, q, 4.5, al * .7, i); else seg(s, 9, x, 4.6, al * clamp((me.s + 40 - s) / 16, 0, 1), i); } }
  for (const z of zones) if (z.rail === me.rail && z.from !== me && z.s > me.s && z.s < me.s + 110 && !z.dead) for (const x of z.xs) seg(z.s - 9, 9, x, 4.6, .8, 0); liveDanger(seg); m.geometry.attributes.kind.needsUpdate = true;
}
function warnHud() {
  const r = me, w = $('warn'); let b = null; for (const t of threats) { if (t.t > 1.5) continue; if (!t.wide && Math.abs(t.x - r.x) > t.w + .6) continue; if (!b || t.t < b.t) b = t; }
  if (!b || b.aim) { if (!w.hidden) w.hidden = true; } else { const m = r.rail.edge(r.s), left = r.x - m > -4 ? false : r.x + 4 > m ? true : b.x >= r.x, how = b.wide ? 'jump' : left ? 'left' : 'right'; if (w.hidden) { beep(1400, 1400, .08, .22, 'square'); beep(1400, 1400, .08, .22, 'square', .14); buzz(30); w.dataset.how = how; set('warnT', how === 'jump' ? 'กระโดด!' : left ? 'หลบซ้าย' : 'หลบขวา'); } w.hidden = false; }
  // which side it comes from
  const c = threats.reduce((q, t) => !q || t.t < q.t ? t : q, null), sd = !c || c.wide ? '' : c.x < r.x - 1.6 ? 'l' : c.x > r.x + 1.6 ? 'r' : ''; const D = $('side'); if (D.dataset.on !== sd) D.dataset.on = sd;
}

// ---- the mirror ---------------------------------------------------------------------------------------------------------
// It folds down by itself when somebody is close behind or taking aim. A small second picture without plants, drawn every other frame.
const MIR = { on: 0, hold: 0, mode: store.get('mirror', 1), rect: null, n: 0, rt: null, cam: new THREE.PerspectiveCamera(27, 3.1, .5, 2600), who: null };
const mirFilm = pass(`uniform sampler2D t; uniform float exposure, sat; ${film.fragmentShader.slice(film.fragmentShader.indexOf('vec3 agx'), film.fragmentShader.indexOf('vec2 wave'))} void main(){ vec2 q = abs(v - .5) * 2.; vec3 c = min(texture2D(t, vec2(1. - v.x, v.y)).rgb, vec3(14.)) * exposure; c *= 1. - .35 * smoothstep(.6, 1.1, length(q * vec2(.8, .7))); gl_FragColor = vec4(agx(c), 1.); }`, { t: U(null), exposure: U(1.6), sat: film.uniforms.sat });
function mirrorStep(dt) {
  const r = me; let who = null, bd = 1e9; if (state === 'race' && !r.done && !BOSS) for (const o of racers) { if (o === r || o.wreck > 0) continue; const g = gapTo(r, o); if (g > 2 && g < (o.aim ? 90 : 34) && sameWay(r, o) && g - (o.aim ? 60 : 0) < bd) { bd = g - (o.aim ? 60 : 0); who = o; } } if (threats.some(t => t.t < 1.6) && !who) who = threats[0].from;
  if (who) { MIR.hold = 1.1; MIR.who = who; } else MIR.hold -= dt; const show = MIR.mode && state === 'race' && !r.done && !lookB && !r.ult && $('fork').hidden && !lesson && (MIR.mode === 2 || MIR.hold > 0), e = $('mirror');
  if (show !== MIR.on) { MIR.on = show; e.hidden = !show; document.body.classList.toggle('mir', show); if (show) { const b = e.getBoundingClientRect(); MIR.rect = [b.left + 3, b.top + 3, b.width - 6, b.height - 6]; MIR.n = 0; } } if (!show) return;
  const w = MIR.who && MIR.hold > 0 ? MIR.who : null, key = w ? w.id + (w.aim ? '!' : '') : ''; if (e.dataset.k !== key) { e.dataset.k = key; $('mirN').textContent = w ? w.aim ? `${w.spec.name} เล็งอยู่!` : w.spec.name : ''; e.classList.toggle('hot', !!w?.aim); }
}
function drawMirror(force) {
  if (!force && (!MIR.on || cine)) return; const [x, y, w, h] = MIR.rect || [0, 0, 160, 52], every = easeAt >= 3 ? 3 : 2, C = MIR.cam; if (!MIR.rt || Math.abs(MIR.rt.width - Math.round(w * Math.min(dpr, 1.3))) > 2) { MIR.rt?.dispose(); MIR.rt = new THREE.WebGLRenderTarget(Math.max(8, Math.round(w * Math.min(dpr, 1.3))), Math.max(8, Math.round(h * Math.min(dpr, 1.3))), { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 0 }); MIR.n = 0; }
  if (MIR.n++ % every === 0 || force) {
    const a = roadAt(me, me.s + 1, me.x * .92, 3.5 + me.h), b = roadAt(me, me.s - 26, me.x * .7, 1 + me.h * .5); C.position.copy(a.p); C.up.copy(a.u); C.lookAt(b.p); C.aspect = w / h; C.updateProjectionMatrix(); C.updateMatrixWorld();
    const off = []; const hide = o => { if (o && o.visible) { o.visible = false; off.push(o); } }; for (const c of crowds) hide(c.m); for (const n in things) hide(things[n]); hide(me.root); hide(me.halo); for (const t of me.trail) hide(t.m); const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(MIR.rt); renderer.clear(); renderer.render(scene, C); renderer.shadowMap.autoUpdate = auto; for (const o of off) o.visible = true;
  }
  mirFilm.uniforms.t.value = MIR.rt.texture; mirFilm.uniforms.exposure.value = film.uniforms.exposure.value; const ac = renderer.autoClear; renderer.autoClear = false; renderer.setViewport(x, view[1] - y - h, Math.max(1, w), Math.max(1, h)); blit(mirFilm, null); renderer.setViewport(0, 0, view[0], view[1]); renderer.autoClear = ac;
}
const lookBack = on => { if (on && (state !== 'race' || me.done)) return; if (lookB === !!on) return; lookB = !!on; camSnap = true; $('bL').classList.toggle('on', lookB); };
