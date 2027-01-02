/* Bruitages générés, aucun fichier (sauf la musique et la voix des créatures : son/). Tout est calculé à l'avance (OfflineAudioContext, écho compris) puis simplement relu :
   rien de lourd en direct, sinon le son grésille sur téléphone. Rien sous 90 Hz (les petits haut-parleurs vibrent), attaques douces, volume limité. */
let C, out, mout, amb, nappe, sourd = false, mus = null, musId = 0; const MUS = {}, BUF = {}, live = new Set(); export let on = localStorage.gr_snd !== '0', zic = localStorage.gr_mus !== '0';
export function toggle() { on = !on; localStorage.gr_snd = on ? '1' : '0'; if (on) start(); if (out) out.gain.setTargetAtTime(on ? .8 : 0, C.currentTime, .1); return on; }
/* réglage Musique : coupe la musique sans toucher aux bruitages ; la nappe de la grotte remonte alors */
export function toggleMus() { zic = !zic; localStorage.gr_mus = zic ? '1' : '0'; if (C) { mout.gain.setTargetAtTime(zic ? 1 : 0, C.currentTime, .25); souffler(.8); } return zic; }
const souffler = (tc, n = C.currentTime) => nappe?.gain.setTargetAtTime(sourd ? 0 : zic && mus ? .25 : zic && fd ? .6 : 1, n, tc);
export function start() {
  if (C) { if (C.state !== 'running' && !document.hidden) C.resume(); return; } if (!on) return;
  try { C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: .09 }); } catch { return; }  // réserve confortable : pas de coupure quand l'écran travaille
  out = C.createGain(); out.gain.value = .8; const lim = C.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .004; lim.release.value = .2; out.connect(lim); lim.connect(C.destination); mout = C.createGain(); mout.gain.value = zic ? 1 : 0; mout.connect(out);
  if (voulu) themer(); if (fondu) fonder(); prepare(); document.addEventListener('visibilitychange', () => document.hidden ? C.suspend() : on && C.resume());
}
async function prepare() {
  try {
    for (const k of ['clic', 'grogne', 'attaque', 'souffle', 'sos', 'sos-radio']) fetch('son/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => C.decodeAudioData(b)).then(b => BUF[k] = b).catch(() => {});   // voix des créatures
    for (const k in SND) BUF[k] = await render(k, C.sampleRate);
    BUF.amb = await ambience(24000); amb = C.createBufferSource(); amb.buffer = BUF.amb; amb.loop = true; const g = nappe = C.createGain(); g.gain.value = 0; souffler(1.5); amb.connect(g); g.connect(out); amb.start();
  } catch {}
  (function drip() { setTimeout(() => { if (!document.hidden && !sourd) play('drop', .85 + Math.random() * .6, .4 + Math.random() * .6); drip(); }, 1800 + Math.random() * 5200); })();
}
function play(k, rate = 1, vol = 1, dans = 0) { if (!C || !on || !BUF[k] || C.state !== 'running') return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = BUF[k]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(out); s.onended = () => { g.disconnect(); live.delete(s); }; live.add(s); s.start(C.currentTime + dans); }
/* musique (fichier son/<nom>.mp3) : part toujours de sa première note, même si le fichier ou le son arrive en retard (choix de l'utilisateur). La nappe s'efface dessous. */
export const load = k => MUS[k] ||= fetch('son/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => C.decodeAudioData(b)).catch(() => { delete MUS[k]; });
export async function music(k, { vol = .5, fade = 1.5, dur = 0, fin } = {}) {
  if (!C || !on) return; stopMusic(.3); const id = ++musId, t0 = performance.now(), b = await load(k);
  while (id === musId && C.state !== 'running') await new Promise(r => setTimeout(r, 80));
  if (!b || id !== musId || (performance.now() - t0) / 1000 > (dur || b.duration) - 1) return;   // trop tard : le plan est fini
  const s = C.createBufferSource(), g = C.createGain(), n = C.currentTime; s.buffer = b; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + fade); s.connect(g); g.connect(mout); s.start(n); mus = { s, g, vol }; souffler(.8);
  s.onended = () => { g.disconnect(); if (mus?.s === s) { mus = null; souffler(1.5); fin?.(); } };
}
export function stopMusic(sec = 1) { musId++; if (!mus) return; const { s, g } = mus, n = C.currentTime; mus = null; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, sec / 4); s.stop(n + sec * 1.3); souffler(1.5); }
/* thème des menus : repart de sa première note à l'écran-titre, continue d'un menu à l'autre, revient après un temps de silence, s'éteint quand la partie ou l'intro commence */
let voulu = false, tour = 0;
function themer() { const id = ++tour; music('intro', { vol: .4, fade: .05, dur: Infinity, fin: () => setTimeout(() => voulu && id === tour && themer(), 3000) }); }
/* fond de la partie (son/grotte.mp3, très ténu) : en boucle tant que le plateau est affiché, s'efface quand une créature se fait entendre */
let fondu = false, fd = null;
async function fonder() {
  const b = await load('grotte'); if (!b || !fondu || fd || !C) return;
  const s = C.createBufferSource(), g = C.createGain(), n = C.currentTime; s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, n); g.gain.setTargetAtTime(FOND, n, 2.5); s.connect(g); g.connect(mout); s.start(n); fd = { s, g }; souffler(2);
}
const FOND = .8;
export function fond(oui) { if (oui === fondu) return; fondu = oui; if (!C) return; if (oui) fonder(); else if (fd) { const { s, g } = fd, n = C.currentTime; fd = null; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .4); s.stop(n + 2.5); souffler(1.5); } }
const creux = (sec = 4) => { if (fd) { const n = C.currentTime, p = fd.g.gain; p.cancelScheduledValues(n); p.setTargetAtTime(FOND * .25, n, .25); p.setTargetAtTime(FOND, n + sec, 1.2); } };
export function theme(oui) { if (oui) fond(false); if (oui === voulu) return; voulu = oui; if (oui) themer(); else { tour++; stopMusic(1.6); } }
/* silence complet : ni nappe ni gouttes */
export function muet(b) { sourd = b; if (C) souffler(b ? .08 : 1); }
export const locked = () => !!C && on && C.state !== 'running';
/* attend qu'un son soit fabriqué */
export async function ready(k) { while (C && on && !BUF[k]) await new Promise(r => setTimeout(r, 40)); }
/* coupe les sons en cours (introduction passée) */
export function hush() { for (const s of live) try { s.stop(); } catch {} live.clear(); stopMusic(.5); }

