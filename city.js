// The circuit-board city. Geometry, paint and light all come from Blender; this file only shows them.
const tex = (url, o = {}) => new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { t.flipY = false; t.anisotropy = 8; Object.assign(t, o); t.needsUpdate = true; ok(t); }, undefined, no));
const bin = url => json(url).then(j => { const b = atob(j.b), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; });
const packed = name => typeof DecompressionStream === 'undefined' ? bin(`assets/${name}.raw.json`) : bin(`assets/${name}.gz.json`).then(b => new Uint8Array(b)[0] === 31 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b);
const json = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
const PULSE = { value: 0 }, POWER = { value: 1 };       // time and overall brightness of the board's own lights
const noDir = THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', '0');
const sunShade = `
  #if NUM_DIR_LIGHT_SHADOWS > 0 && defined( USE_SHADOWMAP )
    { DirectionalLightShadow q = directionalLightShadows[ 0 ]; shade = receiveShadow ? getShadow( directionalShadowMap[ 0 ], q.shadowMapSize, q.shadowBias, q.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.; }
  #endif`;

async function buildCity() {
  const [info, buf, boardA, boardB, light, labels, grunge, hdrBuf, dome] = await Promise.all([json('assets/city.json'), packed('city'), tex('assets/board_a.webp'), tex('assets/board_b.webp'), tex('assets/board_light.webp'), tex('assets/labels.webp'), tex('assets/grunge.webp', { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), bin('assets/env.json'), tex('assets/dome.webp')]);
  // reflections: a picture of the real scene, taken in Blender from the middle of the course
  const ew = 512, eh = 256, e = new Uint8Array(hdrBuf), f = new Uint16Array(ew * eh * 4); for (let i = 0; i < ew * eh; i++) { const m = 2 ** (e[i * 4 + 3] - 136); for (let k = 0; k < 3; k++) f[i * 4 + k] = THREE.DataUtils.toHalfFloat(e[i * 4 + k] * m); f[i * 4 + 3] = 15360; }
  const et = new THREE.DataTexture(f, ew, eh, THREE.RGBAFormat, THREE.HalfFloatType); et.mapping = THREE.EquirectangularReflectionMapping; et.magFilter = et.minFilter = THREE.LinearFilter; et.flipY = true; et.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(et).texture; scene.environment = env; pm.dispose(); et.dispose();

  const fogless = { fog: false };
  // everything standing on the board
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: labels, envMapIntensity: 1, ...fogless });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { grunge: { value: grunge }, power: POWER, pulse: PULSE });
    s.vertexShader = 'attribute vec3 aMat; attribute vec3 aBake; varying vec3 vMat, vBake, vW, vN2;\n' + s.vertexShader.replace('#include <color_vertex>', 'vColor = vec4(color.rgb * color.rgb, 1.);').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMat = aMat; vBake = aBake * aBake * LIGHT_MAX; vW = (modelMatrix * vec4(position, 1.)).xyz; vN2 = normal;').replace(/LIGHT_MAX/g, info.max.toFixed(3));
    s.fragmentShader = 'uniform sampler2D grunge; uniform float power, pulse; varying vec3 vMat, vBake, vW, vN2; vec3 gr;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `vec3 an = abs(vN2); vec2 gp = an.y > .6 ? vW.xz : an.x > an.z ? vW.zy : vW.xy; gr = texture2D(grunge, gp * .055).rgb * .6 + texture2D(grunge, gp * .23).rgb * .4;
        if (vMapUv.x > .001) { float m = texture2D(map, vMapUv).r; if (m < .35) discard; diffuseColor.rgb *= m; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMat.x + (gr.g - .5) * .34 + (gr.r - .5) * .16 * vMat.y, .08, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y; diffuseColor.rgb *= .82 + gr.g * .34;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vColor.rgb * vMat.z * 8. * power;')
      .replace('#include <lights_fragment_begin>', noDir)
      .replace('#include <lights_fragment_maps>', `float shade = 1.; ${sunShade}
        irradiance = vBake * PI * mix(.3, 1., shade); float open = clamp(dot(vBake, vec3(.4, .5, .3)) * 3.2 + .12, 0., 1.); radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * open;`);
  };
  mat.customProgramCacheKey = () => 'city'; const root = new THREE.Group(); root.scale.setScalar(info.scale); scene.add(root); root.updateMatrixWorld();
  for (const c of info.chunks) {
    const g = new THREE.BufferGeometry(), n = c.n; let o = c.at; const take = (T, k) => { const a = new T(buf, o, n * k); o += Math.ceil(a.byteLength / 4) * 4; return a; };
    g.setAttribute('position', new THREE.BufferAttribute(take(Int16Array, 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(take(Uint16Array, 2), 2, true)); g.setAttribute('normal', new THREE.BufferAttribute(take(Int8Array, 4), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(take(Uint8Array, 4), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(take(Uint8Array, 4), 4, true)); g.setAttribute('aBake', new THREE.BufferAttribute(take(Uint8Array, 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o, c.i), 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m); const b = g.boundingSphere; m.userData = { x: b.center.x * info.scale, z: b.center.z * info.scale, r: b.radius * info.scale }; mirrorFar.push(m);
  }

  // the board: drawn from distance fields, so copper stays sharp however close the camera gets
  boardMat = new THREE.MeshStandardMaterial({ roughness: .25, metalness: 0, ...fogless });
  boardMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { ma: { value: boardA }, mb: { value: boardB }, ml: { value: light }, grunge: { value: grunge }, pulse: PULSE, power: POWER, refl: { get value() { return mirror?.texture; } }, res: { get value() { return new THREE.Vector2(hdr.width, hdr.height); } } });
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = `uniform sampler2D ma, mb, ml, grunge, refl; uniform float pulse, power; uniform vec2 res; varying vec3 vW; float M_, R_, E_; vec3 gr; vec2 bump;
      float edge(float d){ float w = max(fwidth(d) * .75, .02); return smoothstep(.5 - w, .5 + w, d); }\n` + s.fragmentShader
      .replace('#include <map_fragment>', `vec2 bu = vec2((vW.x + 156.) / 312., (vW.z + 104.) / 208.); vec3 a = texture2D(ma, bu).rgb, b = texture2D(mb, bu).rgb; gr = texture2D(grunge, vW.xz * .035).rgb * .5 + texture2D(grunge, vW.zx * .17).rgb * .5;
        float tr = edge(a.r), au = edge(a.g), sk = edge(a.b), le = edge(b.r), ln = smoothstep(.3, .7, b.b); float rim = clamp(1. - abs(a.r - .5) * 5., 0., 1.);
        vec2 gx = vec2(dFdx(a.r), dFdy(a.r)); vec3 wx = dFdx(vW), wz = dFdy(vW); float det = wx.x * wz.z - wx.z * wz.x; bump = det == 0. ? vec2(0.) : vec2(gx.x * wz.z - gx.y * wx.z, gx.y * wx.x - gx.x * wz.x) / det; bump = clamp(bump * .10, -.35, .35) * (1. - ln * .8);
        vec3 base = mix(vec3(.010, .020, .028), vec3(.016, .048, .060), tr); base = mix(base, vec3(.013, .015, .019), ln * .85); base *= .75 + gr.g * .5; float tire = ln * smoothstep(.45, .7, gr.r) * .5;
        base = mix(base, vec3(.95, .60, .22), au); base = mix(base, vec3(.55, .60, .62) * (.7 + gr.g * .4), sk); diffuseColor.rgb = base; M_ = au; R_ = mix(mix(.20, .34, ln), .24, au) + (gr.g - .5) * .30 + sk * .3 + tire * .2;
        float run = fract(b.g - pulse * .75); float dash = smoothstep(.55, 1., run); float sig = tr * (1. - ln) * pow(smoothstep(.9, 1., fract(b.g * 1. - pulse * .32)), 2.); E_ = le;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(R_, .07, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = M_;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(-bump.x - (gr.r - .5) * .012, 0., -bump.y - (gr.b - .5) * .012, 0.)).xyz);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = (vec3(.05, .72, 1.) * E_ * (2.2 + 9. * dash) + vec3(1., .42, .06) * sig * 3.5) * power;')
      .replace('#include <lights_fragment_begin>', noDir)
      .replace('#include <lights_fragment_maps>', `float shade = 1.; ${sunShade}
        vec3 bk = texture2D(ml, bu).rgb; bk = bk * bk * ${info.boardMax.toFixed(3)}; irradiance = bk * PI * mix(.22, 1., shade); float open = clamp(dot(bk, vec3(.4, .5, .3)) * 3.5 + .15, 0., 1.);
        vec3 ibl = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ); ${TIER ? `vec2 sp = gl_FragCoord.xy / res; sp.y = 1. - sp.y; vec2 o2 = (viewMatrix * vec4(bump.x, 0., bump.y, 0.)).xy * .12 + (gr.rb - .5) * .006; float sm = material.roughness * .012; vec3 rf = vec3(0.); for (int i = 0; i < 5; i++) { float q = float(i) - 2.; rf += min(texture2D(refl, sp + o2 + vec2(q * sm * .35, q * sm)).rgb, vec3(9.)); } radiance += mix(rf / 5., ibl * open, clamp(material.roughness * 1.5 - .25, 0., .8));` : 'radiance += ibl * open;'}`);
  };
  const board = new THREE.Mesh(new THREE.PlaneGeometry(312, 208).rotateX(-Math.PI / 2), boardMat); board.receiveShadow = true; scene.add(board); mirrorOff.push(board);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x1a2a30, roughness: .5, envMapIntensity: .5 }), rim = new THREE.Mesh(new THREE.BoxGeometry(312.6, 1.6, 208.6), rimMat); rim.position.y = -.86; scene.add(rim); mirrorOff.push(rim);

  // the room: one photograph wrapped on simple walls, looked up by direction from where it was taken
  const dm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: true, uniforms: { t: { value: dome } }, vertexShader: 'varying vec3 d; void main(){ d = position - vec3(0., 30., 0.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform sampler2D t; varying vec3 d; void main(){ vec3 n = normalize(d); vec2 u = vec2(.5 + atan(n.x, -n.z) / 6.2831853, acos(clamp(n.y, -1., 1.)) / 3.14159265); vec3 c = textureLod(t, u, 0.).rgb; c = c * c * ${(info.domeMax * 1.7).toFixed(3)}; gl_FragColor = vec4(c, 1.); }` });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1100).rotateX(-Math.PI / 2).translate(0, -13, 0), dm), walls = new THREE.Mesh(new THREE.BoxGeometry(2480, 1600, 1980).translate(0, 200, 0), dm); scene.add(floor, walls); mirrorOff.push(floor);
  for (const [x, z, rz] of [[-215, -430, .33], [225, -430, -.33]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(404, 240), dm); m.position.set(x, 150, z); m.rotation.y = rz; m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); scene.add(m); }

  // cooling fan on the tower
  const [fx, fy, fz, fr] = info.fans[0], rotor = new THREE.Group(); rotor.position.set(fx, fy, fz); const blade = new THREE.MeshPhysicalMaterial({ color: 0x9fb8c8, roughness: .25, transparent: true, opacity: .55, side: THREE.DoubleSide, envMapIntensity: .9 });
  for (let i = 0; i < 9; i++) { const g = new THREE.PlaneGeometry(6.2, fr - 5, 4, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + fr / 2 + 2, x = p.getX(k), sw = (y - 5) * .06; p.setXYZ(k, x * (.55 + y / fr * .55) + Math.sin(sw * 3) * 2.2, y, x * .42 * (1.2 - y / fr * .5)); } g.computeVertexNormals(); const m = new THREE.Mesh(g, blade); m.rotation.z = i / 9 * Math.PI * 2; rotor.add(m); }
  rotor.add(new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 4, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: .35, metalness: .6 }))); const cap = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, 2.2, 3) })); cap.position.z = 2.05; rotor.add(cap); scene.add(rotor);

  for (const o of info.solids) Track.solid(o);
  // light on the course, read back so moving things sit in the same light as the city
  const cv = document.createElement('canvas'); cv.width = 156; cv.height = 104; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(light.image, 0, 0, 156, 104); const px = cx.getImageData(0, 0, 156, 104).data;
  const probe = (x, z, out) => { const i = clamp(Math.round((x + 156) / 2), 0, 155), j = clamp(Math.round((z + 104) / 2), 0, 103), k = (j * 156 + i) * 4, m = info.boardMax / 65025; return out.setRGB(px[k] ** 2 * m, px[k + 1] ** 2 * m, px[k + 2] ** 2 * m); };
  return { root, board, probe, update(dt, t) { PULSE.value = t; rotor.rotation.z -= dt * 13; } };
}
