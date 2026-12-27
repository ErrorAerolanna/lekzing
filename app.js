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
  stayAwake(racing()); if (!useBack || undoing) return; const need = racing() || !$('settings').hidden || !$('tracks').hidden || tuning;
  if (need && !guard) { history.pushState({ game: 1 }, ''); guard = true; } else if (!need && guard) { undoing = true; history.back(); }
}
addEventListener('popstate', () => { guard = false; if (undoing) { undoing = false; syncBack(); return; } if (!$('settings').hidden) closeSettings(); else if (!$('tracks').hidden) closeTracks(); else if (tuning) closeTune(); else if (racing()) pause(); syncBack(); });
if (history.state?.game) history.replaceState(null, '');

function leave() {
  leaving = true; if (racing()) pause(); snd.ctx?.suspend?.(); stayAwake(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); window.close();      // works in an installed game; a browser tab may refuse
  setTimeout(() => { $('sheet').hidden = $('settings').hidden = $('menu').hidden = $('hud').hidden = $('res').hidden = true; $('bye').hidden = false; $('byeT').textContent = framed || !touchy ? 'ปิดแท็บนี้ได้เลย' : apple ? 'ปัดขึ้นเพื่อปิดเกม' : 'กดปุ่มกลับอีกครั้งเพื่อปิดเกม'; state = 'bye'; syncBack(); $('stay').focus({ preventScroll: true }); }, 250);
}
$('stay').onclick = () => { leaving = false; $('bye').hidden = true; toMenu(); };
$('quit').onclick = $('quit2').onclick = $('quit3').onclick = leave;

// ---- settings ------------------------------------------------------------------------------------
const LAPN = [1, 2, 3]; $('lapPick').replaceChildren(...LAPN.map(n => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-label', n + ' รอบ'); b.setAttribute('aria-pressed', n === LAPS); b.onclick = () => { LAPS = n; store.set('laps3', n); for (const o of $('lapPick').children) o.setAttribute('aria-pressed', o === b); }; return b; }));
$('pick').replaceChildren(...CARS.map((c, i) => { const b = document.createElement('button'); b.style.setProperty('--c', '#' + c.glow.toString(16).padStart(6, '0')); b.innerHTML = `<i></i><span>${c.name}</span>`; b.setAttribute('aria-pressed', i === profile.pick); b.onclick = () => { if (i !== profile.pick) choose(i); }; return b; }));
{ const P = $('pick'), by = d => P.scrollBy({ left: d * P.clientWidth * .7, behavior: 'smooth' }), ends = () => { $('pickL').disabled = P.scrollLeft < 4; $('pickR').disabled = P.scrollLeft > P.scrollWidth - P.clientWidth - 4; }; $('pickL').onclick = () => by(-1); $('pickR').onclick = () => by(1); P.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); P.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) P.scrollLeft += e.deltaY; }, { passive: true }); setTimeout(ends, 500); }
function openTracks() { $('trackL').replaceChildren(...TRACKS.map((T, k) => { const b = document.createElement('button'), t = profile.best[bestKey(T)]; b.innerHTML = `<img src="assets/track-${T.id}.webp" alt="" width="320" height="180"><b>${T.name}</b><small>${T.about}</small><em>${t ? `ดีที่สุด ${clockT(t)}` : 'ยังไม่มีสถิติ'} (${LAPS} รอบ)</em>`; b.setAttribute('aria-pressed', k === COURSE.k); b.onclick = () => { closeTracks(); moveTo(k); }; return b; })); $('tracks').hidden = false; syncBack(); $('trackL').children[COURSE.k].focus({ preventScroll: true }); }
function closeTracks() { $('tracks').hidden = true; syncBack(); $('toTrack').focus({ preventScroll: true }); }
$('toTrack').onclick = openTracks; $('trackX').onclick = closeTracks; $('tracks').addEventListener('click', e => { if (e.target === $('tracks')) closeTracks(); });
const onoff = v => v ? 'เปิด' : 'ปิด', SENS = ['น้อย', 'ปกติ', 'มาก']; QN = ['ประหยัด', 'กลาง', 'สูงสุด']; let vib = store.get('vib', true);
let openedBy = null; function openSettings(e) { openedBy = e?.currentTarget; paintSettings(); $('settings').hidden = false; syncBack(); $('done').focus({ preventScroll: true }); }
function closeSettings() { $('settings').hidden = true; syncBack(); openedBy?.focus?.({ preventScroll: true }); }
function paintSettings() {
  $('cam').textContent = CAMS[camMode]; $('snd').textContent = onoff(snd.on); $('mus').textContent = onoff(snd.music); $('qual').textContent = quality < 0 ? 'อัตโนมัติ' : QN[quality]; $('sens').textContent = SENS[sens]; $('vib').textContent = onoff(vib);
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
$('vib').onclick = () => { vib = !vib; store.set('vib', vib); buzz(40); paintSettings(); };
$('full').onclick = () => { if (document.fullscreenElement) { leaving = true; wantFull = false; document.exitFullscreen().finally(() => leaving = false); } else { wantFull = true; enterFull(); } store.set('full', wantFull); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('settings').hidden) { e.stopImmediatePropagation(); closeSettings(); } else if (e.code === 'Escape' && tuning) closeTune(); }, true);

// ---- installing: Android and computers ask by themselves, an iPhone needs the share menu ---------------------
let asked = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; paintSettings(); }); addEventListener('appinstalled', () => { asked = null; paintSettings(); });
$('install').onclick = $('install2').onclick = async () => { if (asked) { asked.prompt(); await asked.userChoice; asked = null; paintSettings(); } else $('tip').hidden = false; }; $('tipOk').onclick = () => $('tip').hidden = true;

// ---- keep a copy on the device, once the game itself has finished loading ------------------------------------
if (hosted && 'serviceWorker' in navigator) (function wait() { if (state === 'load') return setTimeout(wait, 1000); navigator.serviceWorker.register('sw.js').catch(() => {}); })();
paintSettings();
