// The move every car does whenever it likes: tap, tap, tap. No gauge and no waiting; doing it at nothing only makes it pay less.
const TRICKS = {
  vayu: { k: 'drill', n: 'ควงสว่านลม', d: 'ปัดรถข้างๆ กระเด็นออก', i: 'M4 24 14 10h12l18 14-18 14H14zM14 17l4 14h4l-4-14zM23 15l4 18h4l-4-18z' },
  asani: { k: 'top', n: 'ลูกข่างสายฟ้า', d: 'หมุนฟันรอบตัว', i: 'M24 5a19 19 0 1 1-18 13h7a12 12 0 1 0 11-7v7L13 9l11-9zM27 15l-9 11h6l-3 9 10-12h-6z' },
  plerng: { k: 'flip', n: 'ตีลังกาเพลิง', d: 'ลอยข้ามของสีฟ้าได้ ตกแล้วระเบิด', i: 'M8 30a17 17 0 1 1 33 2l6 0-10 12-9-12h6A10 10 0 1 0 15 30zM24 22c4 4 5 6 5 9a5 5 0 0 1-10 0c0-3 3-4 5-9z' },
  sila: { k: 'stomp', n: 'ยกล้อกระทืบ', d: 'แรงกระแทกพุ่งไปข้างหน้า', i: 'M8 28 30 6l10 10-22 22zM4 40h40v4H4zM34 26l8 8-4 3-8-7z' },
  hemant: { k: 'slide', n: 'สไลด์หมุนน้ำแข็ง', d: 'ลอดของสีเหลืองได้ ทิ้งลานลื่น', i: 'M4 34h40v5H4zM10 28c2-9 10-14 20-13l-3-8 15 11-13 9 1-6c-8 0-12 2-13 7zM8 42h32v3H8z' },
  ngao: { k: 'blink', n: 'พริบตาเงา', d: 'กระสุนทะลุผ่าน แล้วโผล่ข้างหน้า', i: 'M4 12h14l-5 24H4zM21 12h9l-5 24h-9zM34 12h12L32 36h-3z' }
};
const TRICKLEN = { drill: .44, top: .5, flip: .56, stomp: .46, slide: .52, blink: .4 }, REACH = { drill: [5.2, 7.2], top: [6.4, 8.4], flip: [4, 3], stomp: [4, 3], slide: [6.4, 7.2], blink: [6, 3] };          // along the road, across it
// which moves land with a blow, which leave the ground, how the light sits, and how the newer ones move and hit
const LANDS = { flip: 'x' }, LEAPS = { flip: 16.5 }, HALO = { drill: 'screw', blink: 'screw', flip: 'side', stomp: 'floor', top: 'top', slide: 'low' }, MOVES = {}, HITS = {};
const fresh = r => 1 / (1 + Math.max(0, r.same - 1) * .5);

