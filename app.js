// The game as an app on the phone: full screen, the back button, settings, leaving, installing.
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const framed = window.top !== window, apple = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, touchy = matchMedia('(pointer:coarse)').matches, hosted = !!document.querySelector('link[rel=manifest]');

// ---- full screen -----------------------------------------------------------------------------
const canFull = document.fullscreenEnabled && !standalone; let wantFull = store.get('full', touchy), leaving = false;
function enterFull() { if (!canFull || !wantFull || document.fullscreenElement) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !leaving && touchy && racing()) pause(); paintSettings(); });   // Android's back button leaves full screen first
let lock = null; async function stayAwake(on) { try { if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); } else if (!on) { await lock?.release(); lock = null; } } catch { lock = null; } }

// ---- the back button: in a race it opens the pause sheet, anywhere else it leaves the game ------------------
// One extra history entry exists only while there is something to go back from; without it the phone closes the game itself.
const racing = () => state === 'race' || state === 'count'; let guard = false, undoing = false; const useBack = !framed && !apple;
function syncBack() {
  stayAwake(racing()); if (!useBack || undoing) return; const need = racing() || !$('settings').hidden;
  if (need && !guard) { history.pushState({ game: 1 }, ''); guard = true; } else if (!need && guard) { undoing = true; history.back(); }
}
addEventListener('popstate', () => { guard = false; if (undoing) { undoing = false; syncBack(); return; } if (!$('settings').hidden) closeSettings(); else if (racing()) pause(); syncBack(); });
if (history.state?.game) history.replaceState(null, '');

function leave() {
  leaving = true; if (racing()) pause(); snd.ctx?.suspend?.(); stayAwake(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); window.close();      // works in an installed game; a browser tab may refuse
  setTimeout(() => { $('sheet').hidden = $('settings').hidden = $('menu').hidden = $('hud').hidden = true; $('bye').hidden = false; $('byeT').textContent = framed || !touchy ? 'ปิดแท็บนี้ได้เลย' : apple ? 'ปัดขึ้นเพื่อปิดเกม' : 'กดปุ่มกลับอีกครั้งเพื่อปิดเกม'; state = 'bye'; syncBack(); $('stay').focus({ preventScroll: true }); }, 250);
}
$('stay').onclick = () => { leaving = false; $('bye').hidden = true; toMenu(); };
$('quit').onclick = $('quit2').onclick = $('quit3').onclick = leave;

// ---- settings ------------------------------------------------------------------------------------
const HELP = ['ขับเอง', 'ช่วยนิดหน่อย', 'ช่วยเต็มที่'], CTL = ['ปุ่มซ้ายขวา', 'ลากนิ้ว', 'เอียงเครื่อง']; let assist = store.get('assist', 2), ctl = store.get('ctl', 0); LAPS = store.get('laps2', 3);
// tilt: how far the right-hand edge of the screen points down, whichever way the phone is held
let tilt = null; function askTilt() { if (ctl === 2 && tilt === null) window.DeviceOrientationEvent?.requestPermission?.().catch(() => {}); }
addEventListener('deviceorientation', e => { if (e.beta === null) return; const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180, x = Math.cos(b) * Math.sin(g), y = Math.sin(b), a = ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360; tilt = Math.asin(clamp(a === 90 ? y : a === 270 ? -y : a === 180 ? -x : x, -1, 1)) * 180 / Math.PI; });
const tiltSteer = () => { const t = tilt || 0, m = Math.abs(t); return Math.sign(t) * clamp((m - 2.5) / [30, 22, 15][sens], 0, 1); };
const LAPN = [3, 5, 10]; $('lapPick').replaceChildren(...LAPN.map(n => { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-label', n + ' รอบ'); b.setAttribute('aria-pressed', n === LAPS); b.onclick = () => { LAPS = n; store.set('laps2', n); for (const o of $('lapPick').children) o.setAttribute('aria-pressed', o === b); }; return b; }));
const onoff = v => v ? 'เปิด' : 'ปิด', SENS = ['น้อย', 'ปกติ', 'มาก']; let sens = store.get('sens', 1), vib = store.get('vib', true); const reach = () => [78, 56, 40][sens];
let openedBy = null; function openSettings(e) { openedBy = e?.currentTarget; paintSettings(); $('settings').hidden = false; syncBack(); $('done').focus({ preventScroll: true }); }
function closeSettings() { $('settings').hidden = true; syncBack(); openedBy?.focus?.({ preventScroll: true }); }
function paintSettings() {
  $('cam').textContent = CAMS[camMode]; $('snd').textContent = onoff(snd.on); $('mus').textContent = onoff(snd.music); $('qual').textContent = quality < 0 ? 'อัตโนมัติ' : QN[quality]; $('sens').textContent = SENS[sens]; $('vib').textContent = onoff(vib);
  $('help').textContent = HELP[assist]; $('ctl').textContent = CTL[ctl]; $('rowCtl').hidden = !touchy; document.body.dataset.ctl = ctl; $('full').textContent = onoff(!!document.fullscreenElement); $('rowFull').hidden = !canFull; $('rowVib').hidden = !navigator.vibrate || !touchy; $('rowSens').hidden = false;
  $('install').hidden = !hosted || standalone || !(asked || apple); $('install2').hidden = $('install').hidden;
}
$('set').onclick = $('set2').onclick = openSettings; $('done').onclick = closeSettings;
$('sens').onclick = () => { sens = (sens + 1) % 3; store.set('sens', sens); paintSettings(); };
$('help').onclick = () => { assist = (assist + 2) % 3; store.set('assist', assist); paintSettings(); };
$('ctl').onclick = () => { ctl = (ctl + 1) % 3; store.set('ctl', ctl); askTilt(); paintSettings(); };
$('vib').onclick = () => { vib = !vib; store.set('vib', vib); buzz(40); paintSettings(); };
$('full').onclick = () => { if (document.fullscreenElement) { leaving = true; wantFull = false; document.exitFullscreen().finally(() => leaving = false); } else { wantFull = true; enterFull(); } store.set('full', wantFull); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('settings').hidden) { e.stopImmediatePropagation(); closeSettings(); } }, true);

// ---- installing: Android and computers ask by themselves, an iPhone needs the share menu ---------------------
let asked = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); asked = e; paintSettings(); }); addEventListener('appinstalled', () => { asked = null; paintSettings(); });
$('install').onclick = $('install2').onclick = async () => { if (asked) { asked.prompt(); await asked.userChoice; asked = null; paintSettings(); } else $('tip').hidden = false; }; $('tipOk').onclick = () => $('tip').hidden = true;

// ---- keep a copy on the device, once the game itself has finished loading ------------------------------------
if (hosted && 'serviceWorker' in navigator) (function wait() { if (state === 'load') return setTimeout(wait, 1000); navigator.serviceWorker.register('sw.js').catch(() => {}); })();
paintSettings();
