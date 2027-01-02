// Cars, robot and drones. Each is one mesh whose parts ride on bones, so a whole machine is a single draw.
const unb64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const qx = (x, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const flat01 = u => clamp(u, 0, 1), smooth = u => (u = flat01(u)) * u * (3 - 2 * u), overshoot = u => 1 + 2.3 * (flat01(u) - 1) ** 3 + 1.3 * (flat01(u) - 1) ** 2;
const BODIES = ['vayu', 'asani', 'plerng', 'sila', 'hemant', 'ngao'];
const C3 = (...h) => Object.fromEntries(['Main', 'Second', 'Accent', 'Glow'].slice(0, h.length).map((k, i) => { const c = new THREE.Color('#' + h[i]); return [k, [c.r, c.g, c.b]]; }));
const X3 = h => C3(h).Main, CARS = [
  { id: 'vayu', name: 'วายุเหิน', glow: 0x5cffd0 }, { id: 'asani', name: 'อสนีบาต', glow: 0x49b8ff }, { id: 'plerng', name: 'เพลิงกัลป์', glow: 0xff7a1e }, { id: 'sila', name: 'ศิลาเหล็ก', glow: 0xffc02e },
  { id: 'hemant', name: 'เหมันต์', glow: 0x7fd4ff }, { id: 'ngao', name: 'เงาราตรี', glow: 0xb060ff },
  { id: 'payak', name: 'พยัคฆ์คำราม', glow: 0xffa51e, base: 'ngao', parts: { nose: 'asani', wing: 'sila', sidepods: 'plerng' }, col: C3('f4700c', '15110e', 'fff0d0', 'ffa51e'), pat: 4, patC: C3('14100c').Main },
  { id: 'kwang', name: 'กว่างเหล็ก', glow: 0xa4ff3a, base: 'plerng', parts: { nose: 'sila', tail: 'ngao', wing: 'asani' }, col: C3('0c6a34', '0a2418', 'd4f02a', 'a4ff3a') },
  { id: 'naga', name: 'นาคราช', glow: 0x2fe8ff, base: 'hemant', parts: { nose: 'vayu', tail: 'plerng', sidepods: 'ngao' }, col: C3('078f86', '0a2f56', 'ffc83a', '2fe8ff'), pat: 3 },
  { id: 'paksa', name: 'ปักษาทอง', glow: 0xffd23a, base: 'vayu', parts: { nose: 'hemant', tail: 'asani', wheels: 'hemant' }, col: C3('b50d22', 'f0ab1a', 'fff0b8', 'ffd23a'), pat: 6 },
  { id: 'daohang', name: 'ดาวหาง', glow: 0x9a86ff, base: 'asani', parts: { nose: 'vayu', fenders: 'hemant', wing: 'ngao' }, col: C3('eef1fa', '232a86', 'ff4fb0', '9a86ff'), pat: 1 },
  { id: 'chang', name: 'ช่างเหล็ก', glow: 0xffb21e, base: 'sila', parts: { nose: 'plerng', tail: 'asani', wing: 'plerng' }, col: { ...C3('f5b400', '23262c', '9aa6b4', 'ffb21e'), Metal: [.6, .64, .7] }, pat: 7, patC: C3('1a1c20').Main },
  { id: 'takatan', name: 'ตั๊กแตนมรณะ', glow: 0x4dffa0, base: 'ngao', parts: { nose: 'vayu', fenders: 'asani', tail: 'hemant' }, col: C3('4fae1c', '113c22', 'eaffb0', '4dffa0') },
  { id: 'kwad', name: 'ลูกกวาดซ่า', glow: 0xff6ad0, base: 'plerng', parts: { nose: 'hemant', sidepods: 'vayu', wheels: 'vayu', wing: 'hemant' }, col: C3('ff5fa8', 'f7fbff', '4fe0e8', 'ff6ad0'), pat: 6 },
  { id: 'tao', name: 'เต่าเกราะศิลา', glow: 0xffa63a, base: 'sila', shell: 1, fresh: 1, col: { ...C3('6e4322', 'e0a02e', 'b5623a', 'ffa63a'), Dark: [.055, .03, .018] } },
  { id: 'tuk', name: 'สามล้อซิ่ง', glow: 0xffe23a, base: 'asani', shell: 3, fresh: 1, col: C3('e3262f', '1c46c8', 'ffd21e', 'ffe23a') },
  { id: 'sib', name: 'สิบล้อแต่งซิ่ง', glow: 0xffc94a, base: 'sila', shell: 1, fresh: 1, col: C3('0c8a4e', 'ff5c9e', 'ffae34', 'ffc94a') },
  { id: 'itim', name: 'ไอติมซ่าส์', glow: 0xff7ab0, base: 'hemant', shell: 1, fresh: 1, col: C3('7fe3cc', 'fff3dc', 'd98a3a', 'ff7ab0') },
  { id: 'tak', name: 'ตักดะ', glow: 0x38e8ff, base: 'plerng', shell: 1, fresh: 1, col: C3('ff7a14', '26364e', 'f2f5f0', '38e8ff') },
  { id: 'tub', name: 'แมลงทับปีกแก้ว', glow: 0x6dffe0, base: 'vayu', shell: 1, fresh: 1, col: C3('0fae72', '4a22c0', 'ff4f8a', '6dffe0') },
  { id: 'kob', name: 'กบโดดดึ๋ง', glow: 0xffe85a, base: 'vayu', shell: 1, fresh: 2, col: C3('7ed62a', 'fff0c0', 'ff7a2a', 'ffe85a') },
  { id: 'wan', name: 'วาฬพ่นพุ', glow: 0x6fe0ff, base: 'hemant', shell: 1, fresh: 2, col: C3('2160c8', 'f2f7ff', 'ffb43a', '6fe0ff') },
  { id: 'lan', name: 'ไขลานคลาสสิก', glow: 0xffb04a, base: 'sila', shell: 1, fresh: 2, col: C3('f0e2c0', 'c8362a', 'd8a23a', 'ffb04a') },
  { id: 'khang', name: 'ลูกข่างหมุนติ้ว', glow: 0xffd24a, base: 'asani', shell: 1, fresh: 2, col: C3('e0246a', 'f6f2ff', '4a2ac0', 'ffd24a') },
  { id: 'phlu', name: 'พลุพุ่งฟ้า', glow: 0xff9ae0, base: 'asani', shell: 1, fresh: 2, col: C3('6a3ae0', 'ffd23a', 'ff5a4a', 'ff9ae0') },
  { id: 'ding', name: 'กล่องหมัดเด้ง', glow: 0xfff0a0, base: 'plerng', shell: 1, fresh: 2, col: C3('ffb81e', 'e8306a', '2a9ae0', 'fff0a0') },
  { id: 'sai', name: 'ไสไม้ใบคม', glow: 0xffd070, base: 'sila', made: 1, shell: 4, fresh: 3, col: { ...C3('3a46b8', '8c96f0', 'e8b04a', 'ffd070'), Wood: X3('8a3c18'), Shave: X3('f0c98a') } },
  { id: 'pu', name: 'ปูก้ามเหล็ก', glow: 0xffc04a, base: 'plerng', made: 1, shell: 4, fresh: 3, col: { ...C3('e23a26', 'ffe4c0', 'ff8a2a', 'ffc04a'), Shade: X3('8e1420'), White: X3('fbf8f0'), Star: X3('28b8c8') } },
  { id: 'sub', name: 'ดำน้ำลึก', glow: 0x6fe8ff, base: 'hemant', made: 1, shell: 4, fresh: 3, col: { ...C3('eef0f2', '1b3c78', 'ff6a2a', '6fe8ff'), Shade: X3('a8b4c4') } },
  { id: 'phaen', name: 'แผ่นเสียงซ่า', glow: 0xffd88a, base: 'ngao', made: 1, shell: 4, fresh: 3, col: { ...C3('ee5364', 'fff0d2', '2ab0a8', 'ffd88a'), Vinyl: X3('0c0c12') } },
  { id: 'hoi', name: 'หอยซิ่งสายฝน', glow: 0xa8ffe0, base: 'vayu', made: 1, shell: 4, fresh: 3, col: { ...C3('3a86e0', 'ffdcb0', 'ffce3a', 'a8ffe0'), White: X3('fbf8f0'), Soft2: X3('f2a878'), Shade: X3('9a5a3a'), Blush: X3('ff8a8a') } },
  { id: 'muek', name: 'หมึกหนวดพัน', glow: 0xc89aff, base: 'sila', made: 1, shell: 4, fresh: 3, col: { ...C3('8a34c8', 'ffb47a', '3fd0c8', 'c89aff'), White: X3('fbf8f0') } },
  { id: 'sawan', name: 'สว่านทะลวง', glow: 0x5affe6, base: 'plerng', made: 1, shell: 4, fresh: 3, col: { ...C3('0f9eac', '1d2430', 'ffc81e', '5affe6') } },
  { id: 'rom', name: 'ร่มเรียกฝน', glow: 0x9adcff, base: 'asani', made: 1, shell: 4, fresh: 3, col: { ...C3('ffc420', 'fff4e2', 'e63246', '9adcff'), White: X3('fbfaf5'), Wood: X3('8a4a20') } },
  { id: 'pak', name: 'ปักเป้าพองลม', glow: 0xffd88a, base: 'hemant', made: 1, shell: 4, fresh: 3, col: { ...C3('f7a01c', 'fff0d6', 'f0582a', 'ffd88a'), White: X3('fbf8f0'), Shade: X3('a8560c'), Blush: X3('ff7a6a') } },
  { id: 'jan', name: 'จานบินจิ๋ว', glow: 0x9affc0, base: 'asani', made: 1, shell: 4, fresh: 3, col: { ...C3('cfd8e6', '5a34d0', 'ff3f9e', '9affc0'), Skin: X3('7ae07a') } },
  { id: 'talap', name: 'ตลับเมตรสายฟาด', glow: 0xffe04a, base: 'plerng', made: 1, shell: 4, fresh: 3, col: { ...C3('e2402c', '22262e', 'f4efe2', 'ffe04a'), Tape: X3('ffd012') } },
  { id: 'hook', name: 'ฮูกราตรี', glow: 0xffe27a, base: 'ngao', made: 1, shell: 4, fresh: 3, col: { ...C3('4c3aa0', 'f0e2c8', 'f09a3a', 'ffe27a'), Shade: X3('2a2160'), White: X3('fbf8f0') } },
  { id: 'klong', name: 'กล้องแชะแชะ', glow: 0x9adcff, base: 'asani', made: 1, shell: 4, fresh: 3, col: { ...C3('2c7a68', 'dcd6c6', 'e8502e', '9adcff'), Lens: X3('1c1250'), Flash: X3('fff6dc') } },
  { id: 'ka', name: 'กาน้ำชาลายคราม', glow: 0xffb45a, base: 'hemant', made: 1, shell: 4, fresh: 3, col: { ...C3('f4f2ee', '1f4cc8', 'e8b04a', 'ffb45a'), White: X3('fbf8f0'), Blush: X3('ff9a8a') } },
  { id: 'kabong', name: 'กระบองเพชรซิ่ง', glow: 0xc8ff7a, base: 'sila', made: 1, shell: 4, fresh: 3, col: { ...C3('c65a34', 'f8e2a8', 'ec8a4c', 'c8ff7a'), Plant: X3('3c9c48'), Flower: X3('ff4f9c'), Soil: X3('3a281c'), Wood: X3('a8703a'), White: X3('fbf8f0'), Blush: X3('ff8a8a') } },
  { id: 'mee', name: 'หมีเน่ายอดนักสู้', glow: 0xffd27a, base: 'sila', made: 1, shell: 4, fresh: 3, col: { ...C3('a8642e', 'f4d4a4', 'd8303e', 'ffd27a'), White: X3('fbf4e6'), Blush: X3('ff8a7a') } },
  { id: 'chalam', name: 'ฉลามล่าโค้ง', glow: 0xffe04a, base: 'hemant', made: 1, shell: 4, fresh: 3, col: { ...C3('2f6f96', 'f2f5f8', 'ff7a2a', 'ffe04a'), White: X3('fdfdfa'), Gum: X3('d8485e') } },
  { id: 'dao', name: 'ลูกเต๋าเสี่ยงดวง', glow: 0xffd23a, base: 'plerng', made: 1, shell: 4, fresh: 3, col: { ...C3('fbf4e4', '1c2c70', '14724a', 'ffd23a'), Shell2: X3('d8283a'), White: X3('ffffff'), Big: X3('e8283a'), Red: X3('e0323e'), Wood: X3('8a4a22') } },
  { id: 'dinso', name: 'ดินสอเหลาไว', glow: 0x7ae0ff, base: 'vayu', made: 1, shell: 4, fresh: 3, col: { ...C3('2456d8', 'f2b81c', 'f4f6fa', '7ae0ff'), Peel: X3('e6bf88'), Lead: X3('24262e'), Eraser: X3('ff7f92'), Ruler: X3('f0c468') } },
  { id: 'rotfai', name: 'รถไฟของเล่น', glow: 0xffe07a, base: 'asani', made: 1, shell: 4, fresh: 3, col: { ...C3('7436c8', '17803f', 'ffc026', 'ffe07a'), Red: X3('e0382c'), Wood: X3('c0834a'), White: X3('fbf8f0'), Blush: X3('ff8a8a') } }
], kinOf = id => CARS.find(c => c.id === id)?.base || id;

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
// The patterns a car can wear, drawn from where each point sits on the car: q is x across, y up, z forward.
const PATTERN = `float pattern(vec3 q, float k){ float w = fwidth(q.z) + fwidth(q.x) + .004;
  if (k < 1.5) return smoothstep(.11 + w, .11, abs(abs(q.x) - .3));
  if (k < 2.5) { float t = abs(fract(q.z * .8) - .5) * .9; return smoothstep(.09 + w, .09, abs(q.y - .5 - t)); }
  if (k < 3.5) { float f = .45 + .55 * sin(q.x * 9. + q.y * 5.) + .3 * sin(q.x * 21. - q.y * 11.); return smoothstep(-w, w, q.z - .55 - f * .75); }
  if (k < 4.5) { float s = sin(q.z * 7.5 + sin(q.x * 4.5 + q.y * 3.) * 1.7); return smoothstep(.42 - w * 4., .42 + w * 4., s); }
  if (k < 5.5) { vec3 c = floor(q / .24); return step(.58, fract(sin(dot(c, vec3(12.9, 78.2, 37.7))) * 43758.5)); }
  if (k < 6.5) return smoothstep(-w, w, q.x * .9 + q.z * .55 - .15);
  vec2 c = floor(vec2(q.x + q.y, q.z) / .2); return mod(c.x + c.y, 2.) * smoothstep(-.2, -.25, q.z); }\n`;
const paintExtra = kit => { const f = s => {
  Object.assign(s.uniforms, { decal: { value: kit.map }, pat: { value: kit.pat || 0 }, patC: { value: new THREE.Color(...(kit.patC || [1, 1, 1])) }, glow0: { value: new THREE.Color(...(kit.glow0 || [1, 1, 1])) }, mask_: { value: kit.mask ? 1 : 0 }, col2_: { value: new THREE.Color(...(kit.col?.Second || [1, 1, 1])) }, main_: { value: Math.max(.03, (kit.col?.Main || [1, 1, 1]).reduce((a, b) => a + b)) }, colA_: { value: new THREE.Color(...(kit.col?.Accent || [1, 1, 1])) } }); s.vertexShader = 'attribute vec4 aMat, aRest; attribute vec2 duv; varying vec4 vMat, vBody; varying vec2 vDuv;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMat = aMat; vDuv = duv; vBody = aRest;');
  s.fragmentShader = 'uniform sampler2D decal; uniform float pat, mask_, main_; uniform vec3 patC, glow0, col2_, colA_; varying vec4 vMat, vBody; varying vec2 vDuv; float line_;\n' + PATTERN + s.fragmentShader
    .replace('#include <color_fragment>', '#include <color_fragment>\n if (pat > .5 && vBody.w > .3) diffuseColor.rgb = mix(diffuseColor.rgb, patC, pattern(vBody.xyz, pat)); line_ = 0.; if (vDuv.x > -.5 && vDuv.y < .49) { vec4 k = texture2D(decal, vec2(vDuv.x, vDuv.y * 2.)); float lk = smoothstep(.90, .985, dot(normalize(k.rgb + .001), normalize(glow0))); if (mask_ > .5) { lk = k.b; k.rgb = col2_ * k.r + colA_ * k.g + vec3(.006, .010, .014); k.rgb *= clamp(dot(vColor.rgb, vec3(1.)) / main_, 0., 1.); } diffuseColor.rgb = mix(diffuseColor.rgb, mix(k.rgb, glow, lk), k.a); line_ = k.a * lk; }')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMat.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = glow * (vMat.z * 3.2 + line_ * 1.6);\n#include <emissivemap_fragment>')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n #ifdef USE_CLEARCOAT\n material.clearcoat *= vMat.w;\n #endif');
}; f.key = kit.map ? 'paint' : 'bare'; return f; };
// The robot wears its car's colours: its three paints are found in the baked picture and swapped, shading and scratches stay.
const robotPaint = () => { const u = { recol: { value: 0 }, from: { value: [0, 1, 2].map(() => new THREE.Color()) }, to: { value: [0, 1, 2].map(() => new THREE.Color()) } }, f = s => { Object.assign(s.uniforms, u); s.fragmentShader = 'uniform float recol; uniform vec3 from[3], to[3];\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (recol > .5) { vec3 g = sqrt(max(diffuseColor.rgb, 0.)), acc = vec3(0.); float bw = 0., soft = 1. - smoothstep(.35, .7, texture2D(metalnessMap, vMetalnessMapUv).b); for (int i = 0; i < 3; i++) { vec3 s = sqrt(from[i]); float k = clamp(dot(g, s) / dot(s, s), .5, 1.2), w = smoothstep(.2, .07, length(g - s * k)); w *= w; acc += to[i] * k * k * w; bw += w; } diffuseColor.rgb = mix(diffuseColor.rgb, acc / max(bw, .001), min(1., bw) * soft); }`); }; f.key = 'robo'; f.u = u; return f; };
function dressRobot(robot, kit, glow) { const u = robot.mat.userData.paint, D = raws[robot.id]?.d.colors; if (!u || !D) return; const R = ['Main', 'Second', 'Accent']; u.recol.value = R.some(r => D[r].some((v, i) => Math.abs(v - kit.col[r][i]) > .002)) ? 1 : 0; R.forEach((r, i) => { u.from.value[i].setRGB(...D[r]); u.to.value[i].setRGB(...kit.col[r]); }); robot.mat.emissive.set(glow).multiplyScalar(robot.id === 'vayu' ? 3.4 : 4); robot.mat.userData.u.glow.value.set(glow);
  if (robot.deco) { robot.lit.emissive.set(glow).multiplyScalar(3); for (const m of robot.deco) { const c = m.geometry.attributes.color; let i = 0; for (const [role, n] of m.userData.R) { const v = kit.col[role] || (role === 'Metal' ? [.62, .66, .72] : PLAINC[role] || [.05, .05, .06]), A = m.userData.A; for (let k = 0; k < n; k++, i++) c.setXYZ(i, v[0] * A[i], v[1] * A[i], v[2] * A[i]); } c.needsUpdate = true; } } }

function skinned(geo, mat, bones, root) {
  const m = new THREE.SkinnedMesh(geo, mat), I = new THREE.Matrix4(); m.bind(new THREE.Skeleton(bones, bones.map(() => I)), I); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; root.add(m); return m;
}
function skinIndex(geo, bone, n) { const a = new Uint16Array(n * 4), w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = bone[i]; w[i * 4] = 255; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); }

// ---- cars ------------------------------------------------------------------------
// A car is a list of nodes, one per part. Any part of any car fits any other, so a kit is put together from parts, colours and a pattern.
const kits = {}, kitWait = {}, raws = {}, rawWait = {}, slotOf = n => n.replace(/_(front|rear|L|R)(_.*)?$/, '');
// วายุเหิน has a fully curved body of its own (build/curved/wayu.py); the older one still lends its parts to other cars
const loadRaw = (id, decal = true) => rawWait[id] ||= Promise.all([json(`models/${id}.json`), decal ? tex(`models/${id}.webp`, { colorSpace: THREE.SRGBColorSpace }) : null, id === 'vayu' ? loadRaw('wayu') : null]).then(([d, map]) => raws[id] = { id, d, map, N: d.nodes.map(n => ({ n, slot: slotOf(n.n), p: unb64(n.p, Int16Array), m: unb64(n.m, Int8Array), c: unb64(n.c, Uint8Array), u: n.u ? unb64(n.u, Int16Array) : null, o: n.o ? unb64(n.o, Uint8Array) : null, i: unb64(n.i, Uint16Array) })) });
const specOf = id => { const c = CARS.find(c => c.id === id) || { id, glow: 0xffffff }; return { key: id, id, patC: c.patC, base: c.base || id, parts: c.parts || {}, col: c.col || {}, pat: c.pat || 0, shell: c.shell || 0, glow: c.glow, lv: [] }; }, needs = s => [...new Set([s.base, ...Object.values(s.parts)])];
// Sculpted cars (build/cars/*.py): body, robot pieces and weapons with soft corner shade, read once per car
const SCULPT = {}, sculptWait = {}, geoOf = e => { const g = new THREE.BufferGeometry(), p = unb64(e.p, Int16Array), n = unb64(e.n, Int8Array), o = unb64(e.o, Uint8Array); g.setAttribute('position', new THREE.Float32BufferAttribute(Float32Array.from(p, v => v * e.s), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Float32Array.from(n, v => v / 127), 3)); g.setAttribute('ao', new THREE.Float32BufferAttribute(Float32Array.from(o, v => v / 255), 1)); g.setIndex(new THREE.BufferAttribute(unb64(e.i, Uint16Array), 1)); return g; };
const sculptReady = id => !CARS.find(c => c.id === id)?.made ? null : sculptWait[id] ||= json(`models/x-${id}.json`).then(d => { for (const k in d.kit) { const P = [], N = [], C = [], M = []; for (const e of d.kit[k]) { const g = geoOf(e).toNonIndexed(), A = g.attributes.ao.array, c = new THREE.Color(e.c[0]); for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (const a of A) { const q = e.c[3] > .5 ? 1 : .3 + .7 * a; C.push(c.r * q, c.g * q, c.b * q); M.push(e.c[1], e.c[2], e.c[3], 1); } } const g = new THREE.BufferGeometry(); for (const [n, a, q] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aMat', M, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, q)); KIT[k] = g; } return SCULPT[id] = d; });
const loadKit = (id, decal = true) => kitWait[id] ||= Promise.all([sculptReady(id), ...needs(specOf(id)).map(q => loadRaw(q, decal))]).then(() => kits[id] = makeKit(specOf(id)));
const MATS = { Accent: [.3, 0, 0, 1], Second: [.32, 0, 0, 1], Dark: [.5, 0, 0, 0], Metal: [.25, 1, 0, 0], Main: [.28, 0, 0, 1], Glow: [.4, 0, 1, 0], Glass: [.06, 0, 0, 0], Tyre: [.65, 0, 0, 0], Soft: [.6, 0, 0, 0], Trim: [.34, 0, 0, 0], Gold: [.22, 1, 0, 0], Ink: [.08, 0, 0, 0] }, PLAINC = { Ink: [.008, .009, .014], Metal: [.6, .62, .66], Glass: [.012, .03, .055], Tyre: [.022, .022, .026], Dark: [.03, .032, .04], Gold: [.85, .5, .14] };
// What an upgrade adds to the outside of the car, from the third level and again at the fifth.
function extras(lv, deco) {
  const L = [], add = (bone, role, g, x, y, z, a = 0, b = 0, c = 0) => { g = g.index ? g : g; g.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), qx(a, b, c), V3(1, 1, 1))); L.push({ bone, role, g }); }, both = f => { f(1); f(-1); }, tube = (r0, r1, l) => new THREE.CylinderGeometry(r0, r1, l, 12, 1), blade = (l, w, h = .05) => { const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(w, -l * .3), new THREE.Vector2(w * .2, l * .7)]); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(Math.PI / 2); };
  const [mo = 0, we = 0, ar = 0, ty = 0, ga = 0] = lv;
  if (mo >= 3) both(s => { add('chassis', 'Metal', tube(.17, .13, .95), s * .5, .98, -2.2, -1.25); add('chassis', 'Glow', tube(.12, .12, .05), s * .5, 1.14, -2.66, -1.25); }); if (mo >= 5) both(s => { add('chassis', 'Metal', tube(.14, .1, .8), s * .86, .92, -2.15, -1.25, s * .12); add('chassis', 'Glow', tube(.1, .1, .05), s * .9, 1.05, -2.54, -1.25); });
  if (we >= 3) both(s => { const g = blade(1.5, .55 * s); add('chassis', 'Metal', g, s * .95, .36, 1.95, 0, s * .32); add('chassis', 'Glow', blade(1.35, .14 * s, .06), s * 1.42, .37, 1.86, 0, s * .32); }); if (we >= 5) both(s => add('chassis', 'Metal', blade(1.3, .5 * s), s * 1.12, .42, -1.9, 0, s * 2.5));
  if (ar >= 3) both(s => { add('chassis', 'Accent', new THREE.BoxGeometry(.14, .46, 1.15), s * 1.22, .66, .02, 0, 0, s * -.16); add('chassis', 'Metal', new THREE.BoxGeometry(.06, .16, .9), s * 1.31, .68, .02, 0, 0, s * -.16); }); if (ar >= 5) { add('chassis', 'Metal', new THREE.CapsuleGeometry(.1, 1.5, 4, 10), 0, .62, 2.42, 0, 0, Math.PI / 2); both(s => add('chassis', 'Metal', new THREE.CapsuleGeometry(.08, .5, 4, 8), s * .45, .45, 2.34, .5)); }
  for (const n of ['front_L', 'front_R', 'rear_L', 'rear_R']) { const s = n.endsWith('L') ? 1 : -1; if (ty >= 3) add('wheels_' + n, 'Glow', new THREE.TorusGeometry(.3, .035, 6, 20), s * .3, 0, 0, 0, Math.PI / 2); if (ty >= 5) for (let i = 0; i < 5; i++) add('wheels_' + n, 'Metal', new THREE.ConeGeometry(.06, .3, 5), s * .32, Math.cos(i * 1.2566) * .17, Math.sin(i * 1.2566) * .17, i * 1.2566); }
  if (ga >= 3) add('chassis', 'Glow', new THREE.OctahedronGeometry(.2).scale(.7, 1.6, .7), 0, 1.38, -1.02); if (ga >= 5) both(s => add('chassis', 'Glow', new THREE.OctahedronGeometry(.15).scale(.7, 1.6, .7), s * .34, 1.26, -1.12, 0, 0, s * -.35));
  deco?.(add, both); return L;
}
// A machine with a shape of its own keeps the wheels only; three-wheelers have both front ones in the middle, where one is drawn.
const NOTHING = { p: [], m: [], c: [], u: null, i: [] }, bareOf = (e, s) => !s.shell ? e : s.shell === 4 || !e.n.n.startsWith('wheels') ? { ...e, ...NOTHING } : s.shell === 3 && e.n.n.includes('front') ? { ...e, ...(e.n.n.endsWith('R') ? NOTHING : {}), n: { ...e.n, t: [0, e.n.t[1], 1.42] } } : e;
// the same car for the distance: neighbours that look alike are drawn as one point, so only the list of triangles changes
function fewer(ix, pos, nor, cl, bone, V, k = .15) { const cell = new Map(), to = new Uint32Array(V), out = []; for (let i = 0; i < V; i++) { const q = a => Math.round(pos[i * 3 + a] / k), m = a => nor[i * 4 + a] > 40 ? 2 : nor[i * 4 + a] < -40 ? 0 : 1, key = bone[i] + '_' + q(0) + '_' + q(1) + '_' + q(2) + '_' + (cl[i * 3] * 6 | 0) + '_' + (cl[i * 3 + 2] * 6 | 0) + '_' + (m(0) * 9 + m(1) * 3 + m(2)); const o = cell.get(key); if (o === undefined) cell.set(key, i); to[i] = o ?? i; } for (let i = 0; i < ix.length; i += 3) { const a = to[ix[i]], b = to[ix[i + 1]], c = to[ix[i + 2]]; if (a !== b && b !== c && a !== c) out.push(a, b, c); } return new THREE.BufferAttribute(new Uint32Array(out), 1); }
function makeKit(spec) {
  const B = spec.id === 'vayu' && raws.wayu || raws[spec.base], N = [], done = new Set(), col = { ...(B.d.colors || {}), ...spec.col }; for (const e0 of B.N) { const e = bareOf(e0, spec), q = spec.parts[e0.slot]; if (!q || q === spec.base || !raws[q]) { N.push({ e, R: B, own: true }); continue; } if (done.has(e.slot)) continue; done.add(e.slot); for (const f of raws[q].N) if (f.slot === e.slot) N.push({ e: bareOf(f, spec), R: raws[q] }); }
  const X = extras(spec.lv || [], DECO[spec.id]?.car); for (const e of SCULPT[spec.id]?.car || []) X.push({ bone: e.b, role: e.r, g: geoOf(e) }); let V = 0, I = 0; for (const { e } of N) { V += e.c.length; I += e.i.length; } for (const x of X) { V += x.g.attributes.position.count; I += x.g.index ? x.g.index.count : x.g.attributes.position.count; }
  const pos = new Float32Array(V * 3), nor = new Int8Array(V * 4), cl = new Float32Array(V * 3), mat = new Float32Array(V * 4), duv = new Float32Array(V * 2), rest = new Float32Array(V * 4), bone = new Uint8Array(V), ix = new Uint32Array(I); let v = 0, q = 0; const skin = r => r === 'Main' ? 1 : r === 'Second' ? .6 : 0;
  N.forEach(({ e, R, own }, b) => { const roles = R.d.names || [], t = e.n.t; for (let i = 0; i < e.c.length; i++) { const k = e.c[i], w = v + i, c = col[roles[k]] || R.d.palette[k]; for (let a = 0; a < 3; a++) { pos[w * 3 + a] = e.p[i * 3 + a] * e.n.s; nor[w * 4 + a] = e.m[i * 3 + a]; cl[w * 3 + a] = c[a] * (e.o && !R.d.mats[k][2] ? .22 + .78 * e.o[i] / 255 : 1); rest[w * 4 + a] = pos[w * 3 + a] + t[a]; } rest[w * 4 + 3] = skin(roles[k]); mat.set(R.d.mats[k], w * 4); const dec = own && e.u; duv[w * 2] = dec ? e.u[i * 2] / 16000 : -1; duv[w * 2 + 1] = dec ? e.u[i * 2 + 1] / 16000 : 1; bone[w] = b; } for (let i = 0; i < e.i.length; i++) ix[q++] = e.i[i] + v; v += e.c.length; });
  for (const x of X) { const b = N.findIndex(n => n.e.n.n === x.bone), t = N[b].e.n.t, wheel = x.bone.startsWith('wheels'), P = x.g.attributes.position, M = x.g.attributes.normal, c = col[x.role] || PLAINC[x.role] || [.6, .6, .6], ao = x.g.attributes.ao; for (let i = 0; i < P.count; i++) { const w = v + i, p = [P.getX(i), P.getY(i), P.getZ(i)], m = [M.getX(i), M.getY(i), M.getZ(i)]; for (let a = 0; a < 3; a++) { pos[w * 3 + a] = p[a] - (wheel ? 0 : t[a]); rest[w * 4 + a] = pos[w * 3 + a] + t[a]; nor[w * 4 + a] = Math.round(m[a] * 127); cl[w * 3 + a] = c[a] * (x.role === 'Glow' ? 1 : ao ? .22 + .78 * ao.getX(i) : (.5 + .5 * clamp((p[1] + (wheel ? 1 : 0) - .2) / 1.1, 0, 1)) * (.8 + .2 * m[1])); } mat.set(MATS[x.role] || MATS.Trim, w * 4); duv[w * 2] = -1; duv[w * 2 + 1] = 1; bone[w] = b; } const n = x.g.index ? x.g.index.count : P.count; for (let i = 0; i < n; i++) ix[q++] = (x.g.index ? x.g.index.getX(i) : i) + v; v += P.count; x.g.dispose(); }
  const g = new THREE.BufferGeometry(), at = (n, a, s, nm) => g.setAttribute(n, new THREE.BufferAttribute(a, s, nm)); at('position', pos, 3); at('normal', nor, 4, true); at('color', cl, 3); at('aMat', mat, 4); at('duv', duv, 2); at('aRest', rest, 4); g.setIndex(new THREE.BufferAttribute(ix, 1)); skinIndex(g, bone, V); const gf = new THREE.BufferGeometry(); for (const n in g.attributes) gf.setAttribute(n, g.attributes[n]); gf.setIndex(fewer(ix, pos, nor, cl, bone, V));
  const d = { nodes: N.map(n => ({ n: n.e.n.n, t: n.e.n.t })) }; return { key: spec.key, d, g, gf, map: B.map, mask: B.d.mask, names: d.nodes.map(n => n.n), pat: spec.pat || 0, patC: spec.patC || col.Accent || [1, 1, 1], glow0: B.d.colors?.Glow || [1, 1, 1], col, base: spec.base };
}
function paintMaterial(kit, glow) { const m = machineMaterial(TIER < 2 ? new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshPhysicalMaterial({ vertexColors: true, clearcoat: kit.map ? 1 : 0, clearcoatRoughness: .06, side: THREE.DoubleSide }), paintExtra(kit)); m.userData.u.glow.value.set(glow); return m; }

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
// mini: the lighter copy the rivals wear. Pictures and shapes are shared; every robot has its own paint.
const robotBits = {}, robotReady = (base, mini) => { const f = `models/${base}_${mini ? 'mini' : 'robot'}_`; return robotBits[f] ||= Promise.all([robotShape(base), tex(f + 'base.webp', { colorSpace: THREE.SRGBColorSpace }), mini ? null : tex(f + 'normal.webp'), tex(f + 'orm.webp'), tex(f + 'emissive.webp')]).then(v => robotBits[f + '!'] = v); };
function makeRobot(id, mini = false) {
  const base = kinOf(id), [{ d, g }, map, normalMap, orm, emissiveMap] = robotBits[`models/${base}_${mini ? 'mini' : 'robot'}_!`], glow = CARS.find(c => c.id === id).glow;
  const paint = robotPaint(), mat = machineMaterial(new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: 1, metalness: 1, emissiveMap, emissive: new THREE.Color(glow).multiplyScalar(base === 'vayu' ? 3.4 : 4), side: THREE.DoubleSide }), paint); mat.userData.paint = paint.u; mat.userData.u.glow.value.set(glow);
  const r = new Robot(d, g, mat, base); const made = SCULPT[id]?.bot; wearDeco(r, made ? add => { for (const e of made) add(e.b, e.r, geoOf(e), 0, 0, 0); } : DECO[id]?.bot); return r;
}
const loadRobot = async (id = 'vayu', mini = false) => { await Promise.all([robotReady(kinOf(id), mini), sculptReady(id)]); return makeRobot(id, mini); };
// Horns, fins and wings a robot wears on top of its frame: two paints, one mesh per joint.
function wearDeco(r, deco) {
  if (!deco) return; const L = {}, add = (bone, role, g, x, y, z, a = 0, b = 0, c = 0) => { g.applyMatrix4(new THREE.Matrix4().compose(V3(x, y, z), qx(a, b, c), V3(1, 1, 1))); const k = role === 'Glow' ? 'Glow' : 'Skin', e = (L[bone + '|' + k] ||= { bone, k, P: [], N: [], R: [], A: [] }), q = g.index ? g.toNonIndexed() : g; e.P.push(...q.attributes.position.array); e.N.push(...q.attributes.normal.array); e.R.push([role, q.attributes.position.count]); const o = q.attributes.ao; for (let i = 0; i < q.attributes.position.count; i++) e.A.push(o ? .25 + .75 * o.getX(i) : 1); }, both = f => { f(1); f(-1); };
  deco(add, both); const u = r.mat.userData.u, mk = o => { const m = machineMaterial(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o })); for (const k in u) m.userData.u[k] = u[k]; return m; }; r.skin = mk({ vertexColors: true, metalness: .45, roughness: .32 }); r.lit = mk({ color: 0x111111, emissive: 0xffffff }); r.deco = [];
  for (const e of Object.values(L)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(e.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(e.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(e.P.length), 3)); const m = new THREE.Mesh(g, e.k === 'Glow' ? r.lit : r.skin); m.castShadow = true; m.userData.R = e.R; m.userData.A = e.A; r.by[e.bone].add(m); r.deco.push(m); }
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
