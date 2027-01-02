// Picture pipeline: HDR frame, wide soft glow, speed smear, shock-wave ripples, film tone curve.
const TIER = (() => { const q = new URLSearchParams(location.search).get('q'), touch = matchMedia('(pointer:coarse)').matches; return q ? +q : store.get('q4', -1) === 0 ? 0 : touch ? 1 : 2; })();   // 0 light, 1 phone, 2 computer
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false;
// A four-tap soft shadow in place of the seventeen-tap one: at this shadow size nobody can tell them apart.
{ renderer.shadowMap.type = THREE.PCFShadowMap; const c = THREE.ShaderChunk.shadowmap_pars_fragment, a = c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'); if (a > 0 && b > a) THREE.ShaderChunk.shadowmap_pars_fragment = c.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
  vec2 tx = shadowMapSize, uv0 = shadowCoord.xy * tx - .5, fr = fract(uv0), b0 = (floor(uv0) + .5) / tx, px = 1. / tx;
  shadow = mix(mix(texture2DCompare(shadowMap, b0, shadowCoord.z), texture2DCompare(shadowMap, b0 + vec2(px.x, 0.), shadowCoord.z), fr.x), mix(texture2DCompare(shadowMap, b0 + vec2(0., px.y), shadowCoord.z), texture2DCompare(shadowMap, b0 + px, shadowCoord.z), fr.x), fr.y);
` + c.slice(b); }
// A shader stays ready once it has been built: effects come and go all the time, and building one again stops the picture.
const keepShaders = () => { for (const p of renderer.info.programs) if (!p.kept) { p.kept = true; p.usedTimes += 1e6; } };
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .5, 2600); scene.add(camera);

const fsGeo = new THREE.BufferGeometry(); fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsScene = new THREE.Scene(), fsCam = new THREE.Camera(), fsMesh = new THREE.Mesh(fsGeo); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
const pass = (frag, uniforms, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 v;\n' + frag, depthTest: false, depthWrite: false, ...o });
const blit = (mat, target) => { fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); };
const U = v => ({ value: v });

const down = pass(`uniform sampler2D t; uniform vec2 px; uniform float first;
  vec3 s(vec2 o){ vec3 c = min(texture2D(t, v + o * px).rgb, vec3(24.)); if (first > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(1.25, 3.4, l) / (1. + l * .06); } return c; }
  void main(){ vec3 c = s(vec2(0.)) * 4. + s(vec2(-1., -1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.)) + s(vec2(1., 1.)); gl_FragColor = vec4(c / 8., 1.); }`, { t: U(null), px: U(new THREE.Vector2()), first: U(0) });
const up = pass(`uniform sampler2D t; uniform vec2 px; uniform float k;
  vec3 s(float x, float y){ return texture2D(t, v + vec2(x, y) * px).rgb; }
  void main(){ vec3 c = (s(-1., 0.) + s(1., 0.) + s(0., -1.) + s(0., 1.)) * 2. + s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.) + s(0., 0.) * 4.; gl_FragColor = vec4(c / 16. * k, 1.); }`, { t: U(null), px: U(new THREE.Vector2()), k: U(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const film = pass(`uniform sampler2D t, glow; uniform float speed, time, sat, flash, hurt, aspect, exposure, desat, vig; uniform vec4 w0, w1; uniform vec3 tint; uniform vec2 focus;
  // the picture's own curve: bright things keep their warmth, shade keeps its colour
  vec3 agx(vec3 c);
  float crv(float x){ return x * (2.2 * x + .06) / (x * (2.1 * x + .62) + .16); }
  vec3 agx(vec3 c){ c = max(c, vec3(0.)); float l = dot(c, vec3(.25, .65, .1)); vec3 a = vec3(crv(c.r), crv(c.g), crv(c.b)); c = clamp(mix(c / max(l, 1e-4) * crv(l), a, .7), 0., 1.); l = dot(c, vec3(.2126, .7152, .0722)); c = l + (.42 + sat * .42) * (c - l); return pow(clamp(c, 0., 1.), vec3(.4545)); }
  vec2 wave(vec2 p, vec4 w){ vec2 d = (p - w.xy) * vec2(aspect, 1.); float r = length(d), e = (r - w.z) / .05; return w.w * exp(-e * e) * d / max(r, .001) * vec2(1. / aspect, 1.) * .05; }
  void main(){
    vec2 p = v; p -= wave(p, w0) + wave(p, w1); vec2 dir = p - focus; float r = length(dir * vec2(aspect, 1.)); vec3 c = vec3(0.); float a = speed * smoothstep(.3, 1.1, r) * .034;
    float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    if (a > .0006) { for (int i = 0; i < 7; i++) c += texture2D(t, p - dir * a * (float(i) + j) / 1.0 * .5).rgb; c /= 7.; } else c = texture2D(t, p).rgb;
    float cm = .7 * (1. - smoothstep(.0, .012, a)), ca = (.0009 + speed * .0011) * r; c.r = mix(c.r, texture2D(t, p - dir * ca * 1.6 - dir * a * .5).r, cm); c.b = mix(c.b, texture2D(t, p + dir * ca * 1.6 - dir * a * .5).b, cm);
    vec3 g = texture2D(glow, p).rgb; c = min(c, vec3(14.)) + g * .13 + flash * tint; c *= exposure; c *= 1. - vig * smoothstep(.35, 1.15, r);
    float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(c, vec3(l) * vec3(.75, .9, 1.2), desat); c = agx(c);
    c = mix(c, c * vec3(1.03, 1., .97) + vec3(-.004, .0, .012) * (1. - c), 1.); c = mix(c, vec3(.75, .02, .0), min(hurt, 1.) * smoothstep(.34, 1.05, r) * .82); c += (j - .5) * .008;
    gl_FragColor = vec4(c, 1.); }`, { t: U(null), glow: U(null), speed: U(0), time: U(0), sat: U(1.5), flash: U(0), hurt: U(0), desat: U(0), vig: U(.5), aspect: U(1), exposure: U(1.6), w0: U(new THREE.Vector4(0, 0, 0, 0)), w1: U(new THREE.Vector4(0, 0, 0, 0)), tint: U(new THREE.Color(1, 1, 1)), focus: U(new THREE.Vector2(.5, .5)) });

// How much the picture may cost. Each quality has a ceiling on pixels; EASE says what to give up, step by step, when this machine cannot keep up.
let hdr, chain = [], dpr = 1, view = [1, 1], quality = store.get('q4', -1), easeAt = 0;
const CEIL = q => q < 0 ? (TIER === 2 ? 1.6 : .95) : [.55, 1.15, 2.1][q], SHARP = q => q === 0 ? .75 : q === 1 ? 1.25 : q === 2 ? 2 : TIER === 2 ? 1.5 : 1.35;
const EASE = [[1, 4, 1], [.9, 4, .95], [.86, 2, .85], [.76, 2, .75], [.66, 2, .65], [.56, 0, .55]];           // [sharpness, edge samples, how far plants reach]
const setQ = () => { dpr = Math.min(devicePixelRatio || 1, SHARP(quality), Math.sqrt(CEIL(quality) * 1e6 / Math.max(1, innerWidth * innerHeight))) * EASE[easeAt][0]; };
function resize() {
  view = [innerWidth, innerHeight]; renderer.setPixelRatio(dpr); renderer.setSize(view[0], view[1], false); camera.aspect = view[0] / view[1]; film.uniforms.aspect.value = camera.aspect;
  const w = Math.round(view[0] * dpr), h = Math.round(view[1] * dpr); hdr?.dispose(); chain.forEach(c => c.dispose()); const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  hdr = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: TIER ? EASE[easeAt][1] : 0 }); chain = []; for (let i = 1; i <= 6; i++) chain.push(new THREE.WebGLRenderTarget(Math.max(2, w >> i), Math.max(2, h >> i), o));
}
let still = false; function renderFrame() {
  if (still) return;
  renderer.info.reset();
  renderer.setRenderTarget(hdr); renderer.clear(); renderer.render(scene, camera); keepShaders(); const n = TIER === 2 ? 6 : 4;
  let src = hdr; for (let i = 0; i < n; i++) { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; blit(down, chain[i]); src = chain[i]; }
  renderer.autoClear = false; for (let i = n - 1; i > 0; i--) { up.uniforms.t.value = chain[i].texture; up.uniforms.px.value.set(1 / chain[i].width, 1 / chain[i].height); up.uniforms.k.value = .95; blit(up, chain[i - 1]); } renderer.autoClear = true;
  film.uniforms.t.value = hdr.texture; film.uniforms.glow.value = chain[0].texture; blit(film, null);
}
