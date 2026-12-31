/* Sons générés, aucun fichier. Tout est calculé à l'avance (OfflineAudioContext, écho compris) puis simplement relu :
   rien de lourd en direct, sinon le son grésille sur téléphone. Rien sous 90 Hz (les petits haut-parleurs vibrent), attaques douces, volume limité. */
let C, out, amb; const BUF = {}; export let on = localStorage.gr_snd !== '0';
export function toggle() { on = !on; localStorage.gr_snd = on ? '1' : '0'; if (on) start(); if (out) out.gain.setTargetAtTime(on ? .8 : 0, C.currentTime, .1); return on; }
export function start() {
  if (C) { if (C.state !== 'running' && !document.hidden) C.resume(); return; } if (!on) return;
  try { C = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: .09 }); } catch { return; }  // réserve confortable : pas de coupure quand l'écran travaille
  out = C.createGain(); out.gain.value = .8; const lim = C.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .004; lim.release.value = .2; out.connect(lim); lim.connect(C.destination);
  prepare(); document.addEventListener('visibilitychange', () => document.hidden ? C.suspend() : on && C.resume());
}
async function prepare() {
  try {
    for (const k in SND) BUF[k] = await render(k, C.sampleRate);
    BUF.amb = await ambience(24000); amb = C.createBufferSource(); amb.buffer = BUF.amb; amb.loop = true; const g = C.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(1, C.currentTime, 1.5); amb.connect(g); g.connect(out); amb.start();
  } catch {}
  (function drip() { setTimeout(() => { if (!document.hidden) play('drop', .85 + Math.random() * .6, .4 + Math.random() * .6); drip(); }, 1800 + Math.random() * 5200); })();
}
function play(k, rate = 1, vol = 1) { if (!C || !on || !BUF[k] || C.state !== 'running') return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = BUF[k]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(); }

