// Cars, robot and drones. Each is one mesh whose parts ride on bones, so a whole machine is a single draw.
const unb64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const qx = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const flat01 = u => clamp(u, 0, 1), smooth = u => (u = flat01(u)) * u * (3 - 2 * u), overshoot = u => 1 + 2.3 * (flat01(u) - 1) ** 3 + 1.3 * (flat01(u) - 1) ** 2;
const CARS = [
  { id: 'vayu', name: 'วายุเหิน', glow: 0x5cffd0 }, { id: 'asani', name: 'อสนีบาต', glow: 0x49b8ff }, { id: 'plerng', name: 'เพลิงกัลป์', glow: 0xff7a1e }, { id: 'sila', name: 'ศิลาเหล็ก', glow: 0xffc02e },
  { id: 'hemant', name: 'เหมันต์', glow: 0x7fd4ff }, { id: 'ngao', name: 'เงาราตรี', glow: 0xb060ff }
];

// Shared by every machine: light from the place it stands in, a cutting plane with molten edges, and a scan-in edge.
function machineMaterial(mat, extra) {
  const u = mat.userData.u = { amb: { value: new THREE.Color(.2, .2, .2) }, open: { value: .6 }, glow: { value: new THREE.Color(1, 1, 1) }, power: { value: 1 }, cut: { value: new THREE.Vector4(0, 1, 0, 0) }, cutOn: { value: 0 }, heat: { value: 1 }, flashC: { value: new THREE.Color(0, 0, 0) }, ghost: { value: 0 }, aura: { value: 0 } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vRest;\n' + s.vertexShader.replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>').replace('#include <skinning_vertex>', '#include <skinning_vertex>\n vRest = transformed;');
    s.fragmentShader = 'uniform vec3 amb, glow, flashC; uniform float open, power, cutOn, heat, ghost, aura; uniform vec4 cut; varying vec3 vRest;\n' + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n float cd = dot(vRest, cut.xyz) - cut.w; if (cutOn > .5 && cd < 0.) discard; if (ghost > .01 && fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)) + .1) < ghost * .8) discard;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance *= power; if (ghost > .01) { float rm = pow(1. - abs(dot(normalize(vViewPosition), normal)), 1.6); totalEmissiveRadiance = mix(totalEmissiveRadiance, glow * rm * 2.4, ghost); diffuseColor.rgb *= 1. - ghost * .9; } { float rim = pow(1. - abs(dot(normalize(vViewPosition), normal)), 3.); totalEmissiveRadiance += (amb * 1.5 + vec3(.06, .08, .1) + glow * aura * 1.6) * rim * smoothstep(-.35, .6, normal.y) * (1. - ghost); } totalEmissiveRadiance += flashC * (.25 + pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.) * 1.5);
        if (cutOn > .5) { float e = exp(-cd * 7.) * heat; totalEmissiveRadiance += mix(vec3(1., .16, .02), vec3(1., .75, .35), e) * e * 9.; if (!gl_FrontFacing) { totalEmissiveRadiance = mix(vec3(.9, .12, .015), vec3(1., .6, .2), heat) * (1.5 + 8. * heat); diffuseColor.rgb = vec3(0.); } }`)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n #if defined( RE_IndirectDiffuse )\n iblIrradiance *= .35 * open; irradiance += amb * PI * (.75 + .25 * normal.y);\n #endif\n #if defined( RE_IndirectSpecular )\n radiance *= open;\n #ifdef USE_CLEARCOAT\n clearcoatRadiance *= open;\n #endif\n #endif');
    extra?.(s);
  }; mat.customProgramCacheKey = () => 'machine' + mat.type + (extra ? extra.key : ''); return mat;
}
const paintExtra = decal => { const f = s => {
  s.uniforms.decal = { value: decal }; s.vertexShader = 'attribute vec4 aMat; attribute vec2 duv; varying vec4 vMat; varying vec2 vDuv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMat = aMat; vDuv = duv;');
  s.fragmentShader = 'uniform sampler2D decal; varying vec4 vMat; varying vec2 vDuv; float line_;\n' + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n line_ = 0.; if (vDuv.x > -.5 && vDuv.y < .49) { vec4 k = texture2D(decal, vec2(vDuv.x, vDuv.y * 2.)); diffuseColor.rgb = mix(diffuseColor.rgb, k.rgb, k.a); line_ = k.a * smoothstep(.90, .985, dot(normalize(k.rgb + .001), normalize(glow))); }')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = glow * (vMat.z * 3.2 + line_ * 1.6);\n#include <emissivemap_fragment>')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n #ifdef USE_CLEARCOAT\n material.clearcoat *= vMat.w;\n #endif');
}; f.key = decal ? 'paint' : 'bare'; return f; };

function skinned(geo, mat, bones, root) {
  const m = new THREE.SkinnedMesh(geo, mat), I = new THREE.Matrix4(); m.bind(new THREE.Skeleton(bones, bones.map(() => I)), I); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; root.add(m); return m;
}
function skinIndex(geo, bone, n) { const a = new Uint16Array(n * 4), w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = bone[i]; w[i * 4] = 255; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); }

// ---- cars ------------------------------------------------------------------------
const kits = {}, kitWait = {};
const loadKit = (id, decal = true) => kitWait[id] ||= Promise.all([json(`models/${id}.json`), decal ? tex(`models/${id}.webp`, { colorSpace: THREE.SRGBColorSpace }) : null]).then(([d, map]) => {
  let V = 0, I = 0; const N = d.nodes.map(n => ({ n, p: unb64(n.p, Int16Array), m: unb64(n.m, Int8Array), c: unb64(n.c, Uint8Array), u: n.u ? unb64(n.u, Int16Array) : null, i: unb64(n.i, Uint16Array) })); for (const e of N) { V += e.c.length; I += e.i.length; }
  const pos = new Float32Array(V * 3), nor = new Int8Array(V * 4), col = new Float32Array(V * 3), mat = new Float32Array(V * 4), duv = new Float32Array(V * 2), bone = new Uint8Array(V), ix = new Uint32Array(I); let v = 0, q = 0;
  N.forEach((e, b) => { for (let i = 0; i < e.c.length; i++) { const k = e.c[i], w = v + i; for (let a = 0; a < 3; a++) { pos[w * 3 + a] = e.p[i * 3 + a] * e.n.s; nor[w * 4 + a] = e.m[i * 3 + a]; col[w * 3 + a] = d.palette[k][a]; } mat.set(d.mats[k], w * 4); duv[w * 2] = e.u ? e.u[i * 2] / 16000 : -1; duv[w * 2 + 1] = e.u ? e.u[i * 2 + 1] / 16000 : 1; bone[w] = b; } for (let i = 0; i < e.i.length; i++) ix[q++] = e.i[i] + v; v += e.c.length; });
  const g = new THREE.BufferGeometry(), at = (n, a, s, nm) => g.setAttribute(n, new THREE.BufferAttribute(a, s, nm)); at('position', pos, 3); at('normal', nor, 4, true); at('color', col, 3); at('aMat', mat, 4); at('duv', duv, 2); g.setIndex(new THREE.BufferAttribute(ix, 1)); skinIndex(g, bone, V);
  return kits[id] = { d, g, map, names: d.nodes.map(n => n.n) };
});
function paintMaterial(kit, glow) { const m = machineMaterial(TIER < 2 ? new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, clearcoat: kit.map ? 1 : 0, clearcoatRoughness: .06, side: THREE.DoubleSide }), paintExtra(kit.map)); m.userData.u.glow.value.set(glow); return m; }

class CarBody {
  constructor(kit, glow) {
    this.group = new THREE.Group(); this.kit = kit; this.bones = kit.d.nodes.map(n => { const b = new THREE.Bone(); b.name = n.n; b.position.set(...n.t); b.userData.home = b.position.clone(); this.group.add(b); return b; }); this.by = Object.fromEntries(this.bones.map(b => [b.name, b]));
    this.mat = paintMaterial(kit, glow); this.mesh = skinned(kit.g, this.mat, this.bones, this.group); this.spin = 0;
  }
  rest() { for (const b of this.bones) { b.position.copy(b.userData.home); b.quaternion.identity(); b.scale.setScalar(1); } }
  roll(dt, v, steer) { this.spin += v * dt / .5; for (const n of ['wheels_front_L', 'wheels_front_R', 'wheels_rear_L', 'wheels_rear_R']) { const b = this.by[n]; if (b) b.quaternion.setFromEuler(new THREE.Euler(this.spin % 6.2832, n.includes('front') ? -steer * .42 : 0, 0, 'YXZ')); } }
}

// ---- robot form --------------------------------------------------------------
const robotData = {}, robotShape = id => robotData[id] ||= json(`models/${id}_robot.json`).then(d => {
  const p16 = unb64(d.p, Int16Array), n8 = unb64(d.m, Int8Array), k = unb64(d.k, Uint8Array), V = k.length, pos = new Float32Array(V * 3), nor = new Int8Array(V * 4); for (let i = 0; i < V * 3; i++) pos[i] = p16[i] * d.s / 32767; for (let i = 0; i < V; i++) for (let a = 0; a < 3; a++) nor[i * 4 + a] = n8[i * 3 + a];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(unb64(d.u, Uint16Array), 2, true)); g.setIndex(new THREE.BufferAttribute(unb64(d.i, Uint16Array), 1)); skinIndex(g, k, V); return { d, g };
});
// mini: the lighter copy the rivals wear
async function loadRobot(id = 'vayu', mini = false) {
  const f = `models/${id}_${mini ? 'mini' : 'robot'}_`, [{ d, g }, map, normalMap, orm, emissiveMap] = await Promise.all([robotShape(id), tex(f + 'base.webp', { colorSpace: THREE.SRGBColorSpace }), mini ? null : tex(f + 'normal.webp'), tex(f + 'orm.webp'), tex(f + 'emissive.webp')]);
  const mat = machineMaterial(new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, emissiveMap, emissive: new THREE.Color(CARS.find(c => c.id === id).glow).multiplyScalar(id === 'vayu' ? 3.4 : 4), side: THREE.DoubleSide }));
  mat.userData.u.glow.value.set(CARS.find(c => c.id === id).glow); return new Robot(d, g, mat, id);
}
// joint angles for each stance, written for the left side: [x, y, z]; the right side mirrors y and z
const STANCE = {
  skate: { hips: [.30], torso: [.12], head: [-.36], upperarm: [.62, 0, .42], forearm: [-.55], hand: [1.95, -.35, 0], wing: [0, -.25, 0], spread: .15, lift: 0 },
  air:   { hips: [.12], torso: [-.1], head: [-.05], thigh: [-.45, 0, .16], shin: [1.0], foot: [.45], thighR: [.12, 0, .1], shinR: [.55], footR: [.5], upperarm: [.2, 0, 1.05], forearm: [-.45], hand: [.7, .55, 0], wing: [-.1, -.55, .12], spread: .9, lift: .3 },
  dive:  { hips: [1.15], torso: [.1], head: [-.9], thigh: [.25, 0, .06], shin: [.25], foot: [.8], upperarm: [-1.5, 0, .35], forearm: [-.25], hand: [.35, -.2, 0], wing: [.35, .35, -.2], spread: -.25, lift: 0 },
  knee:  { hips: [-.42], torso: [-.12], head: [.25], thigh: [-1.05, 0, .28], shin: [2.0], foot: [.5], thighR: [-.35, 0, .3], shinR: [1.9], footR: [.6], upperarm: [.75, 0, 1.1], forearm: [-.35], hand: [1.2, .3, 0], wing: [.1, -.7, .1], spread: .9, lift: .2 },
  wind:  { hips: [.15, .9], torso: [-.15, .75], head: [.05, -1.2], thigh: [-.75, 0, .2], shin: [1.05], foot: [-.35], thighR: [.45, 0, .2], shinR: [.4], footR: [-.8], upperarm: [-.6, 0, .55], forearm: [-1.35], hand: [.2, 0, 0], upperarmR: [.9, 0, .9], forearmR: [-1.3], handR: [.4, .3, 0], wing: [0, -.5, .1], spread: .7, lift: .2 },
  throw: { hips: [.42, -.55], torso: [.35, -.8], head: [-.35, 1.0], thigh: [.35, 0, .2], shin: [.5], foot: [-.5], thighR: [-1.0, 0, .2], shinR: [1.0], footR: [-.3], upperarm: [.7, 0, .7], forearm: [-.6], hand: [.6, 0, 0], upperarmR: [-1.55, 0, .25], forearmR: [-.12], handR: [.2, 0, 0], wing: [.1, -.3, 0], spread: .5, lift: 0 },
  hero:  { hips: [-.05], torso: [-.18], head: [.02], thigh: [-.3, 0, .22], shin: [.6], foot: [-.25], thighR: [.05, 0, .22], shinR: [.25], footR: [-.25], upperarm: [-.35, 0, 1.25], forearm: [-.5], hand: [-.5, .9, 0], wing: [-.15, -.75, .25], spread: 1.25, lift: .5 },
  raise: { hips: [-.15], torso: [-.35], head: [.0], thigh: [-.35, 0, .2], shin: [.7], foot: [-.2], thighR: [.1, 0, .2], shinR: [.35], footR: [-.3], upperarm: [-2.75, 0, .2], forearm: [-.3], hand: [1.95, 0, 0], wing: [-.2, -.8, .3], spread: 1.4, lift: .55 },
  chop:  { hips: [.65], torso: [.6], head: [-.75], thigh: [-1.15, 0, .2], shin: [1.3], foot: [-.75], thighR: [.35, 0, .2], shinR: [.7], footR: [-1.2], upperarm: [-1.35, 0, .1], forearm: [-.1], hand: [.25, 0, 0], wing: [-.3, -.35, .2], spread: .9, lift: .2 },
  fire:  { hips: [.2], torso: [.12], head: [-.3], thigh: [-.95, 0, .28], shin: [1.25], foot: [-.4], thighR: [.2, 0, .3], shinR: [.75], footR: [-1.05], upperarm: [.5, 0, .7], forearm: [-.9], hand: [1.2, 0, 0], wing: [-.1, -.6, .1], spread: 1, lift: .4 },
  bow:   { hips: [.1, .35], torso: [.05, .35], head: [-.1, -.6], thigh: [-.6, 0, .25], shin: [.9], foot: [-.4], thighR: [.3, 0, .25], shinR: [.55], footR: [-.9], upperarmR: [-1.5, 0, .25], forearmR: [-.1], handR: [1.45, 0, 0], upperarm: [-1.1, -.5, .7], forearm: [-1.5], hand: [.6, 0, 0], wing: [-.1, -.6, .1], spread: 1, lift: .4 },
  guard: { hips: [.35], torso: [.2], head: [-.4], thigh: [-.8, 0, .25], shin: [1.1], foot: [-.4], thighR: [.1, 0, .25], shinR: [.7], footR: [-.9], upperarm: [-1.2, -.7, .3], forearm: [-.9], hand: [.6, 0, 0], upperarmR: [.8, 0, .7], forearmR: [-.5], handR: [1.2, 0, 0], wing: [0, -.3, 0], spread: .4, lift: .1 },
  slashA: { hips: [.35, .5], torso: [.2, .7], head: [-.35, -.9], thigh: [-.7, 0, .15], shin: [1.0], foot: [-.4], thighR: [.2, 0, .2], shinR: [.6], footR: [-.9], upperarm: [-1.2, -.6, .9], forearm: [-.3], hand: [.2, .4, 0], upperarmR: [.5, 0, 1.2], forearmR: [-.4], handR: [.8, .5, 0], wing: [0, -.4, .1], spread: .6, lift: .1 }
};
// where a machine's own weapon needs a different grip
{ const low = { upperarmL: [.15, -.25, .6], forearmL: [-1.15], handL: [.5, 0, 0] }, back = { upperarmL: [.75, 0, .85], forearmL: [-.7], handL: [.8, 0, 0] };
  for (const id of ['sila', 'plerng']) { STANCE['raise_' + id] = { ...STANCE.raise, ...low }; STANCE['chop_' + id] = { ...STANCE.chop, ...back }; }
  STANCE.bow_hemant = { ...STANCE.bow, upperarmR: [-1.48, .32, .47], forearmR: [-.05], handR: [1.53, -.23, -.2], upperarmL: [-1.3, -.75, .35], forearmL: [-.75], handL: [.7, 0, 0] }; }
class Robot {
  constructor(d, geo, mat, id) {
    this.id = id; this.aim = 0; this.group = new THREE.Group(); this.mat = mat; this.bones = d.nodes.map(n => { const b = new THREE.Bone(); b.name = n.n; b.position.set(...n.t); b.quaternion.set(...n.r); b.userData = { p: b.position.clone(), q: b.quaternion.clone(), e: new THREE.Vector3(), w: new THREE.Vector3(), g: 1 }; return b; });
    d.nodes.forEach((n, i) => (n.p < 0 ? this.group : this.bones[n.p]).add(this.bones[i])); this.by = Object.fromEntries(this.bones.map(b => [b.name, b])); this.mesh = skinned(geo, mat, this.bones, this.group); this.stance = 'skate'; this.phase = 0; this.spread = 0; this.lift = 0; this.snap = 14; this.kick = 0;
  }
  at(name, out = new THREE.Vector3()) { return this.by[name].getWorldPosition(out); }
  dir(name, out = new THREE.Vector3()) { return out.set(0, 0, 1).transformDirection(this.by[name].matrixWorld); }
  // o: speed, turn, air, drift
  pose(dt, o) {
    const S = STANCE[this.stance + '_' + this.id] || STANCE[this.stance], skate = this.stance === 'skate', fast = flat01(o.speed / 34); this.phase += dt * (2.6 + fast * 2.8); const st = Math.sin(this.phase), a = 1 - Math.exp(-dt * this.snap), E = {};
    for (const j of ['hips', 'torso', 'head']) { const v = S[j] || []; E[j] = [v[0] || 0, v[1] || 0, v[2] || 0]; }
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1; for (const j of ['thigh', 'shin', 'foot', 'upperarm', 'forearm', 'hand', 'wing']) { const v = S[j + sd] || S[j] || []; E[`${j}_${sd}`] = [v[0] || 0, (v[1] || 0) * sg, (v[2] || 0) * sg]; }
      if (skate) { const p = st * sg, push = Math.max(0, -p), t = -.62 - .5 * p * fast, k = 1.0 + .42 * p * fast - push * .35 * fast; E['thigh_' + sd] = [t, 0, sg * (.13 + push * .34 * fast)]; E['shin_' + sd] = [k, 0, 0]; E['foot_' + sd] = [-(t + k) - .30, 0, sg * -(.10 + push * .3 * fast)]; E['upperarm_' + sd][0] -= p * .28 * fast; E['forearm_' + sd][0] -= Math.max(0, p) * .3; } }
    if (skate) { E.hips[0] += .16 * fast; E.head[0] -= .1 * fast; E.torso[1] += st * .13 * fast; E.hips[2] += -o.turn * .30; E.torso[2] += -o.turn * .14; E.head[1] += -o.turn * .35; E.hips[1] += o.drift * -.35; }
    if (this.stance === 'air') { E.hips[2] += -o.turn * .3; E.head[1] -= o.turn * .3; }
    for (const n in E) { const b = this.by[n], u = b.userData; u.e.x += (E[n][0] - u.e.x) * a; u.e.y += (E[n][1] - u.e.y) * a; u.e.z += (E[n][2] - u.e.z) * a; b.quaternion.copy(u.q).multiply(qx(u.e.x, u.e.y, u.e.z)); }
    this.spread += (S.spread + (skate ? fast * .1 : 0) - this.spread) * a; this.lift += (S.lift - this.lift) * a; const flut = Math.sin(this.phase * 5.3) * .025 * fast + this.kick * .25; this.kick *= Math.exp(-dt * 6);
    for (const sd of ['L', 'R']) { const sg = sd === 'L' ? 1 : -1; for (let i = 1; i <= 5; i++) { const b = this.by[`feather${i}_${sd}`]; b.quaternion.copy(b.userData.q).multiply(qx(flut * (i % 2 ? 1 : -1), sg * -.05 * i * this.spread, sg * ((this.spread - .5) * .11 * (i - 3) * 1.1 + this.lift * .25))); }
      for (const [n, k] of [['sideskirt', .25], ['frontskirt', -.35], ['rearskirt', .35]]) { const b = this.by[`${n}_${sd}`]; b.quaternion.copy(b.userData.q).multiply(qx(k * (n === 'sideskirt' ? 0 : 1) * (.5 + fast * .5) + (n === 'frontskirt' ? Math.min(0, E['thigh_' + sd][0]) * .35 : 0), 0, n === 'sideskirt' ? sg * .25 * fast : 0)); }
      const f = this.by['shoulderfin_' + sd]; f.quaternion.copy(f.userData.q).multiply(qx(0, 0, sg * (.12 + this.lift * .5 + this.kick * .3))); }
    this.aim = (this.aim || 0) + ((this.rails ? 1 : 0) - (this.aim || 0)) * (1 - Math.exp(-dt * 16)); for (const sd of ['L', 'R']) { const b = this.by['rail_' + sd]; if (b) b.quaternion.copy(b.userData.q).multiply(qx(1.57 * this.aim)); }
    // stand on the lower foot, whatever the leg length and the stance
    const H = this.by.hips, y0 = H.userData.p.y, v = this.v3 ||= new THREE.Vector3(), low = Math.min(...['L', 'R'].map(sd => { v.copy(this.by['foot_' + sd].position); for (const n of ['shin_', 'thigh_']) { const b = this.by[n + sd]; v.applyQuaternion(b.quaternion).add(b.position); } return v.applyQuaternion(H.quaternion).y; })), rest = this.sole ??= ['foot_L', 'shin_L', 'thigh_L'].reduce((t, n) => t + this.by[n].userData.p.y, 0);
    const air = this.stance === 'air' || this.stance === 'dive' || this.stance === 'hero' || this.stance === 'raise', want = air ? 0 : clamp(rest - low, -1.3, .2); this.sink = (this.sink || 0) + (want - (this.sink || 0)) * (1 - Math.exp(-dt * Math.max(20, this.snap))); H.position.copy(H.userData.p); H.position.y = y0 + this.sink;
  }
}

// ---- one machine with two bodies: car parts fly to the joints they become, the frame unfolds out of them ------
const SEAT = { chassis: ['torso', .1], cockpit: ['torso', .22], nose: ['torso', 0], tail: ['thruster_L', .14], wing: ['wing_L', .2], fenders_front_L: ['shoulder_L', .1], fenders_front_R: ['shoulder_R', .1], fenders_rear_L: ['shin_L', .08], fenders_rear_R: ['shin_R', .08], sidepods_L: ['forearm_L', .18], sidepods_R: ['forearm_R', .18], weapon_L: ['blade_L', .26], weapon_R: ['blade_R', .26], wheels_front_L: ['shoulder_L', .06], wheels_front_R: ['shoulder_R', .06], wheels_rear_L: ['foot_L', .02], wheels_rear_R: ['foot_R', .02], rollers_front_L: ['forearm_L', .04], rollers_front_R: ['forearm_R', .04], rollers_rear_L: ['shin_L', .04], rollers_rear_R: ['shin_R', .04] };
const UNFOLD = { torso: 0, thigh_L: .06, thigh_R: .1, shin_L: .16, shin_R: .2, shoulder_L: .2, shoulder_R: .24, forearm_L: .3, forearm_R: .34, head: .4, wing_L: .34, wing_R: .36, blade_L: .42, blade_R: .46, thruster_L: .26, thruster_R: .28 };
class Hero {
  constructor(car, robot) { this.root = new THREE.Group(); this.car = car; this.robot = robot; this.lean = new THREE.Group(); this.root.add(this.lean); this.lean.add(car.group, robot.group); this.m = 0; this.want = 0; this.form = 'car'; this.locks = 0; }
  to(form) { this.form = form; this.want = form === 'robot' ? 1 : 0; }
  update(dt, o) {
    const was = this.m; this.m = clamp(this.m + Math.sign(this.want - this.m) * dt / .62, 0, 1); if (Math.abs(this.want - this.m) < .001) this.m = this.want; const m = this.m, R = this.robot, C = this.car;
    R.group.visible = m > .1; C.group.visible = m < .97; C.rest(); C.roll(dt, o.speed, o.steer);
    if (R.group.visible) {
      R.pose(dt, o); for (const n in UNFOLD) { const u = m >= 1 ? 1 : overshoot((m - .1 - UNFOLD[n] * .8) / .42), b = R.by[n]; b.scale.setScalar(Math.max(.02, u)); if (m < 1) { const f = 1 - flat01(u); if (n.startsWith('thigh')) b.quaternion.multiply(qx(-1.5 * f)); else if (n.startsWith('shin')) b.quaternion.multiply(qx(2.2 * f)); else if (n.startsWith('forearm')) b.quaternion.multiply(qx(-2 * f)); else if (n === 'torso') b.quaternion.multiply(qx(1.2 * f)); } }
      const h = R.by.hips; if (m < 1) h.position.y = lerp(.75, h.position.y, overshoot((m - .05) / .7)); h.scale.setScalar(m < 1 ? Math.max(.25, smooth(m / .45)) : 1);
    }
    if (m > 0 && m < 1) {
      this.lean.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(C.group.matrixWorld).invert(), p = V3(0, 0, 0), q = new THREE.Quaternion(); let locks = 0;
      for (const b of C.bones) { const s = SEAT[b.name]; if (!s) continue; const u = smooth((m - s[1]) / .46), j = R.by[s[0]]; if (u >= 1) locks++; if (u <= 0) continue; j.getWorldPosition(p).applyMatrix4(inv); const h = b.userData.home, out = Math.sin(u * Math.PI); b.position.lerpVectors(h, p, u); b.position.x += Math.sign(h.x) * out * .75; b.position.y += out * .5; b.position.z += Math.sign(h.z || -1) * out * .35; q.setFromEuler(new THREE.Euler(-1.57 * u + out * .6, 0, Math.sign(h.x) * out * 1.2)); b.quaternion.premultiply(q); b.scale.setScalar(Math.max(.01, lerp(1, .5, u) * (1 - smooth((m - s[1] - .42) / .16)))); }
      if (locks !== this.locks && this.onLock) this.onLock(locks); this.locks = locks;
    }
    return was !== m;
  }
}
