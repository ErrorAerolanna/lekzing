// The screens outside a race: the title, the main menu, the car picker and the race setup.
// Cars stand here as finished pictures (assets/show-*): bg is the workbench with the car's shadow and reflection, fg the car alone,
// so a car can slide with the finger and nothing in 3D has to run. A car the player has painted or upgraded is photographed in 3D once.
window.Lobby = (() => {
  const box = $('lobby'), N = CARS.length, ABOUT = { vayu: 'ดาบลมคู่ ต่อกันเป็นดาบสองคม', asani: 'ซามูไรสายฟ้า ปืนรางคู่บนไหล่', plerng: 'มังกรนักสู้ ดาบเพลิงกับหมัดระเบิด', sila: 'ยักษ์เกราะหนา ค้อนทลายพื้น', hemant: 'พลซุ่มยิงน้ำแข็ง ไรเฟิลธนูผลึก', ngao: 'นินจาค้างคาว เคียวโซ่หนาม', payak: 'เสือกรงเล็บเหล็ก พุ่งตะปบทีเผลอ', kwang: 'ด้วงเขาใหญ่ ขวิดทุกคันที่ขวาง', naga: 'นาคเกล็ดมรกต เจ้าแห่งสายน้ำ', paksa: 'นกทองปีกกาง เหินข้ามทุกหลุม', daohang: 'นักเดินทางอวกาศ เรียกดาวตกใส่คู่แข่ง', chang: 'ช่างซ่อมตัวยักษ์ พังแล้วซ่อมเองได้', takatan: 'ใบมีดเขียวคู่ เร็วแต่เกราะบาง', kwad: 'ขนมหวานแสนซน เด้งได้ทั้งสนาม', tao: 'กระดองหินหนาที่สุดในอู่', tuk: 'ตุ๊กตุ๊กเจ้าถิ่น มุดได้ทุกซอย', sib: 'สิบล้อแต่งไฟ หนักแน่นชนไม่ล้ม', itim: 'รถไอติมใจดี แต่สกู๊ปหนักมาก', tak: 'รถตักพลังช้าง กวาดเรียบทั้งเลน', tub: 'ปีกแก้วเหลือบแสง บินปร๋อ', kob: 'กบขายาว กระโดดทับคู่แข่ง', wan: 'วาฬอ่างน้ำ ตัวใหญ่ใจเย็น', lan: 'รถสังกะสีไขลาน รุ่นเก๋าแต่ไว', khang: 'ลูกข่างยักษ์ ยิ่งหมุนยิ่งแรง', phlu: 'มัดพลุติดล้อ เร็วที่สุดในอู่', ding: 'กล่องของเล่น เปิดมาเจอหมัด' };
  const WIDE = 1320, GAP = 1.06, hex = c => '#' + c.glow.toString(16).padStart(6, '0'), tap = () => beep(900, 500, .05, .07, 'square'), whoosh = () => beep(160, 620, .2, .07, 'sawtooth'), thud = () => beep(150, 45, .28, .3, 'sine');
  let at = 'title', cur = profile.pick, robot = false, K = 1, W = 844, track = -1, drag = null;
  const make = (tag, cls, into, n) => Array.from({ length: n }, () => { const e = document.createElement(tag); e.className = cls; into.append(e); return e; });

  // ---- the screen is laid out at one size and scaled to the phone, so nothing wraps differently from phone to phone
  function fit() { const w = innerWidth, h = innerHeight, tall = h > w; box.classList.toggle('tall', tall); const H = tall ? Math.max(690, 390 * h / w) : clamp(780 * h / w, 390, 470); K = h / H; if (tall) K = Math.min(w / 390, h / 690); W = w / K; box.style.cssText += `;width:${W}px;height:${h / K}px;transform:scale(${K});--k:${K}`; if (at !== 'title') slide(0); }

  // ---- pictures
  const shots = {}, kept = new Map(), key = (i, bot) => CARS[i].id + (bot ? '_bot' : ''), file = (i, l, bot = robot) => `assets/show-${bot ? 'bot' : 'car'}-${CARS[i].id}-${l}.webp`, face = (i, bot = robot) => shots[key(i, bot)] || file(i, 'fg', bot);
  const fetchPic = src => { let m = kept.get(src); if (m) kept.delete(src); else { m = new Image(); m.src = src; m.decode().then(() => m.ok = true, () => kept.delete(src)); } kept.set(src, m); if (kept.size > 22) kept.delete(kept.keys().next().value); return m; };      // the newest stay unpacked, older ones make room
  const near = () => { for (const d of [0, 1, -1, 2, -2]) { const i = cur + d; if (i >= 0 && i < N) { fetchPic(face(i)); fetchPic(file(i, 'bg')); } } fetchPic(face(cur, !robot)); fetchPic(file(cur, 'bg', !robot)); };
  const plates = make('div', 'full', $('lkPlates'), 2), cars = make('img', 'full', $('lkCars'), 3); let front = 0, want = ''; for (const c of cars) c.alt = '';
  function plate() { const src = want = file(cur, 'bg'); if (plates[front].dataset.u === src) return; const m = fetchPic(src), show = () => { if (want !== src || plates[front].dataset.u === src) return; front ^= 1; const p = plates[front]; p.style.backgroundImage = `url(${src})`; p.dataset.u = src; p.classList.add('on'); plates[front ^ 1].classList.remove('on'); }; m.ok ? show() : m.decode().then(show, () => {}); }
  // until a picture has arrived its small copy, already on the phone, stands in its place
  function put(m, i) { const src = m.dataset.i = i < 0 || i >= N ? '' : face(i); if (!src) { m.removeAttribute('src'); return; } const big = fetchPic(src); if (big.ok) m.src = src; else { m.src = robot ? src : carImg(CARS[i]); big.decode().then(() => { if (m.dataset.i === src) m.src = src; }, () => {}); } }
  function slide(dx, t = 0) { const step = Math.max(W * .62, 390); cars.forEach((m, k) => { const x = (k - 1) * step + dx, a = Math.min(1, Math.abs(x) / step); m.style.transition = t ? `transform ${t}s cubic-bezier(.16,1,.3,1),opacity ${t}s` : 'none'; m.style.transform = `translate3d(${x}px,0,0) scale(${1 - a * .2})`; m.style.opacity = m.dataset.i && (at === 'pick' || k === 1) ? 1 - a : 0; }); return step; }

  // ---- the car that is being looked at
  function stand(d = 0) {
    const c = CARS[cur], S = STAT[c.id]; box.style.setProperty('--c', hex(c)); box.style.setProperty('--d', d || 1); plate(); cars.forEach((m, k) => put(m, cur + k - 1)); cars[1].alt = (robot ? 'หุ่น' : 'รถ') + c.name; if (!d) slide(0); near();
    $('lkName').textContent = c.name; $('lkMineN').textContent = CARS[profile.pick].name; $('lkName').classList.toggle('long', c.name.length > 11); $('lkAbout').textContent = ABOUT[c.id] || ''; [(S[0] - .965) / .058, (S[1] - .8) / .36, (S[2] - .72) / .6].forEach((v, i) => $('lkStat').querySelectorAll('i')[i].style.width = clamp(v, .08, 1) * 100 + '%');
    $('lkArms').innerHTML = [['M24 2l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 17l15-1z', 'ท่าไม้ตาย', ULTS[c.id].n], [TRICKS[c.id].i, 'ท่าประจำคัน', TRICKS[c.id].n], ...[['F', 'ยิงหน้า'], ['B', 'วางหลัง'], ['S', 'ใช้กับตัวเอง']].map(([k, n]) => [ARMS[c.id][k].i, n, ARMS[c.id][k].n])].map(([i, k, n]) => `<li><span><small>${k}</small>${n}</span><u><svg viewBox="0 0 48 48" aria-hidden="true"><path fill-rule="evenodd" d="${i}"/></svg></u></li>`).join('');
    if (d) for (const e of [$('lkInfo'), $('lkArms')]) { e.classList.remove('swap'); void e.offsetWidth; e.classList.add('swap'); }
    const mine = cur === profile.pick, T = $('lkThumbs').children; $('lkUse').textContent = mine ? 'ใช้อยู่' : 'ใช้คันนี้'; $('lkUse').classList.toggle('now', mine); $('lkPrev').disabled = !cur; $('lkNext').disabled = cur === N - 1; $('lkForm').setAttribute('aria-pressed', robot); $('lkForm').lastChild.textContent = robot ? 'ดูร่างรถ' : 'ดูร่างหุ่น';
    for (let i = 0; i < T.length; i++) T[i].setAttribute('aria-current', i === cur); if (at === 'pick') { seen(cur); $('lkThumbs').scrollTo({ left: T[cur].offsetLeft - $('lkThumbs').clientWidth / 2 + 43, behavior: d && !calm ? 'smooth' : 'auto' }); }
  }
  const seen = i => { if (!freshCar(CARS[i])) return; profile.seen['c_' + CARS[i].id] = 1; save(); setTimeout(() => $('lkThumbs').children[i]?.querySelector('em')?.remove(), 900); news(); };
  const news = () => { const n = CARS.filter(freshCar).length, t = TRACKS.filter(freshTrack).length; $('lkNew').textContent = n || ''; $('lkNewT').textContent = t ? `สนามใหม่ ${t}` : ''; };
  function turn(d, dx = 0) { if (cur + d < 0 || cur + d >= N) { slide(0, .35); return; } look(cur + d, d, dx); }
  function look(i, d = Math.sign(i - cur), dx = 0) { if (i === cur) return; tap(); cur = i; stand(d); const s = slide(0); slide(dx + d * s); void cars[1].offsetWidth; slide(0, .42); }

  // ---- going from screen to screen
  function go(s, wipe) {
    const f = () => { const from = at; at = s; box.dataset.s = s; if (s === 'menu') { cur = profile.pick; robot = false; stand(); } if (s === 'pick') { stand(); } if (s === 'setup') setup(from === 'fit'); if (s === 'fit') Fit.open(track); if (from === 'title') $('lkTitle').classList.remove('play'); syncBack(); };
    if (!wipe || calm) return f(); const w = $('lkWipe'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); whoosh(); setTimeout(f, 290);
  }
  const back = () => { if (at === 'fit') { tap(); go('setup'); return true; } if (at !== 'pick' && at !== 'setup') return false; tap(); go('menu'); return true; };
  // called by the game: after a race, and whenever something on show has changed
  function home() { if (at !== 'title') go('menu'); }
  function paint() { news(); if (at === 'menu') { cur = profile.pick; stand(); } }
  function top() {
    const t = tierOf(profile.cups); for (const e of box.querySelectorAll('.lkCoins')) e.textContent = profile.coins.toLocaleString('en'); $('lkTier').textContent = TIERS[t][0]; $('lkCups').textContent = profile.cups; box.style.setProperty('--t', '#' + TIERS[t][2]); const L = jobs(); $('lkDone').textContent = `${L.filter(j => j.paid).length}/${L.length}`;
    $('lkJobs').innerHTML = `<h3>ภารกิจวันนี้<span class="nut">ข้อละ ${REWARD}</span></h3>` + L.map(j => { const J = JOBS[j.k]; return `<p class="${j.paid ? 'ok' : ''}"><span>${J[0]}${j.k === 'combo' ? ' ' + J[1] : ''}</span><b>${j.paid ? 'สำเร็จ' : `${j.n}/${J[1]}`}</b></p>`; }).join(''); const f = profile.foe && CARS.find(c => c.id === profile.foe); if (f) $('lkJobs').insertAdjacentHTML('beforeend', `<p class="foe"><span>คู่แค้น ${f.name} ทำให้แยกร่าง</span><b>${foePay()} น็อต</b></p>`);
  }

  // ---- race setup
  function setup(keep) { if (!keep) track = COURSE.k; paintTracks(); const b = $('lkTracks').children[track]; $('lkTracks').scrollLeft = b.offsetLeft - 28; if (freshTrack(TRACKS[track])) seenT(track); }
  const seenT = k => { profile.seen['t_' + TRACKS[k].id] = 1; save(); news(); };
  function paintTracks() {
    const L = $('lkTracks'); if (!L.children.length) L.replaceChildren(...TRACKS.map((T, k) => { const b = document.createElement('button'); b.innerHTML = `<img src="assets/track-${T.id}.webp" alt="" loading="lazy"><span>${Fit.strip(k)}<b>${T.name}</b>${T.about}<small></small></span>`; b.onclick = () => { tap(); track = k; if (freshTrack(T)) seenT(k); paintTracks(); b.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }; return b; }));
    [...L.children].forEach((b, k) => { const T = TRACKS[k], t = profile.best[bestKey(T)]; b.setAttribute('aria-pressed', k === track); b.querySelector('small').textContent = t ? `ดีที่สุด ${clockT(t)} (${LAPS} รอบ)` : 'ยังไม่มีสถิติ'; b.querySelector('em')?.remove(); if (freshTrack(T)) b.insertAdjacentHTML('beforeend', '<em>ใหม่</em>'); }); $('lkBack').style.backgroundImage = $('fxBack').style.backgroundImage = `url(assets/track-${TRACKS[track].id}.webp)`; Fit.chip(track);
  }
  async function race() { if (!me || moving || $('start').disabled) return; thud(); audioStart(); snd.ctx?.resume?.(); askFull(); const k = track; if (k !== COURSE.k) { await moveTo(k); if (COURSE.k !== k) return; } if (await Guide.before()) start(); }

  // ---- a picture of the player's own car, taken in 3D when it is no longer the one from the factory
  const own = i => { const id = CARS[i].id, m = profile.mod?.[id] || {}, lv = profile.lv[id] || [], P = Object.entries(m.parts || {}).filter(([s, c]) => c && c !== id); return m.main !== undefined || m.trim !== undefined || m.glow !== undefined || m.pat || P.length || lv.some(v => v > 2) ? JSON.stringify([m.main, m.trim, m.glow, m.pat, P, lv.map(v => v > 4 ? 2 : v > 2 ? 1 : 0)]) : ''; };
  const shelf = new Promise((ok, no) => { const r = indexedDB.open('lekzing-shots', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = no; }).catch(() => null), deal = async (mode, f) => { const d = await shelf; if (!d) return; return new Promise(ok => { const q = f(d.transaction('s', mode).objectStore('s')); q.onsuccess = () => ok(q.result); q.onerror = () => ok(); }); };
  async function recall() { for (let i = 0; i < N; i++) { const sig = own(i); if (!sig) continue; const s = await deal('readonly', o => o.get(CARS[i].id)).catch(() => {}); if (s?.sig === sig) { shots[key(i)] = URL.createObjectURL(s.car); shots[key(i, 1)] = URL.createObjectURL(s.bot); } } }
  let set = null; const blank = () => new Promise(r => setTimeout(r, 0));
  function studio() { const s = new THREE.Scene(), L = (c, k, x, y, z) => { const l = new THREE.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); }; s.environment = scene.environment; L(0xffe0b8, 3.2, -7, 13, 8); L(0xfff0d8, 1.5, 2, 14, -3); L(0xbfd4ff, 1.6, 11, 6, -7); L(0xd8e4ff, .9, 9, 4, 10); s.add(new THREE.HemisphereLight(0xbcd0ff, 0x26324e, .9)); const c = new THREE.PerspectiveCamera(2 * Math.atan(18 / 44 * 820 / 1760) * 57.29578, 1760 / 820, 1, 60); c.position.set(0, 5.2, 18.6); c.lookAt(0, 1.4, 0); return { s, c, t: new THREE.WebGLRenderTarget(WIDE, 615, { type: THREE.FloatType, samples: 4 }) }; }
  async function snap(bot) {
    set ||= studio(); const { s, c, t } = set, hold = new THREE.Group(), body = bot ? me.body.robot : me.body.car, g = body.group, home = g.parent, vis = g.visible; s.add(hold); hold.add(g); g.visible = true;
    if (bot) {
      const kind = kinOf(CARS[profile.pick].id), v = V3(), G = body.mesh.geometry, P = G.attributes.position, S = G.attributes.skinIndex; body.stance = { sila: 'guard', plerng: 'raise', hemant: 'bow' }[kind] || 'slashA'; body.snap = 60; for (let i = 0; i < 40; i++) body.pose(.05, { speed: 0, turn: 0, air: 0, drift: 0 }); for (const n in body.by) body.by[n].scale.setScalar(1);
      g.updateMatrixWorld(true); const back = g.matrixWorld.clone().invert(), M = body.bones.map(q => back.clone().multiply(q.matrixWorld)); let low = 9; const feet = [body.bones.indexOf(body.by.foot_L), body.bones.indexOf(body.by.foot_R)]; for (let i = 0; i < P.count; i++) { const q = S.getX(i); if (feet.includes(q)) low = Math.min(low, v.fromBufferAttribute(P, i).applyMatrix4(M[q]).y); }
      const k = 4.15 * (kind === 'sila' ? 1.14 : 1) / 5.2; hold.scale.setScalar(k); hold.rotation.y = -.314; hold.position.set(0, .5 - low * k, 0); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    }
    else { body.rest(); const A = body.kit.g.attributes.aRest, b = new THREE.Box3(), v = V3(); for (let i = 0; i < A.count; i++) b.expandByPoint(v.fromBufferAttribute(A, i)); const z = b.getSize(V3()), m = b.getCenter(V3()), first = profile.pick < 6, k = 1.45 * (first ? 1 : Math.min(1.12, 5.9 / z.z, 3.3 / z.x, 2.9 / z.y)); hold.scale.setScalar(k); hold.rotation.y = .663; hold.position.set(0, .5 - b.min.y * k, 0); if (!first) { const q = V3(m.x, 0, m.z).multiplyScalar(k).applyAxisAngle(V3(0, 1, 0), .663); hold.position.x -= q.x; hold.position.z -= q.z; } }
    const old = renderer.getRenderTarget(), px = new Float32Array(WIDE * 615 * 4), cut = body.mat.userData.u.cutOn.value, cc = renderer.getClearColor(new THREE.Color()).clone(), ca = renderer.getClearAlpha();
    try { body.mat.userData.u.cutOn.value = 0; renderer.setRenderTarget(t); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(s, c); renderer.readRenderTargetPixels(t, 0, 0, WIDE, 615, px); } finally { body.mat.userData.u.cutOn.value = cut; renderer.setRenderTarget(old); renderer.setClearColor(cc, ca); home.add(g); g.visible = vis; hold.removeFromParent(); } await blank();
    const e = document.createElement('canvas'); e.width = WIDE; e.height = 615; const x = e.getContext('2d'), D = x.createImageData(WIDE, 615), o = D.data, film = v => { v = Math.max(0, v); v = v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14); return 255 * Math.min(1, v) ** .4545; };
    for (let r = 0; r < 615; r++) for (let q = 0; q < WIDE; q++) { const a = ((614 - r) * WIDE + q) * 4, b = (r * WIDE + q) * 4, w = px[a + 3]; if (w < .004) continue; const k = .68 / Math.min(1, w); o[b] = film(px[a] * k); o[b + 1] = film(px[a + 1] * k); o[b + 2] = film(px[a + 2] * k); o[b + 3] = Math.min(1, w) * 255; } x.putImageData(D, 0, 0); return new Promise(r => e.toBlob(r, 'image/webp', .9));
  }
  async function shoot() {
    const i = profile.pick, sig = own(i); for (const b of [0, 1]) if (!sig) delete shots[key(i, b)]; if (!sig || !me || me.pick !== i || state !== 'menu') return paint(); const was = await deal('readonly', o => o.get(CARS[i].id)).catch(() => {}); if (was?.sig === sig && shots[key(i)]) return paint();
    try { const car = await snap(0), bot = await snap(1); if (!car || !bot) return; shots[key(i)] = URL.createObjectURL(car); shots[key(i, 1)] = URL.createObjectURL(bot); deal('readwrite', o => o.put({ sig, car, bot }, CARS[i].id)).catch(() => {}); } catch (e) { console.warn('shot', e); } const a = me.form; me.body.to(a); paint();
  }

  // ---- buttons
  $('lkStat').innerHTML = ['ความเร็ว', 'พลังโจมตี', 'เกราะ'].map(n => `<dt>${n}</dt><dd><i></i></dd>`).join('');
  $('lkThumbs').replaceChildren(...CARS.map((c, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', c.name); b.innerHTML = `<img src="${carImg(c)}" alt="" width="440" height="205">${freshCar(c) ? '<em>ใหม่</em>' : ''}`; b.onclick = () => look(i); return b; }));
  $('lkTap').onclick = () => { if ($('lkTap').disabled) return; audioStart(); snd.ctx?.resume?.(); thud(); askFull(); go('menu', true); };
  $('lkToPick').onclick = $('lkMine').onclick = () => { tap(); $('lkJobs').hidden = true; go('pick'); }; $('lkToJobs').onclick = () => { tap(); $('lkJobs').hidden = !$('lkJobs').hidden; }; $('lkRace').onclick = () => { thud(); $('lkJobs').hidden = true; go('setup', true); };
  for (const b of box.querySelectorAll('.lkBack')) b.onclick = back; $('start').onclick = $('fxGo').onclick = race; $('lkFit').onclick = () => { tap(); go('fit'); }; $('lkPrev').onclick = () => turn(-1); $('lkNext').onclick = () => turn(1);
  $('lkForm').onclick = () => { robot = !robot; whoosh(); stand(); if (!calm) cars[1].animate([{ filter: 'brightness(5)', scale: .88 }, { filter: 'brightness(1)', scale: 1 }], { duration: 360, easing: 'cubic-bezier(.2,1.3,.4,1)' }); };
  $('lkUse').onclick = () => { thud(); const i = cur, other = i !== profile.pick; if (other) choose(i).then(shoot); go('menu', true); };
  const P = $('lkPick'); P.addEventListener('pointerdown', e => { if (e.target.closest('button,#lkThumbs')) return; drag = { x: e.clientX, t: performance.now(), d: 0 }; try { P.setPointerCapture(e.pointerId); } catch {} });
  P.addEventListener('pointermove', e => { if (!drag) return; drag.d = (e.clientX - drag.x) / K; slide(drag.d > 0 && !cur || drag.d < 0 && cur === N - 1 ? drag.d * .25 : drag.d); });
  const drop = () => { if (!drag) return; const { d, t } = drag, v = d / Math.max(1, performance.now() - t); drag = null; if (Math.abs(d) > 90 || Math.abs(v) > .35 && Math.abs(d) > 18) turn(d < 0 ? 1 : -1, d); else slide(0, .35); }; for (const n of ['pointerup', 'pointercancel']) P.addEventListener(n, drop);
  addEventListener('keydown', e => { if (state !== 'menu' || tuning || !$('settings').hidden) return; if (e.code === 'Escape') back(); else if (at === 'pick' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) turn(e.code === 'ArrowLeft' ? -1 : 1); else if (at === 'title' && /Enter|Space/.test(e.code) && document.activeElement !== $('lkTap')) $('lkTap').click(); });
  for (const b of $('lapPick').children) b.addEventListener('click', () => { if (at === 'setup') paintTracks(); });
  addEventListener('resize', fit); fit(); stand(); news(); top(); recall().then(() => { if (at !== 'pick') stand(); });
  Promise.all(['bg', 'car', 'bot', 'logo'].map(n => { const m = new Image(); m.src = `assets/title-${n}.webp`; return m.decode().catch(() => {}); })).then(() => $('lkTitle').classList.add('play'));
  return { go, home, back, paint, top, news, shoot, ready() { $('lkTap').disabled = false; shoot(); }, get at() { return at; }, get track() { return at === "setup" ? track : undefined; }, get deep() { return at === 'pick' || at === 'setup' || at === 'fit'; } };
})();