/* ---- fabrication ---- */
function room(O, len, low) { const n = O.sampleRate * len | 0, b = O.createBuffer(2, n, O.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * low; d[i] = y * Math.pow(1 - i / n, 3) * Math.min(1, i / 300); } } const v = O.createConvolver(); v.buffer = b; return v; }
function bus(O, wet, len = 2) { const i = O.createGain(), h = O.createBiquadFilter(), h2 = O.createBiquadFilter(), w = O.createGain(), r = room(O, len, .3); h.type = h2.type = 'highpass'; h.frequency.value = h2.frequency.value = 95; w.gain.value = wet; i.connect(h); h.connect(h2); h2.connect(O.destination); h2.connect(r); r.connect(w); w.connect(O.destination); return i; }
function tone(O, B, f, g, d, type = 'sine', to, a = .012, t = 0) { const o = O.createOscillator(), v = O.createGain(), l = O.createBiquadFilter(); t += .01; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); l.type = 'lowpass'; l.frequency.value = Math.min(5000, f * 5); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setTargetAtTime(0, t + a, d / 5); o.connect(l); l.connect(v); v.connect(B); o.start(t); o.stop(t + d * 1.6 + a); }
function air(O, B, g, d, f, q = 1, to, t = 0, type = 'bandpass', a = .012) { t += .01; const n = O.sampleRate * d * 1.5 | 0, b = O.createBuffer(1, n, O.sampleRate), x = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .45; x[i] = y * 1.6; } const s = O.createBufferSource(), l = O.createBiquadFilter(), v = O.createGain(); s.buffer = b; l.type = type; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d); l.Q.value = q; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setTargetAtTime(0, t + a, d / 4); s.connect(l); l.connect(v); v.connect(B); s.start(t); }
// nom : [durée, volume maximal, écho, recette]
const SND = {
  key: [.12, .05, 0, (t, a) => a(.6, .02, 2300, 1.4, 0, 0, 'bandpass', .002)], hit: [3.4, .42, .7, (t, a) => { t(110, .5, 1.1, 'triangle', 98, .008); t(147, .16, 1.6, 'triangle', 139, .02); t(208, .07, 1.8, 'triangle', 196, .05); a(.5, .3, 260, .7, 110, 0, 'lowpass', .006); }],
  tap: [.35, .1, .15, (t, a) => t(520, .1, .07, 'sine', 680)], drop: [1.8, .07, .9, t => t(1100, .1, .14, 'sine', 1600)],
  step: [.8, .16, .25, (t, a) => { a(.5, .09, 420, 1); a(.4, .08, 340, 1, 0, .15); }], turn: [1.8, .16, .4, t => { t(392, .1, .5); t(587, .08, .8, 'sine', 0, .012, .12); }],
  stone: [1.6, .4, .4, (t, a) => { a(1, .45, 420, .6, 130, 0, 'lowpass'); t(140, .4, .3, 'sine', 95); }], dice: [1, .2, .25, (t, a) => { for (let i = 0; i < 6; i++) a(.4, .045, 1500 + Math.random() * 900, 2.5, 0, i * .075, 'bandpass', .004); }],
  good: [1.8, .2, .4, t => { t(523, .1, .5); t(784, .08, .7, 'sine', 0, .012, .1); }], bad: [1.4, .22, .35, t => { t(196, .14, .5, 'triangle', 150); t(233, .08, .6, 'triangle', 178, .012, .07); }],
  hurt: [1.2, .34, .35, (t, a) => { t(210, .3, .28, 'triangle', 105); a(.3, .16, 600, .8); }], card: [2.4, .24, .5, (t, a) => { a(.3, .35, 700, .7, 1900, 0, 'bandpass', .08); t(147, .22, 1.3, 'triangle', 139, .03, .15); }],
  rumble: [3, .45, .45, (t, a) => { a(1, 1.6, 300, .5, 120, 0, 'lowpass', .12); a(.35, .5, 700, .7, 260, .25); }], water: [2.6, .28, .5, (t, a) => { a(.5, 1.4, 420, .8, 1100, 0, 'bandpass', .25); for (let i = 0; i < 5; i++) t(380 + i * 90, .06, .12, 'sine', 700 + i * 90, .012, .3 + i * .17); }],
  gas: [2.6, .16, .4, (t, a) => a(.5, 1.6, 1700, .7, 1000, 0, 'bandpass', .3)],
  boom: [2.8, .55, .5, (t, a) => { a(1, 1.1, 1000, .5, 130, 0, 'lowpass', .006); t(170, .5, .6, 'sine', 96); }], win: [3.6, .3, .5, t => [392, 494, 587, 784].forEach((f, i) => t(f, .1, 1.4, 'sine', 0, .02, i * .16))], lose: [4, .3, .5, t => [294, 277, 220, 147].forEach((f, i) => t(f, .14, 1.6, 'triangle', 0, .03, i * .3))],
  glisse: [.6, .13, .1, (t, a) => { a(.55, .26, 1300, .7, 2600, 0, 'bandpass', .08); a(.3, .07, 520, .9, 260, .2, 'lowpass', .006); }],   // une carte qui glisse puis se pose
};
function trim(b, peak) { let m = 0; for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) m = Math.max(m, Math.abs(v)); const n = b.length, e = Math.min(n, b.sampleRate * .15 | 0); for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= peak / (m || 1) * Math.min(1, (n - 1 - i) / e); } return b; }
export async function render(k, rate) { const [d, peak, wet, f] = SND[k], O = new OfflineAudioContext(2, d * rate | 0, rate), B = bus(O, wet, Math.min(2, d)); f((...p) => tone(O, B, ...p), (...p) => air(O, B, ...p), O, B); return trim(await O.startRendering(), peak); }
/* nappe : souffle sourd et bourdon, bouclée sans raccord audible (fin fondue dans le début) */
export async function ambience(rate, L = 20, X = 3) {
  const O = new OfflineAudioContext(2, (L + X) * rate, rate), B = bus(O, .35, 2.5);
  for (const [f, g, p] of [[98, .3, .1], [98.45, .22, .05], [146.8, .13, .15], [196, .06, .1]]) { const o = O.createOscillator(), a = O.createGain(), l = O.createOscillator(), m = O.createGain(); o.frequency.value = f; a.gain.value = g; l.frequency.value = p; m.gain.value = g * .5; l.connect(m); m.connect(a.gain); o.connect(a); a.connect(B); o.start(); l.start(); }
  const n = (L + X) * rate, w = O.createBuffer(2, n, rate); for (let c = 0; c < 2; c++) { const d = w.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .04; d[i] = y * (1 + .5 * Math.sin(i / rate * .63 + c)); } } const s = O.createBufferSource(), l = O.createBiquadFilter(); s.buffer = w; l.type = 'lowpass'; l.frequency.value = 420; s.connect(l); l.connect(B); s.start();
  const r = await O.startRendering(), b = new AudioBuffer({ length: L * rate, numberOfChannels: 2, sampleRate: rate }); let m = 0;
  for (let c = 0; c < 2; c++) { const a = r.getChannelData(c), d = b.getChannelData(c); for (let i = 0; i < d.length; i++) { const k = i / (X * rate); d[i] = k < 1 ? a[i] * Math.sin(k * Math.PI / 2) + a[i + L * rate] * Math.cos(k * Math.PI / 2) : a[i]; m = Math.max(m, Math.abs(d[i])); } }
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= .13 / m; } return b;
}
export const names = Object.keys(SND);
export const sfx = Object.fromEntries(names.map(k => [k, () => play(k, k === 'step' || k === 'dice' || k === 'key' ? .93 + Math.random() * .14 : 1)]));
/* créatures (fichiers son/, rauques et secs) ; sur le plateau : claquements puis souffle, ou grondement, 1,6 s après le signal (la gueule s'ouvre à ce moment, scene.js) ;
   attaque plein écran : grondement sourd sur l'ombre, puis l'attaque quand le visage surgit (style.css, 38 % de 2,3 s) */
export const cry = (v = .6) => { creux(); const r = .94 + Math.random() * .1; v *= .8 + Math.random() * .2; Math.random() < .5 ? play('clic', r, v) : play('grogne', r, v, 1.6); };
sfx.signal = () => play('sos-radio', 1, 1.1); sfx.rumble = (v = 1) => play('rumble', 1, v); sfx.coups = () => play('sos', 1, .9); sfx.souffle = () => play('souffle', 1, .9); sfx.attaque = () => play('attaque', 1, 1.7);   // introduction : le même S.O.S. en claquements de créature, dans la radio puis à nu
sfx.horror = () => play('grogne', .9 + Math.random() * .1, .7);
let dernier = 0;
export const glisse = s => { const n = performance.now(); if (n - dernier < 90) return; dernier = n; play('glisse', (s > 0 ? 1 : .86) * (.95 + Math.random() * .1), 1); };
export const attack = () => { play('grogne', .8, .35); play('attaque', 1, 1.7, .88); };
export const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
