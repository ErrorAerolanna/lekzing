// The game as an app on the phone: full screen, the back button, settings, leaving, installing.
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const framed = window.top !== window, apple = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, touchy = matchMedia('(pointer:coarse)').matches, hosted = !!document.querySelector('link[rel=manifest]');

// ---- full screen -----------------------------------------------------------------------------
const canFull = document.fullscreenEnabled && !standalone; let wantFull = store.get('full', touchy), leaving = false;
const askFull = () => enterFull(); function enterFull() { if (!canFull || !wantFull || document.fullscreenElement) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !leaving && touchy && racing()) pause(); paintSettings(); });   // Android's back button leaves full screen first
let lock = null; async function stayAwake(on) { try { if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); } else if (!on) { await lock?.release(); lock = null; } } catch { lock = null; } }

// ---- the back button: in a race it opens the pause sheet, anywhere else it leaves the game ------------------
// One extra history entry exists only while there is something to go back from; without it the phone closes the game itself.
const racing = () => (state === 'race' || state === 'count') && !me?.done; let guard = false, undoing = false; const useBack = !framed && !apple;
function syncBack() {
  stayAwake(racing()); if (!useBack || undoing) return; const need = racing() || !$('settings').hidden || !$('tracks').hidden || !$('cars').hidden || tuning;
  if (need && !guard) { history.pushState({ game: 1 }, ''); guard = true; } else if (!need && guard) { undoing = true; history.back(); }
}
addEventListener('popstate', () => { guard = false; if (undoing) { undoing = false; syncBack(); return; } if (!$('settings').hidden) closeSettings(); else if (!$('tracks').hidden) closeTracks(); else if (!$('cars').hidden) closeCars(); else if (tuning) closeTune(); else if (racing()) pause(); syncBack(); });
if (history.state?.game) history.replaceState(null, '');

function leave() {
  leaving = true; if (racing()) pause(); snd.ctx?.suspend?.(); stayAwake(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); window.close();      // works in an installed game; a browser tab may refuse
  setTimeout(() => { $('sheet').hidden = $('settings').hidden = $('menu').hidden = $('hud').hidden = $('res').hidden = true; $('bye').hidden = false; $('byeT').textContent = framed || !touchy ? 'ปิดแท็บนี้ได้เลย' : apple ? 'ปัดขึ้นเพื่อปิดเกม' : 'กดปุ่มกลับอีกครั้งเพื่อปิดเกม'; state = 'bye'; syncBack(); $('stay').focus({ preventScroll: true }); }, 250);
}
$('stay').onclick = () => { leaving = false; $('bye').hidden = true; toMenu(); };
$('quit').onclick = $('quit2').onclick = $('quit3').onclick = leave;

