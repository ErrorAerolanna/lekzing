// Picture pipeline: HDR frame, wide soft glow, speed smear, shock-wave ripples, film tone curve.
const TIER = (() => { const q = new URLSearchParams(location.search).get('q'), touch = matchMedia('(pointer:coarse)').matches; return q ? +q : store.get('q4', -1) === 0 ? 0 : touch ? 1 : 2; })();   // 0 light, 1 phone, 2 computer
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .4, 2600); scene.add(camera);

const fsGeo = new THREE.BufferGeometry(); fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsScene = new THREE.Scene(), fsCam = new THREE.Camera(), fsMesh = new THREE.Mesh(fsGeo); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
const pass = (frag, uniforms, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v;\n' + frag, depthTest: false, depthWrite: false, ...o });
const blit = (mat, target) => { fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); };
const U = v => ({ value: v });

const down = pass(`uniform sampler2D t; uniform vec2 px; uniform float first;
  vec3 s(vec2 o){ vec3 c = min(texture2D(t, v + o * px).rgb, vec3(24.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.85, 2.2, l) / (1. + l * .06); } return c; }
  void main(){ vec3 c = s(vec2(0.)) * 4. + s(vec2(-1., -1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.)) + s(vec2(1., 1.)); gl_FragColor = vec4(c / 8., 1.); }`, { t: U(null), px: U(new THREE.Vector2()), first: U(0) });