// The light round each car while it does its move: one shape per car, made once.
const DISC = 'void main(){ vec2 q = (u - .5) * 2.; float r = length(q), a = atan(q.y, q.x) / 6.2832, s = fract(a * TURNS - time * 5. - r * .7), n = texture2D(noise, vec2(a * 2., r * .4 - time)).r; float b = smoothstep(.25, 1., s) * smoothstep(1., .9, r) * smoothstep(.32, .6, r), e = smoothstep(.86, .93, r) * smoothstep(1., .95, r) * step(.35, s); gl_FragColor = vec4((color * b * (.45 + n * .8) + vec3(1.) * e * 1.7 + color * e) * fade, 1.); }';
const SCREW = 'void main(){ float s = fract(u.x * 3. + u.y * 1.6 - time * 4.), n = texture2D(noise, vec2(u.x * 2., u.y * .4 + time * 2.)).r, b = smoothstep(.55, .95, s) * smoothstep(1., .96, s), k = smoothstep(0., .18, u.y) * smoothstep(1., .75, u.y); gl_FragColor = vec4((color * (b * 1.5 + n * .22) + vec3(1.) * b * b * .8) * k * fade, 1.); }';
function haloFor(r) {
  const kind = HALO[TRICKS[r.id].k]; let g, frag = DISC.replace('TURNS', kind === 'top' ? '3.' : '2.');
  if (kind === 'screw') { g = new THREE.CylinderGeometry(1.2, 2.7, 7, 24, 8, true).rotateX(Math.PI / 2); frag = SCREW; }
  else if (kind === 'side') g = new THREE.PlaneGeometry(9, 9).rotateY(Math.PI / 2); else if (kind === 'floor') g = new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2); else g = new THREE.PlaneGeometry(kind === 'top' ? 12.4 : 10.5, kind === 'top' ? 12.4 : 10.5).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, energy(frag)); m.material.uniforms.color.value.copy(HDR(r.spec.glow, 1.5)); m.visible = false; m.renderOrder = 6; m.position.y = kind === 'low' ? .5 : kind === 'floor' ? .3 : 1; r.body && scene.add(m); m.frustumCulled = false; return m;
}
function trick(r) {
  if (r.robotT > 0 || r.form !== 'car') return false; const q = r.trick; if (q && q.t < q.len * .82) { r.trickQ = .3; return false; }                   // a tap too early is kept, so quick tapping flows on
  const k = TRICKS[r.id].k, e = thingsOn(r.rail, r.lap).find(e => e.s > r.s && e.s < r.s + 34 && (e.t === 'block' || e.t === 'bug') && !hardE(e) && e.dead < clock && Math.abs(e.x - laneX(r)) < 2.4);
  r.same = clock - r.trickAt < 1.5 ? r.same + 1 : 0; r.trickFresh = r.same === 0; r.trickAt = r.rushAt = clock; r.trickQ = 0; r.trickN++; r.trick = { k, t: 0, len: TRICKLEN[k], sg: r.trickN % 2 ? 1 : -1, hit: new Set(), air: r.air && r.h > 1 }; r.rush = Math.max(TRICKLEN[k], e ? (e.s - r.s) / Math.max(40, r.v) + .1 : 0);
  if (LEAPS[k] && !r.air && !r.grind) { r.vh = LEAPS[k]; r.air = true; } if (k === 'slide' && !r.air) r.slide = Math.max(r.slide, .5);
  if (mine(r)) { kick = Math.max(kick, r.same ? .2 : .42); buzz(10); if (!warming) sing2(k); if (r.trick.air) { gain(5 * fresh(r)); combo('ท่ากลางอากาศ'); } } else if (away(r, me) < 70) heard(r, () => hiss(1500, .16, .22, 0, 2));
  if (k === 'blink' && away(r, me) < 110) puff(pos(r, 1), 4, new THREE.Color(.35, .16, .6), 5, 1.5, .5, .5); return true;
}
const sing2 = k => { if (k === 'drill') { hiss(1500, .34, .42, 0, 2.6); } else if (k === 'top') { cutSound(); beep(420, 1100, .3, .1, 'sawtooth'); } else if (k === 'flip') { hiss(600, .4, .5, 0, 3); beep(130, 320, .2, .22, 'sawtooth'); } else if (k === 'stomp') beep(90, 210, .24, .3, 'sawtooth'); else if (k === 'slide') { hiss(5200, .42, .4, 0, .5); beep(1500, 800, .2, .07, 'triangle'); } else if (k === 'pounce' || k === 'cross') { cutSound(); beep(160, 90, .16, .2, 'sawtooth'); } else if (k === 'toss' || k === 'saw') { clang(.4); beep(140, 260, .2, .2, 'sawtooth'); } else if (k === 'bounce') beep(260, 760, .2, .22, 'sine'); else if (k === 'weave' || k === 'glide') hiss(1100, .4, .42, 0, 1.6); else if (k === 'orbit') beep(600, 1300, .3, .12, 'sine'); else { hiss(900, .25, .35, 0, .4); beep(700, 180, .2, .12, 'sine'); } };
// how the car is turned right now: x over its nose, y round, z over its side
const TP = { x: 0, y: 0, z: 0, up: 0, w: 0, side: 0, sq: 0 }; function trickPose(r) {
  TP.x = TP.y = TP.z = TP.up = TP.w = TP.side = TP.sq = 0; const q = r.trick, h = r.halo; if (!q) { h.visible = false; return TP; } const u = clamp(q.t / q.len, 0, 1), e = ease(u), arc = Math.sin(u * Math.PI); TP.w = Math.min(1, arc * 1.7);
  if (q.k === 'drill') { TP.z = -q.sg * e * 6.283; TP.up = arc * 1.5; } else if (q.k === 'top') { TP.y = q.sg * u * 12.566; TP.z = Math.sin(u * 25) * .07 * arc; TP.up = arc * .5; } else if (q.k === 'flip') { TP.x = -e * 6.283; TP.up = arc * .8; }
  else if (q.k === 'stomp') { const w = u < .55 ? ease(u / .5) : 1 - ease((u - .55) / .16); TP.x = -.85 * w; TP.up = 1.25 * w; } else if (MOVES[q.k]) MOVES[q.k](q, u, e, arc, TP); else if (q.k === 'slide') { TP.y = q.sg * e * 6.283; TP.z = q.sg * .16 * arc; } else { TP.z = q.sg * Math.sin(e * 6.283) * .55; TP.up = arc * .3; }
  const hk = HALO[q.k]; h.visible = true; h.position.copy(r.p).addScaledVector(r.u, (hk === 'low' ? .55 : hk === 'floor' ? .3 : 1.1) + r.h * 0 + TP.up * .6); h.quaternion.copy(r.q); h.material.uniforms.fade.value = hk === 'floor' ? (u > .55 ? 1 - (u - .55) / .45 : 0) : TP.w * (r === me ? 1 : .75); const s = hk === 'floor' ? .4 + 1.1 * ease((u - .5) / .5) : .8 + .2 * TP.w; h.scale.set(hk === 'top' || hk === 'low' ? s * q.sg : s, s, s); return TP;
}
function stepTrick(r, dt) {
  if (r.trickQ > 0) r.trickQ -= dt; const q = r.trick; if (!q) return; if (r.wreck > 0 || r.stun > 0 || r.frozen > 0 || r.robotT > 0 || r.ult || r.done) { r.trick = null; return; }
  const was = q.t / q.len; q.t += dt; const u = q.t / q.len, near = away(r, me) < 90, human = mine(r), T = TRICKS[r.id];
  if (LANDS[q.k] && !r.air && u < .97 && was > .3) { q.t = q.len; fireLanding(r, q); } if (q.k === 'stomp' && was < .66 && u >= .66) stomp(r, q); if (q.k === 'slide' && !r.air) r.slide = Math.max(r.slide, .12); if (q.k === 'blink') r.safe = Math.max(r.safe, r.trickFresh || !human ? .08 : 0);
  if (near && Math.random() < dt * 110) { const hk = HALO[q.k], a = Math.random() * 6.283, w = hk === 'top' || hk === 'low' ? 4.6 : 2.2, p = pos(r, hk === 'low' ? .3 : 1).add(V3(Math.cos(a) * w, hk === 'screw' || hk === 'side' ? Math.sin(a) * w : 0, Math.sin(a) * w)), v = velo(r, .72); sparks.add(p.x, p.y, p.z, v.x - Math.sin(a) * 12, v.y + 2, v.z + Math.cos(a) * 12, .11, .32, q.k === 'flip' ? HOT : HDR(r.spec.glow, 2.6), { drag: 1 }); }
  if (q.k !== 'stomp' && (human || Math.random() < dt * 20)) { const [L, W] = REACH[q.k]; for (const o of others(r)) if (!q.hit.has(o) && o.rail === r.rail && Math.abs(o.s - r.s) < L && Math.abs(o.x - r.x) < W && Math.abs(o.h - r.h) < 3.4) bite(r, o, q, T); }
  if (q.t >= q.len) { r.trick = null; if (r.trickQ > 0 && r.air === false || r.trickQ > 0 && !LEAPS[q.k]) trick(r); }
}
// The others may bump each other with it, but only the player's own move does real harm: theirs is there to be seen.
function bite(r, o, q, T) {
  q.hit.add(o); if (o === me || o.safe > 0 || o.cloak > 0) return; if (!mine(r)) { if (Math.random() < .3) strike(o, 8, r, T.n); return; } const d = Math.sign(o.x - r.x) || q.sg, k = fresh(r); r.same = 0; count2('trick'); prize(pos(o, 1), 2);
  if (q.k === 'drill') { const m = o.rail.edge(o.s); sparkle(pos(o, 1), 18, o, HDR(r.spec.glow, 2.6)); o.tx = clamp(o.tx + d * 5, -m, m); o.lean += d; o.flips = 1; if (!o.air) { o.vh = 13; o.air = true; } strike(o, 18 * k, r, T.n, { stun: .5, lift: 13 }); }
  else if (q.k === 'blink') { strike(o, 26 * k, r, T.n); cutLine(pos(o, 1), 10, .6 * q.sg, HDR(0xb060ff, 1.8), .26); r.s = Math.max(r.s, Math.min(o.s + 4, r.s + 9)); }
  else if (HITS[q.k]) { strike(o, HITS[q.k][0] * k, r, T.n, HITS[q.k][1]); if (q.k === 'cross' || q.k === 'pounce') cutLine(pos(o, 1), 10, .7 * q.sg, HDR(r.spec.glow, 1.7), .25); }
  else strike(o, (q.k === 'top' ? 24 : q.k === 'slide' ? 18 : 28) * k, r, T.n, q.k === 'slide' ? { stun: .95, lift: 5 } : {});
}
function fireLanding(r, q) { const c = q.k === 'flip' ? 0xff8a2a : r.spec.glow; ringOn(r, 7, HDR(c, 1.8), .4); if (away(r, me) < 90) { sparkle(pos(r, .3), 26, r, HDR(c, 3), 17); if (mine(r)) { quake(.32); boom(.3); } } for (const o of others(r)) if (!q.hit.has(o) && o.rail === r.rail && Math.abs(o.s - r.s) < 8 && Math.abs(o.x - r.x) < 7) bite(r, o, q, TRICKS[r.id]); }
function stomp(r, q) {
  if (away(r, me) < 110) { for (let i = 0; i < 3; i++) later(i * .05, () => { const p = spot(r, 5 + i * 7, r.x, .2); ring(p, 5 + i, HDR(0xffb040, 1.5), .4); burst(p, 9, HDR(0xffc060, 2), 11, { up: 8, life: .45 }); puff(p, 2, new THREE.Color(.75, .62, .45), 5, 1.3, .5, .35); }); } if (mine(r)) { quake(.45); boom(.5); buzz(25); }
  for (const o of others(r)) if (o.rail === r.rail && o.s - r.s > -4 && o.s - r.s < 24 && Math.abs(o.x - r.x) < 7 && o.h < 3) bite(r, o, q, TRICKS[r.id]); if (mine(r)) for (const e of thingsOn(r.rail, r.lap)) if (e.s > r.s && e.s < r.s + 26 && (e.t === 'block' || e.t === 'bug') && !hardE(e) && e.dead < clock && Math.abs(e.x - r.x) < 2.6) smash(r, e);
}