// ---- settings ------------------------------------------------------------------------------------
const LAPN = [1, 2, 3]; $('lapPick').replaceChildren(...LAPN.map(n => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-label', n + ' รอบ'); b.setAttribute('aria-pressed', n === LAPS); b.onclick = () => { LAPS = n; store.set('laps3', n); for (const o of $('lapPick').children) o.setAttribute('aria-pressed', o === b); }; return b; }));
const LVN = ['ง่าย', 'ปกติ', 'โหด'], paintLv = () => { [...$('lvPick').children].forEach((o, i) => o.setAttribute('aria-pressed', i === DIFF)); $('lvB').textContent = LVN[DIFF]; }; $('lvPick').replaceChildren(...LVN.map((n, i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { setDiff(i); paintLv(); }; return b; })); paintLv(); $('lvB').onclick = () => { setDiff((DIFF + 1) % 3); paintLv(); };
// New cars come first, with a badge until they have been driven once.
const freshCar = c => c.fresh && !profile.seen['c_' + c.id], carImg = c => `assets/car-${c.id}.webp`;
function paintPick() { const c = CARS[profile.pick]; if (freshCar(c)) { profile.seen['c_' + c.id] = 1; save(); } const n = CARS.filter(freshCar).length; $('carImg').src = carImg(c); $('carPick').textContent = c.name; $('carNew').textContent = n ? `รถใหม่ ${n} คัน` : `เลือกรถ ${CARS.length} คัน`; $('toCar').classList.toggle('new', n > 0); }
function openCars() { const L = CARS.map((c, i) => [c, i]).sort((a, b) => (b[0].fresh || 0) - (a[0].fresh || 0) || a[1] - b[1]); $('carsL').replaceChildren(...L.map(([c, i]) => { const b = document.createElement('button'); b.style.setProperty('--c', '#' + c.glow.toString(16).padStart(6, '0')); b.innerHTML = `<img src="${carImg(c)}" alt="" width="320" height="200" loading="lazy"><b>${c.name}</b><small>${TRICKS[c.id].n}</small>${freshCar(c) ? '<em>ใหม่</em>' : ''}`; b.setAttribute('aria-pressed', i === profile.pick); b.onclick = () => { closeCars(); if (i !== profile.pick) choose(i); }; return b; })); $('cars').hidden = false; syncBack(); $('carsL').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); $('cars').scrollTop = 0; }
function closeCars() { $('cars').hidden = true; syncBack(); $('toCar').focus({ preventScroll: true }); }
$('toCar').onclick = openCars; $('carsX').onclick = closeCars; $('cars').addEventListener('click', e => { if (e.target === $('cars')) closeCars(); }); paintPick();
function openTracks() { $('trackL').replaceChildren(...TRACKS.map((T, k) => { const b = document.createElement('button'), t = profile.best[bestKey(T)]; b.innerHTML = `<img src="assets/track-${T.id}.webp" alt="" width="320" height="180"><b>${T.name}</b><small>${T.about}</small><em>${t ? `ดีที่สุด ${clockT(t)}` : 'ยังไม่มีสถิติ'} (${LAPS} รอบ)</em>`; if (freshTrack(T)) b.insertAdjacentHTML('beforeend', '<i>ใหม่</i>'); b.setAttribute('aria-pressed', k === COURSE.k); b.onclick = () => { closeTracks(); moveTo(k); }; return b; })); $('tracks').hidden = false; syncBack(); $('trackL').children[COURSE.k].focus({ preventScroll: true }); }
function closeTracks() { $('tracks').hidden = true; syncBack(); $('toTrack').focus({ preventScroll: true }); }
$('toTrack').onclick = openTracks; $('trackX').onclick = closeTracks; $('tracks').addEventListener('click', e => { if (e.target === $('tracks')) closeTracks(); });
const onoff = v => v ? 'เปิด' : 'ปิด', SENS = ['น้อย', 'ปกติ', 'มาก']; QN = ['ประหยัด', 'กลาง', 'สูงสุด']; let vib = store.get('vib', true);
let openedBy = null; function openSettings(e) { openedBy = e?.currentTarget; paintSettings(); $('settings').hidden = false; syncBack(); $('done').focus({ preventScroll: true }); }
function closeSettings() { $('settings').hidden = true; syncBack(); openedBy?.focus?.({ preventScroll: true }); }
function paintSettings() {
  $('cam').textContent = CAMS[camMode]; $('snd').textContent = onoff(snd.on); $('mus').textContent = onoff(snd.music); $('qual').textContent = quality < 0 ? 'อัตโนมัติ' : QN[quality]; $('sens').textContent = SENS[sens]; $('vib').textContent = onoff(vib); $('songB').textContent = PICKS[songPick][1]; $('fpsB').textContent = onoff(FPS.on);
  $('auto').textContent = onoff(camAuto); $('mirB').textContent = ['ปิด', 'เด้งขึ้นเอง', 'เปิดตลอด'][MIR.mode]; $('shk').textContent = ['ปิด', 'เบา', 'เต็ม'][shakeK]; $('full').textContent = onoff(!!document.fullscreenElement); $('rowFull').hidden = !canFull; $('rowVib').hidden = !navigator.vibrate || !touchy; $('rowSens').hidden = !touchy;
  $('install').hidden = !hosted || standalone || !(asked || apple); $('install2').hidden = $('install').hidden;
}
$('set').onclick = $('set3').onclick = $('set2').onclick = openSettings; $('done').onclick = closeSettings;
$('sens').onclick = () => { sens = (sens + 1) % 3; store.set('sens2', sens); paintSettings(); };
$('auto').onclick = () => { camAuto = !camAuto; store.set('camAuto', camAuto); paintSettings(); };
$('mirB').onclick = () => { MIR.mode = (MIR.mode + 1) % 3; store.set('mirror', MIR.mode); paintSettings(); };
$('shk').onclick = () => { shakeK = (shakeK + 2) % 3; store.set('shake', shakeK); paintSettings(); };
$('cam').onclick = () => { camMode = (camMode + 1) % 3; store.set('cam5', camMode); paintSettings(); };
$('qual').onclick = () => { quality = quality >= 2 ? -1 : quality + 1; store.set('q4', quality); store.set(easeKey(), 0); pickQuality(); paintSettings(); if (state === 'pause') renderFrame(); };
$('snd').onclick = () => { snd.on = !snd.on; store.set('sound', snd.on); if (snd.out) snd.out.gain.value = snd.on ? .85 : 0; paintSettings(); };
$('mus').onclick = () => { snd.music = !snd.music; store.set('music', snd.music); if (snd.mus) snd.mus.gain.value = snd.music ? MUSIC : 0; paintSettings(); };
$('songB').onclick = () => { songPick = (songPick + 1) % PICKS.length; store.set('songPick', songPick); song.try = songPick ? 9 : 0; paintSettings(); };
$('fpsB').onclick = () => { FPS.on = !FPS.on; store.set('fps', FPS.on); fpsShow(); paintSettings(); };
$('vib').onclick = () => { vib = !vib; store.set('vib', vib); buzz(40); paintSettings(); };
$('full').onclick = () => { if (document.fullscreenElement) { leaving = true; wantFull = false; document.exitFullscreen().finally(() => leaving = false); } else { wantFull = true; enterFull(); } store.set('full', wantFull); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('settings').hidden) { e.stopImmediatePropagation(); closeSettings(); } else if (e.code === 'Escape' && tuning) closeTune(); }, true);

// ---- installing: Android and computers ask by themselves, an iPhone needs the share menu ---------------------
let asked = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; paintSettings(); }); addEventListener('appinstalled', () => { asked = null; paintSettings(); });
$('install').onclick = $('install2').onclick = async () => { if (asked) { asked.prompt(); await asked.userChoice; asked = null; paintSettings(); } else $('tip').hidden = false; }; $('tipOk').onclick = () => $('tip').hidden = true;

// ---- keep a copy on the device, once the game itself has finished loading ------------------------------------
if (hosted && 'serviceWorker' in navigator) (function wait() { if (state === 'load') return setTimeout(wait, 1000); navigator.serviceWorker.register('sw.js').then(r => { const look = () => r.update().catch(() => {}); look(); document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); }).catch(() => {}); })();
// A new version swaps itself in while the menu is up, so nobody keeps playing an old one. Never in the middle of a race.
if (hosted && navigator.serviceWorker?.controller) { let due = false; const swap = () => { if (!due) return; if (state === 'menu' && !tuning) location.reload(); else setTimeout(swap, 1500); }; navigator.serviceWorker.addEventListener('controllerchange', () => { due = true; toast('มีรุ่นใหม่ กำลังเปิดให้'); setTimeout(swap, 900); }); navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'who') e.source.postMessage('new'); }); }
paintSettings();