/* ---- fabrication ---- */
function room(O, len, low) { const n = O.sampleRate * len | 0, b = O.createBuffer(2, n, O.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * low; d[i] = y * Math.pow(1 - i / n, 3) * Math.min(1, i / 300); } } const v = O.createConvolver(); v.buffer = b; return v; }
function bus(O, wet, len = 2) { const i = O.createGain(), h = O.createBiquadFilter(), h2 = O.createBiquadFilter(), w = O.createGain(), r = room(O, len, .3); h.type = h2.type = 'highpass'; h.frequency.value = h2.frequency.value = 95; w.gain.value = wet; i.connect(h); h.connect(h2); h2.connect(O.destination); h2.connect(r); r.connect(w); w.connect(O.destination); return i; }
function tone(O, B, f, g, d, type = 'sine', to, a = .012, t = 0) { const o = O.createOscillator(), v = O.createGain(), l = O.createBiquadFilter(); t += .01; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); l.type = 'lowpass'; l.frequency.value = Math.min(5000, f * 5); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setTargetAtTime(0, t + a, d / 5); o.connect(l); l.connect(v); v.connect(B); o.start(t); o.stop(t + d * 1.6 + a); }
function air(O, B, g, d, f, q = 1, to, t = 0, type = 'bandpass', a = .012) { t += .01; const n = O.sampleRate * d * 1.5 | 0, b = O.createBuffer(1, n, O.sampleRate), x = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .45; x[i] = y * 1.6; } const s = O.createBufferSource(), l = O.createBiquadFilter(), v = O.createGain(); s.buffer = b; l.type = type; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d); l.Q.value = q; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.setTargetAtTime(0, t + a, d / 4); s.connect(l); l.connect(v); v.connect(B); s.start(t); }
/* cri d'une horreur, calculé échantillon par échantillon : voix aiguë qui monte, se casse et retombe, râpée par un grondement irrégulier, avec un grain de cailloux */
function shriek(O, B, seed) {
  const R = O.sampleRate, L = 1.35, n = L * R | 0, b = O.createBuffer(1, n, R), d = b.getChannelData(0); let z = seed * 7919 + 13; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647;
  const top = 1450 + rnd() * 500, brk = .5 + rnd() * .25, rasp = 52 + rnd() * 26; let ph = 0, ph2 = 0, gr = 0, w1 = 0, w2 = 0, ns = 0, peb = 0, pf = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, sec = i / R; w1 += (rnd() * 2 - 1 - w1) * .0016; w2 += (rnd() * 2 - 1 - w2) * .02;
    let f = t < .14 ? 620 + (top - 620) * Math.sin(t / .14 * Math.PI / 2) : t < brk ? top * (1 + .05 * Math.sin(sec * 44)) : top * (t < brk + .03 ? 1.22 : Math.pow(.36, (t - brk) / (1 - brk)));
    f *= 1 + w1 * 2.2 + w2 * .12; ph += f / R; ph2 += f * 1.503 / R; gr += rasp * (1 + w1 * 6) / R;
    const p = ph % 1, v = (p < .3 ? p / .3 : 1 - (p - .3) / .7) * 2 - 1, v2 = Math.sin(ph2 * 6.2832), am = .5 + .5 * Math.pow(.5 + .5 * Math.sin(gr * 6.2832), 1.6);
    ns += (rnd() * 2 - 1 - ns) * .5; if (rnd() < 70 / R) { peb = .5 + rnd() * .5; pf = 500 + rnd() * 1100; } peb *= 1 - 95 / R;
    const env = Math.min(1, t / .05) * Math.min(1, (1 - t) / .32), growl = .35 + .65 * Math.max(0, t - brk) / (1 - brk);
    const x = Math.tanh((v * .75 + v2 * .35 + ns * .55) * (1 - .8 * growl * (1 - am)) * 1.5) + Math.sin(sec * pf * 6.2832) * peb * .5; lp += (x - lp) * .55; d[i] = lp * env * env * (3 - 2 * env);
  }
  const s = O.createBufferSource(); s.buffer = b; for (const [f, q, g] of [[1300, 1.1, 1], [2700, 2.2, .75], [620, 1.4, .5]]) { const l = O.createBiquadFilter(), v = O.createGain(); l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; v.gain.value = g; s.connect(l); l.connect(v); v.connect(B); } s.start(.01);
}
// nom : [durée, volume maximal, écho, recette]
const SND = {
  tap: [.35, .1, .15, (t, a) => t(520, .1, .07, 'sine', 680)], drop: [1.8, .07, .9, t => t(1100, .1, .14, 'sine', 1600)],
  step: [.8, .16, .25, (t, a) => { a(.5, .09, 420, 1); a(.4, .08, 340, 1, 0, .15); }], turn: [1.8, .16, .4, t => { t(392, .1, .5); t(587, .08, .8, 'sine', 0, .012, .12); }],
  stone: [1.6, .4, .4, (t, a) => { a(1, .45, 420, .6, 130, 0, 'lowpass'); t(140, .4, .3, 'sine', 95); }], dice: [1, .2, .25, (t, a) => { for (let i = 0; i < 6; i++) a(.4, .045, 1500 + Math.random() * 900, 2.5, 0, i * .075, 'bandpass', .004); }],
  good: [1.8, .2, .4, t => { t(523, .1, .5); t(784, .08, .7, 'sine', 0, .012, .1); }], bad: [1.4, .22, .35, t => { t(196, .14, .5, 'triangle', 150); t(233, .08, .6, 'triangle', 178, .012, .07); }],
  hurt: [1.2, .34, .35, (t, a) => { t(210, .3, .28, 'triangle', 105); a(.3, .16, 600, .8); }], card: [2.4, .24, .5, (t, a) => { a(.3, .35, 700, .7, 1900, 0, 'bandpass', .08); t(147, .22, 1.3, 'triangle', 139, .03, .15); }],
  rumble: [3, .45, .45, (t, a) => { a(1, 1.6, 300, .5, 120, 0, 'lowpass', .12); a(.35, .5, 700, .7, 260, .25); }], water: [2.6, .28, .5, (t, a) => { a(.5, 1.4, 420, .8, 1100, 0, 'bandpass', .25); for (let i = 0; i < 5; i++) t(380 + i * 90, .06, .12, 'sine', 700 + i * 90, .012, .3 + i * .17); }],
  gas: [2.6, .16, .4, (t, a) => a(.5, 1.6, 1700, .7, 1000, 0, 'bandpass', .3)], horror: [3, .3, .6, (t, a) => { t(620, .1, 1.4, 'triangle', 170, .3); t(657, .1, 1.4, 'triangle', 155, .3); a(.2, 1.2, 800, 2.5, 280, 0, 'bandpass', .3); }],
  cry1: [3.4, .3, .8, (t, a, O, B) => shriek(O, B, 1)], cry2: [3.4, .3, .8, (t, a, O, B) => shriek(O, B, 5)], cry3: [3.4, .3, .8, (t, a, O, B) => shriek(O, B, 9)],
  boom: [2.8, .55, .5, (t, a) => { a(1, 1.1, 1000, .5, 130, 0, 'lowpass', .006); t(170, .5, .6, 'sine', 96); }], win: [3.6, .3, .5, t => [392, 494, 587, 784].forEach((f, i) => t(f, .1, 1.4, 'sine', 0, .02, i * .16))], lose: [4, .3, .5, t => [294, 277, 220, 147].forEach((f, i) => t(f, .14, 1.6, 'triangle', 0, .03, i * .3))],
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
export const sfx = Object.fromEntries(names.map(k => [k, () => play(k, k === 'step' || k === 'dice' ? .93 + Math.random() * .14 : 1)]));
/* une créature crie : trois voix, hauteur et volume variables */
export const cry = (v = .6) => play('cry' + (1 + Math.random() * 3 | 0), .88 + Math.random() * .26, v * (.75 + Math.random() * .25));
export const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