const up = pass(`uniform sampler2D t; uniform vec2 px; uniform float k;
  vec3 s(float x, float y){ return texture2D(t, v + vec2(x, y) * px).rgb; }
  void main(){ vec3 c = (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 2. + s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.) + s(0., 0.) * 4.; gl_FragColor = vec4(c / 16. * k, 1.); }`, { t: U(null), px: U(new THREE.Vector2()), k: U(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const film = pass(`uniform sampler2D t, glow; uniform float speed, time, flash, hurt, aspect, exposure, desat, vig; uniform vec4 w0, w1; uniform vec3 tint; uniform vec2 focus;
  // AgX tone curve (Troy Sobotka), polynomial fit by Benjamin Wrensch
  vec3 agx(vec3 c){ const mat3 a = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
    c = a * max(c, vec3(1e-6)); c = clamp((log2(c) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2; c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
    float l = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(1.28)) * 1.02; l = dot(c, vec3(.2126, .7152, .0722)); c = l + 1.32 * (c - l);
    const mat3 b = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116); return clamp(b * c, 0., 1.); }
  vec2 wave(vec2 p, vec4 w){ vec2 d = (p - w.xy) * vec2(aspect, 1.); float r = length(d), e = (r - w.z) / .05; return w.w * exp(-e * e) * d / max(r, .001) * vec2(1. / aspect, 1.) * .05; }
  void main(){
    vec2 p = v; p -= wave(p, w0) + wave(p, w1); vec2 dir = p - focus; float r = length(dir * vec2(aspect, 1.)); vec3 c = vec3(0.); float a = speed * smoothstep(.18, 1.0, r) * .06;
    float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    if (a > .0006) { for (int i = 0; i < 7; i++) c += texture2D(t, p - dir * a * (float(i) + j) / 1.0 * .5).rgb; c /= 7.; } else c = texture2D(t, p).rgb;
    float cm = .7 * (1. - smoothstep(.0, .012, a)), ca = (.0009 + speed * .0011) * r; c.r = mix(c.r, texture2D(t, p - dir * ca * 1.6 - dir * a * .5).r, cm); c.b = mix(c.b, texture2D(t, p + dir * ca * 1.6 - dir * a * .5).b, cm);
    vec3 g = texture2D(glow, p).rgb; c = min(c, vec3(14.)) + g * .13 + flash * tint; c *= exposure; c *= 1. - vig * smoothstep(.35, 1.15, r);
    float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, vec3(l) * vec3(.75, .9, 1.2), desat); c = agx(c);
    c = mix(c, c * vec3(1.03, 1., .97) + vec3(-.004, .0, .012) * (1. - c), 1.); c = mix(c, vec3(.75, .02, .0), hurt * smoothstep(.45, 1.15, r) * .5); c += (j - .5) * .018;
    gl_FragColor = vec4(c, 1.); }`, { t: U(null), glow: U(null), speed: U(0), time: U(0), flash: U(0), hurt: U(0), desat: U(0), vig: U(.5), aspect: U(1), exposure: U(1.6), w0: U(new THREE.Vector4(0, 0, 0, 0)), w1: U(new THREE.Vector4(0, 0, 0, 0)), tint: U(new THREE.Color(1, 1, 1)), focus: U(new THREE.Vector2(.5, .5)) });

let hdr, chain = [], mirror, dpr = Math.min(devicePixelRatio || 1, TIER === 2 ? 1.5 : 1.35), view = [1, 1];
function resize() {
  view = [innerWidth, innerHeight]; renderer.setPixelRatio(dpr); renderer.setSize(view[0], view[1], false); camera.aspect = view[0] / view[1]; film.uniforms.aspect.value = camera.aspect;
  const w = Math.round(view[0] * dpr), h = Math.round(view[1] * dpr); hdr?.dispose(); chain.forEach(c => c.dispose()); mirror?.dispose(); const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  hdr = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: TIER ? 4 : 0 }); chain = []; for (let i = 1; i <= 6; i++) chain.push(new THREE.WebGLRenderTarget(Math.max(2, w >> i), Math.max(2, h >> i), o));
  mirror = new THREE.WebGLRenderTarget(Math.max(2, w >> (TIER === 2 ? 1 : 2)), Math.max(2, h >> (TIER === 2 ? 1 : 2)), { ...o, depthBuffer: true, generateMipmaps: false });
}
// what the polished board reflects: the scene seen from below it
const mirrorCam = new THREE.PerspectiveCamera(), mirrorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.02), flipY = new THREE.Matrix4().makeScale(1, -1, 1); let mirrorEvery = 1, tickN = 0, mirrorFar = [], mirrorOff = [], boardMat = null;
function renderMirror() {
  mirrorCam.projectionMatrix.copy(camera.projectionMatrix); mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); camera.updateMatrixWorld();
  mirrorCam.matrixAutoUpdate = false; mirrorCam.matrixWorldAutoUpdate = false; const p = camera.getWorldPosition(new THREE.Vector3()), d = camera.getWorldDirection(new THREE.Vector3()), u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  mirrorCam.position.set(p.x, -p.y, p.z); mirrorCam.up.set(-u.x, u.y, -u.z).multiplyScalar(1); mirrorCam.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); mirrorCam.updateMatrix(); mirrorCam.matrixWorld.copy(mirrorCam.matrix); mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert();
  if (TIER < 2) mirrorFar.forEach(m => m.visible = Math.hypot(m.userData.x - p.x, m.userData.z - p.z) < m.userData.r + 95); const vis = mirrorOff.map(o => o.visible); mirrorOff.forEach(o => o.visible = false); renderer.clippingPlanes = [mirrorPlane]; const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, mirrorCam); renderer.shadowMap.autoUpdate = auto; renderer.clippingPlanes = []; mirrorOff.forEach((o, i) => o.visible = vis[i]); mirrorFar.forEach(m => m.visible = true);
}
let still = false; function renderFrame() {
  if (still) return;
  renderer.info.reset(); if (TIER && boardMat && tickN++ % mirrorEvery === 0) renderMirror(); if (TIER < 2) mirrorFar.forEach(m => m.visible = Math.hypot(m.userData.x - camera.position.x, m.userData.z - camera.position.z) < m.userData.r + (TIER ? 125 : 90));   // the far side of the city is left out on phones
  renderer.setRenderTarget(hdr); renderer.clear(); renderer.render(scene, camera); const n = TIER === 2 ? 6 : 5;
  let src = hdr; for (let i = 0; i < n; i++) { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; blit(down, chain[i]); src = chain[i]; }
  renderer.autoClear = false; for (let i = n - 1; i > 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.px.value.set(1 / chain[i].width, 1 / chain[i].height); up.uniforms.k.value = .95; blit(up, chain[i - 1]); } renderer.autoClear = true;
  film.uniforms.t.value = hdr.texture; film.uniforms.glow.value = chain[0].texture; blit(film, null);
}
