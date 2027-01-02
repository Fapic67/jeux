/* Plateau en 2D isométrique (canvas, images seulement ; aucune 3D, choix de l'utilisateur). Nord = en haut à droite, est = en bas à droite. Reçoit des états du moteur, n'en modifie aucun.
   Unité = une tuile. Pions et horreur : images statiques, une par pose. */
import { DX, DY, edge } from './engine.js';
import { iso, RISE } from './shape.js';
import { TINT, TYPE_ICON, drawIcon, drawDie } from './icons.js';
import { WHO, LAMP, POSE } from './data.js';
import { ART } from './art.js';

let cv, g, W, H, dpr, dark, dg, st = null, act = -1, ghost = null, slots = [], fl = [], falls = {}, pawns = {}, horrors = {}, tex = {}, dust = [];
let lastCry = -9, onCry = null; let look = [0, 0], want = [0, 0], z = 9, wantZ = 9, off = [0, 0], shake = 0, last = 0, drift = false, onFrame = null, onTap = null, slow = 0, cap = 2;
const PX = 440, HW = .8, HH = .4, haut = () => drift ? H : Math.min(H, Math.max(200, W - off[0] - off[1]) * 1.25), unit = () => haut() * 3.3 / z;   // pixels par tuile ; sur un écran presque carré (pliable ouvert), la largeur libre entre portraits et panneau limite la taille
const open = (s, t) => t.o.map((o, d) => o || s.blasts[edge(t.x, t.y, d)] ? 1 : 0);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function made(k, w, h, f, own) { if (!tex[k] && own) tex[k] = own(); if (!tex[k]) { const c = mk(w, h); f(c.getContext('2d'), w, h); tex[k] = c; } return tex[k]; }

const texKey = t => ['t', t.n, t.x, t.y, t.o.join(''), t.r, t.a, !!t.flooded, !!t.on].join();
function tileTex(t) {
  return made(texKey(t), 1, 1, () => {}, () => iso(t, PX));
}
/* jeton : contour = risque, plein = danger en cours */
function token(ic, on, dice) {
  return made('k' + ic + on + (dice || ''), dice ? 220 : 96, 96, (g, w, h) => {
    const c = TINT[ic] || '#cfe2f0'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, h / 2 - 5);
    const f = g.createLinearGradient(0, 0, w * .6, h); f.addColorStop(0, on ? c : 'rgba(78,46,20,.94)'); f.addColorStop(1, on ? c : 'rgba(20,10,4,.94)'); g.fillStyle = f; g.fill();
    const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, 'rgba(255,255,255,.9)'); b.addColorStop(.4, on ? 'rgba(255,255,255,.35)' : c + '66'); b.addColorStop(1, 'rgba(255,255,255,.45)'); g.lineWidth = 3.5; g.strokeStyle = b; g.stroke();
    drawIcon(g, ic, 48, 48, 52, on ? '#08131b' : c, 2.1); if (dice) dice.forEach((v, i) => drawDie(g, v, 102 + i * 56, 48, 44, on ? '#08131b' : c));
  });
}
const glow = (rgb) => made('g' + rgb, 128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.35, `rgba(${rgb},.34)`); r.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
const rgbOf = h => (typeof h === 'number' ? [h >> 16, h >> 8 & 255, h & 255] : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))).join();

/* ---- personnages (dessin provisoire). Images : pawn-<id>, pawn-<id>-act, pawn-<id>-down, pawn-horror ---- */
function figure(g, w, h, c, pose, ic) {
  const X = w / 2; g.lineJoin = g.lineCap = 'round'; const body = g.createLinearGradient(0, 40, 0, h); body.addColorStop(0, '#4a677e'); body.addColorStop(1, '#101c26');
  const part = (f, fill) => { g.beginPath(); f(); g.fillStyle = fill; g.fill(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(200,232,252,.6)'; g.stroke(); };
  part(() => g.roundRect(X + 8, 92, 36, 54, 11), '#1b2a37');
  part(() => { g.moveTo(X - 20, 146); g.lineTo(X - 27, 232); g.lineTo(X - 4, 232); g.lineTo(X, 172); g.lineTo(X + 6, 232); g.lineTo(X + 29, 232); g.lineTo(X + 20, 146); g.closePath(); }, body);
  part(() => { g.moveTo(X - 31, 94); g.quadraticCurveTo(X, 72, X + 31, 94); g.lineTo(X + 24, 160); g.lineTo(X - 24, 160); g.closePath(); }, body);
  g.fillStyle = c; g.fillRect(X - 25, 140, 50, 7); g.lineWidth = 13; g.strokeStyle = '#2f4657'; g.beginPath();
  if (pose === 'act') { g.moveTo(X - 26, 100); g.lineTo(X - 48, 76); g.lineTo(X - 40, 44); g.moveTo(X + 26, 100); g.lineTo(X + 42, 130); } else { g.moveTo(X - 27, 100); g.lineTo(X - 38, 144); g.moveTo(X + 27, 100); g.lineTo(X + 36, 140); } g.stroke();
  part(() => g.arc(X, 58, 20, 0, 7), '#8199a8'); part(() => { g.arc(X, 52, 25, Math.PI, 0); g.closePath(); }, c); g.fillStyle = '#0a1218'; g.fillRect(X - 29, 50, 58, 7); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(X, 41, 8, 0, 7); g.fill();
  drawIcon(g, ic, X, 118, 30, c, 2.4);
}
const pic = (id, pose) => ART.img['pawn-' + id + (pose ? '-' + pose : '')] || ART.img['pawn-' + id] || made('p' + id + (pose === 'act' ? 'act' : ''), 160, 240, (c, w, h) => figure(c, w, h, WHO[id].c, pose, WHO[id].ic));
const beast = () => ART.img['pawn-horror'] || made('beast', 200, 260, (c, w, h) => {
  const f = c.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#3a151c'); f.addColorStop(1, '#050305'); c.fillStyle = f; c.strokeStyle = 'rgba(255,100,90,.75)'; c.lineWidth = 3; c.beginPath();
  c.moveTo(100, 14); c.bezierCurveTo(132, 22, 134, 62, 126, 84); c.lineTo(168, 116); c.lineTo(190, 196); c.lineTo(160, 160); c.lineTo(146, 140); c.lineTo(142, 190); c.lineTo(160, 250); c.lineTo(126, 236); c.lineTo(102, 206); c.lineTo(76, 238); c.lineTo(38, 250); c.lineTo(58, 190); c.lineTo(54, 140); c.lineTo(38, 164); c.lineTo(10, 200); c.lineTo(32, 116); c.lineTo(74, 84); c.bezierCurveTo(66, 60, 68, 22, 100, 14); c.fill(); c.stroke();
  c.fillStyle = '#ff5a4a'; c.shadowColor = '#ff2a1a'; c.shadowBlur = 16; for (const x of [87, 113]) { c.beginPath(); c.ellipse(x, 52, 5, 8, x < 100 ? .4 : -.4, 0, 7); c.fill(); }
});

/* ---- état ---- */
let partis = [];   // ceux qui viennent de sortir : ils s'effacent dans la lumière
/* place du i-ème pion sur n : au bas de la pente d'un toboggan, sur son bord d'une crevasse, sinon autour du centre */
function place(c, i, n) {
  const t = st.tiles[c.x + ',' + c.y], a = -Math.PI / 4 + i / n * 2 * Math.PI;
  if (t?.a === undefined) { const r = n === 1 ? 0 : n < 4 ? .19 : .24; return [c.x + .05 + Math.cos(a) * r, c.y + .05 + Math.sin(a) * r]; }
  const k = (t.type === 'ledge' && c.lv !== 'f' ? -1 : 1) * .31 + (n > 2 ? (i % 2 - .5) * .17 : 0), q = n > 1 ? (i / (n - 1) - .5) * .34 : 0;   // le long de la flèche, puis en travers
  return [c.x + DX[t.a] * k + Math.abs(DY[t.a]) * q, c.y + DY[t.a] * k + Math.abs(DX[t.a]) * q];
}
export function sync(s, active) {
  st = s; act = active; const at = {}, seen = {}; for (const c of s.cavers) if (!c.dead && !c.sauf && !c.dive) (at[c.x + ',' + c.y] ||= []).push(c);
  for (const k in at) at[k].forEach((c, i, L) => { seen[c.id] = 1; const to = place(c, i, L.length), p = pawns[c.id] ||= { p: [...to] }; Object.assign(p, { to, c, act: p.act || 0 }); });
  for (const id in pawns) if (!seen[id]) { if (s.cavers.some(c => c.id === id && c.sauf)) partis.push({ ...pawns[id], fond: 1, go: 0 }); delete pawns[id]; }
  const hs = {}; for (const h of s.horrors) { hs[h.id] = 1; const to = [h.x - .08, h.y - .08]; (horrors[h.id] ||= { p: [...to], k: 0, kind: (h.id - 1) % 3 }).to = to; } for (const id in horrors) if (!hs[id]) delete horrors[id];
}
export function pose(id) { if (pawns[id]) pawns[id].act = performance.now() + 1100; }
export function drop(x, y) { falls[x + ',' + y] = 1; }
/* l'horreur : sort de l'ombre (silhouette noire puis image), respire lentement, sans aucun tremblement (à la demande de l'utilisateur), tourne vers l'endroit où elle va ; trois allures : accroupie, debout, bras levés ; elles crient au hasard, chacune à son rythme, jamais deux à la fois (celles qui sont debout lèvent alors les bras : mêmes jambes sur les deux images) */
function creature(h, u, s) {
  const pic = !!ART.img['pawn-horror'], k = h.k, mv = Math.hypot(h.to[0] - h.p[0], h.to[1] - h.p[1]);
  h.next ||= s + 2.5 + Math.random() * 6; if (pic && s > h.next && k > .95) { if (s - lastCry < 4) h.next = s + 2; else { h.cry = lastCry = s; h.next = s + 7 + Math.random() * 12; h.alt = !h.alt; onCry && onCry(); } }
  const c = h.cry ? (s - h.cry - 1.6) / 1.25 : 2, e = c > 0 && c < 1 ? Math.min(1, c / .07) * Math.min(1, (1 - c) / .3) : 0;   // claquements pendant 1,6 s, puis le cri : e = sa force
  const n = h.kind && ART.img['pawn-horror3'] ? (e > .15 || (h.kind === 2 && !h.alt) ? 'horror3' : 'horror2') : 'horror', i = ART.img['pawn-' + n] || beast(), si = ART.img['sil-' + n];
  const hh = u * (!pic ? .85 : h.kind ? .98 : .64) * (.86 + .14 * k), w = hh * i.width / i.height, [X, Y] = project(...h.p);
  const dx = h.to[0] - h.p[0] - (h.to[1] - h.p[1]); if (Math.abs(dx) > .05) h.f = dx < 0 ? -1 : 1;
  const go = Math.min(1, mv * 3), q = s * 2.3 + h.p[0];
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(X, Y, u * (h.kind ? .25 : .34), u * .1, 0, 0, 7); g.fill();
  g.save(); g.translate(X, Y + u * .05 - Math.abs(Math.sin(s * 9)) * go * u * .05); g.scale(h.f || 1, 1);
  g.save(); g.rotate(Math.sin(s * 9) * .05 * go + e * (h.kind ? -.05 : .04)); if (n === 'horror3') g.translate(w * -.008, 0); g.scale(1 + e * .02, 1 + Math.sin(q) * .012 + e * .06);
  const al = g.globalAlpha; if (si && k < .98) { g.globalAlpha = al * Math.min(1, k * 4); g.drawImage(si, -w / 2, -hh, w, hh); }
  g.globalAlpha = al * (si ? Math.max(0, Math.min(1, (k - .45) * 2)) : 1); g.drawImage(i, -w / 2, -hh, w, hh); g.restore();
  if (c > 0 && c < 1) for (let r = 0; r < 4; r++) { const v = c * 1.5 - r * .16; if (v <= 0 || v >= 1) continue; g.strokeStyle = `rgba(255,205,185,${(1 - v) * .34})`; g.lineWidth = u * .012 * (1 - v) + .5; g.beginPath(); g.arc(w * (h.kind ? .19 : .33), -hh * (h.kind ? .86 : .72), u * (.08 + v * .62), -.75, .75); g.stroke(); }   // ondes du cri
  g.restore();
}
export function rumble(v = 1) { shake = Math.max(shake, v); }
export function flash(x, y, c) { fl.push({ x, y, c: rgbOf(c), k: 1 }); }
export function setGhost(t) { ghost = t; }
export function setSlots(l) { slots = l; }
export function focus(x, y, d) { want = [x, y]; if (d) wantZ = d; }
/* portrait touché : centre la vue sur le personnage, de près si l'on voyait toute la grotte */
export function center(x, y) { want = [x, y]; wantZ = Math.min(wantZ, 11); }
export function fit(s, min = 6) {
  const T = Object.values(s.tiles), X = T.map(t => t.x - t.y), Y = T.map(t => t.x + t.y), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), p = (a + b) / 2, q = (c + d) / 2;
  const u = Math.min(Math.max(200, W - off[0] - off[1]) / ((b - a + 2.2) * HW), (H - 40) / ((d - c + 2.6) * HH)); focus((p + q) / 2, (q - p) / 2, Math.max(min, Math.min(34, haut() * 3.3 / u)));
}
export function insets(l, r) { off = [l, r]; }
export function wander(on) { drift = on; }
let cx = 0, cy = 0;
const midX = () => W / 2 + (off[0] - off[1]) / 2, mid = () => H / 2 + (drift ? 0 : 14);
const sx = (x, y) => (x - cx - y + cy) * HW * unit() + midX(), sy = (x, y) => (x - cx + y - cy) * HH * unit() + mid();
const back = (X, Y) => [(X / HW + Y / HH) / 2 / unit(), (Y / HH - X / HW) / 2 / unit()];   // écart à l'écran -> écart sur le plateau
export const project = (x, y) => [sx(x, y), sy(x, y)];
export function clear() { st = null; partis = []; pawns = {}; horrors = {}; slots = []; ghost = null; fl = []; falls = {}; for (const k in tex) if (k[0] === 't') delete tex[k]; for (const o of [chute, avant]) for (const k in o) delete o[k]; }

export function init(c, cb) {
  cv = c; g = cv.getContext('2d', { alpha: false }); dark = mk(8, 8); dg = dark.getContext('2d'); onFrame = cb.frame; onTap = cb.tap; onCry = cb.cry;
  size(); addEventListener('resize', size); for (let i = 0; i < 46; i++) dust.push([Math.random(), Math.random(), .4 + Math.random(), Math.random() * 7]);
  gestures(cv); requestAnimationFrame(function loop(t) { requestAnimationFrame(loop); if (!document.hidden && !document.querySelector('.deck, .intro, .tbg, #over .live')) tick(t); });  // plateau figé quand un écran le couvre
}
function size() { W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, cap); cv.width = W * dpr; cv.height = H * dpr; dark.width = Math.ceil(W / 4); dark.height = Math.ceil(H / 4); }
const spr = (i, x, y, w, h = w) => g.drawImage(i, x - w / 2, y - h / 2, w, h);
function tick(t) {
  const el = t - last, dt = Math.min(.05, el / 1000 || .016); if (el > 34 && el < 200) { if (++slow > 90 && cap > 1) { cap -= .5; slow = 0; size(); } } else slow = Math.max(0, slow - .5); last = t;
  const s = t / 1000, k = 1 - Math.pow(.0025, dt), mix = (a, b, k) => { a[0] += (b[0] - a[0]) * k; a[1] += (b[1] - a[1]) * k; };
  mix(look, want, k); z += (wantZ - z) * k; shake *= Math.pow(.04, dt); cx = look[0] + (drift ? Math.sin(s * .09) * .5 : 0) + Math.sin(s * 47) * shake * .035; cy = look[1] + (drift ? Math.cos(s * .07) * .25 : 0) + Math.sin(s * 53) * shake * .035;
  const u = unit(), vis = (x, y) => sx(x, y) > -u && sx(x, y) < W + u && sy(x, y) > -u && sy(x, y) < H + u;
  const dw = 2 * HW * u * .99, block = (i, x, y, up = 0) => g.drawImage(i, sx(x, y) - dw / 2, sy(x, y) - (RISE + .25) * dw - up, dw, dw * i.height / i.width);
  const diamond = (x, y, k) => { const X = sx(x, y), Y = sy(x, y), a = HW * u * k, b = HH * u * k; g.beginPath(); g.moveTo(X, Y - b); g.lineTo(X + a, Y); g.lineTo(X, Y + b); g.lineTo(X - a, Y); g.closePath(); };
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalAlpha = 1; g.fillStyle = '#03080d'; g.fillRect(0, 0, W, H);
  // roche sombre sous les parties à découvrir, fixée au plateau (image raccordable art/fond-roche)
  const fond = ART.img['fond-roche']; if (fond) { tex.fond ||= g.createPattern(fond, 'repeat'); const f = u * 4.6 / fond.width; tex.fond.setTransform(new DOMMatrix([f, 0, 0, f, sx(0, 0), sy(0, 0)])); g.fillStyle = tex.fond; g.fillRect(0, 0, W, H); }
  if (st) for (const t of Object.values(st.tiles)) if (vis(t.x, t.y)) spr(glow('0,0,0'), sx(t.x, t.y), sy(t.x, t.y) + u * .16, u * 3, u * 1.7);   // ombre des tuiles sur la roche
  let built = 0; // temps passé à fabriquer des tuiles dans cette image : le reste attend la suivante
  const lit = []; // [x, y, rayon, force, couleur]
  if (st) {
    for (const t of Object.values(st.tiles).concat(ghost ? [{ ...ghost, gh: 1 }] : []).sort((a, b) => a.x + a.y - b.x - b.y)) { if (!vis(t.x, t.y)) continue; const key = t.x + ',' + t.y; let f = falls[key] || 0; if (f) { f = falls[key] = Math.max(0, f - dt * 3); if (!f) { delete falls[key]; shake = Math.max(shake, .5); } }
      if (t.gh) { g.shadowColor = 'rgba(255,205,135,.8)'; g.shadowBlur = 24; block(tileTex(ghost), t.x, t.y, u * (.07 + Math.sin(s * 3) * .02)); g.shadowBlur = 0; lit.push([t.x, t.y, 1.1, .9, '190,230,255']); continue; }
      const o = { ...t, o: open(st, t), on: t.type === 'gas' && st.gas }; let im = tex[texKey(o)]; if (!im) { if (built > 14) im = avant[key]; else { const b0 = performance.now(); im = tileTex(o); built += performance.now() - b0; } } if (!im) continue; avant[key] = im;   // tuile qui change d'état : l'ancienne image reste en attendant la nouvelle
      g.globalAlpha = 1 - f * .7; block(im, t.x, t.y, f * f * u * 1.3); g.globalAlpha = 1;
      if (t.type === 'exit') lit.push([t.x, t.y, 1.5, .95, '255,226,165']); if (t.type === 'horror') lit.push([t.x, t.y, .7, .3 + Math.sin(s * 1.7 + t.y) * .12, '255,45,40']); if (t.type === 'gas' && st.gas) lit.push([t.x, t.y, .85, .62 + Math.sin(s * 1.3 + t.x) * .12, '125,230,95']); if (t.flooded) lit.push([t.x, t.y, .9, .5, '70,190,255']); }
  }
  if (st) for (const t of Object.values(st.tiles)) if (t.flooded && vis(t.x, t.y)) for (let i = 0; i < 2; i++) { const v = (s * .22 + i * .5 + t.x * .37 + t.y * .21) % 1, X = sx(t.x, t.y) + (i ? .16 : -.12) * u, Y = sy(t.x, t.y) + (i ? .05 : -.03) * u; g.strokeStyle = `rgba(190,238,255,${(.5 * Math.sin(v * Math.PI)).toFixed(3)})`; g.lineWidth = 1 + u * .006; g.beginPath(); g.ellipse(X, Y, u * .34 * v, u * .17 * v, 0, 0, 7); g.stroke(); }   // ronds dans l'eau
  for (const id in pawns) { const p = pawns[id], on = p.c.i === act; p.go = Math.min(1, Math.hypot(p.to[0] - p.p[0], p.to[1] - p.p[1]) * 5); if (Math.abs(p.to[0] - p.p[0] - p.to[1] + p.p[1]) > .08) p.flip = p.to[0] - p.p[0] < p.to[1] - p.p[1]; mix(p.p, p.to, k * 1.3); if (p.c.hp) lit.push([p.p[0] - .2, p.p[1] - .2, on ? 1.5 : 1.05, on ? 1 : .7, '255,206,140']); }
  for (const h of Object.values(horrors)) { mix(h.p, h.to, k * .8); h.k += (1 - h.k) * k * .7; lit.push([h.p[0], h.p[1] - .1, 1, .5, '255,70,40']); }
  // obscurité percée par les lampes
  dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, dark.width, dark.height); dg.fillStyle = st && st.out ? 'rgba(0,2,5,.86)' : drift ? 'rgba(2,7,14,.2)' : 'rgba(2,7,14,.36)'; dg.fillRect(0, 0, dark.width, dark.height); dg.globalCompositeOperation = 'destination-out';
  for (const [x, y, r, a] of lit) { const R = r * u * 3 / 4, V = R * .6; dg.globalAlpha = Math.min(1, a); dg.drawImage(glow('0,0,0'), sx(x, y) / 4 - R / 2, sy(x, y) / 4 - V / 2, R, V); dg.drawImage(glow('0,0,0'), sx(x, y) / 4 - R / 2, sy(x, y) / 4 - V / 2, R, V); } dg.globalAlpha = 1;
  g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, a, c] of lit) { g.globalAlpha = Math.max(0, a * .2); spr(glow(c), sx(x, y), sy(x, y), r * u * 2.3, r * u * 1.3); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (st && !drift) {
    const tk = (i, x, y, h) => spr(i, x, y, h * i.width / i.height, h);
    for (const t of Object.values(st.tiles).concat(ghost || [])) if (!['plain', 'start'].includes(t.type) && vis(t.x, t.y)) { let lift; const on = !!(t.flooded || t.rubble || (t.type === 'gas' && st.gas)), i = token(TYPE_ICON[t.type], on, t.rubble ? null : t.dice), h = Math.max(17, u * (on ? .235 : .19)); lift = t === ghost ? u * .07 : 0; tk(i, sx(t.x, t.y), sy(t.x, t.y) - u * .33 - lift, h); if (t.rope) tk(token('rope', true), sx(t.x, t.y) + u * .42, sy(t.x, t.y) - u * .17, h); }
    for (const b in st.blasts) { const [p, a] = b.split('|'), [x, y] = p.split(',').map(Number); tk(token('dynamite', true), ...project(x + (a === 'h' ? .5 : 0), y + (a === 'v' ? .5 : 0)), Math.max(17, u * .22)); }
  }
  for (const q of slots) { const a = .55 + Math.sin(s * 3) * .25, w = u * (q.tile ? .9 : .86); g.strokeStyle = `rgba(255,200,125,${a})`; g.lineWidth = q.tile ? 2.5 : 1.6; g.setLineDash(q.tile ? [] : [7, 7]); diamond(q.x, q.y, w / u); if (!q.tile) { g.fillStyle = 'rgba(230,140,50,.09)'; g.fill(); } g.stroke(); } g.setLineDash([]);
  const pose2 = Object.values(st ? st.tiles : {}).filter(t => vis(t.x, t.y)), tas = pose2.filter(t => t.rubble), gaz = pose2.filter(t => t.type === 'gas' && st.gas);
  for (const k in chute) if (!tas.some(t => t.x + ',' + t.y === k)) delete chute[k];
  /* ordre : blessé à terre, puis l'éboulis qui le recouvre, puis celui qui tient debout dessus */
  const men = [...tas.map(t => [t.x + t.y + .36, () => monceau(t, u, dt)]), ...gaz.map(t => [t.x + t.y + .38, () => brume(t, u, s)]), ...Object.values(pawns).map(p => { const r = st && st.tiles[p.c.x + ',' + p.c.y]?.rubble && !(p.go > .2); return [p.p[0] + p.p[1] + (r && p.c.hp > 0 ? .4 : 0), () => man(p, u, s, r && p.c.hp > 0 ? u * .2 : 0)]; }), ...Object.values(horrors).map(h => [h.p[0] + h.p[1], () => creature(h, u, s)])]; men.sort((a, b) => a[0] - b[0]).forEach(m => m[1]());
  partis = partis.filter(p => (p.fond -= dt * .75) > 0); for (const p of partis) { const k = 1 - p.fond, [x, y] = project(...p.p); man(p, u, s, k * u * .22); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.sin(Math.min(1, k * 1.1) * Math.PI); spr(glow('255,232,180'), x, y - u * .4, u * .95, u * 2.1); spr(glow('255,246,225'), x, y - u * .35, u * .45, u * 1.5); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  g.globalCompositeOperation = 'lighter'; for (const f of [...fl]) { f.k -= dt * 1.4; if (f.k <= 0) { fl.splice(fl.indexOf(f), 1); continue; } g.globalAlpha = f.k; spr(glow(f.c), ...project(f.x, f.y), u * (1.6 + (1 - f.k) * 1.4)); }
  for (const d of dust) { g.globalAlpha = .1 + .12 * Math.sin(s * d[2] + d[3]); if (g.globalAlpha > 0) spr(glow('150,210,255'), ((d[0] + s * .004 * d[2] - cx * .03) % 1 + 1) % 1 * W, ((d[1] + Math.sin(s * .1 + d[3]) * .03 - cy * .03) % 1 + 1) % 1 * H, 5 * d[2] + 2); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  onFrame && onFrame();
}
/* éboulis en place : il tombe puis reste ; le cercle de couleur de ceux qui sont dessous l'entoure */
const chute = {}, avant = {};
function monceau(t, u, dt) {
  const i = ART.img.eboulis; if (!i) return; const k = t.x + ',' + t.y, f = chute[k] = Math.max(0, (chute[k] ?? 1) - dt * 2.4), w = u * 1.06, h = w * i.height / i.width, [x, y] = project(t.x, t.y);
  Object.values(pawns).filter(p => p.c.x === t.x && p.c.y === t.y && !p.c.hp).forEach((p, n) => { g.strokeStyle = WHO[p.c.id].c; g.lineWidth = Math.max(2, u * .02); g.beginPath(); g.ellipse(x, y + u * .05, u * (.56 + n * .04), u * (.27 + n * .02), 0, 0, 7); g.stroke(); });
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y + u * .06, w * .53, w * .26, 0, 0, 7); g.fill();
  g.globalAlpha = 1 - f * .6; g.drawImage(i, x - w / 2, y + u * .3 - h - f * f * u * 1.1, w, h); g.globalAlpha = 1;
}
/* gaz présent : nappes vertes qui dérivent au-dessus du sol */
function brume(t, u, s) {
  const i = made('brume', 256, 128, (c, w, h) => { for (let n = 0; n < 46; n++) { const a = n * 2.4, d = Math.sqrt(n / 46), x = w / 2 + Math.cos(a) * d * w * .36, y = h / 2 + Math.sin(a) * d * h * .3, r = h * (.1 + .13 * ((n * 7 % 11) / 11)), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, n % 3 ? 'rgba(150,225,95,.34)' : 'rgba(205,245,140,.34)'); q.addColorStop(1, 'rgba(110,190,70,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const [x, y] = project(t.x, t.y); for (let n = 0; n < 3; n++) { const a = s * (.25 + n * .07) + n * 2.1 + t.x; g.globalAlpha = .62 + .2 * Math.sin(a * 1.7); spr(i, x + Math.cos(a) * u * .13, y - u * (.02 + n * .085) + Math.sin(a * 1.3) * u * .02, u * (1.22 - n * .2), u * (.56 - n * .1)); } g.globalAlpha = 1;
}
function man(p, u, s, haut = 0) {
  const c = p.c, on = c.i === act, col = WHO[c.id].c, [x, y0] = project(...p.p), y = y0 - haut, up = c.hp > 0, r = u * .125;
  const fond = p.fond ?? 1; g.globalAlpha = fond;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x, y, r * 1.25, r * .62, 0, 0, 7); g.fill();
  if (on) { g.globalAlpha = .5 + Math.sin(s * 3) * .2; spr(glow(rgbOf(col)), x, y, r * 6, r * 3.4); g.globalAlpha = 1; }
  g.strokeStyle = col; g.lineWidth = Math.max(2, u * .018); g.beginPath(); g.ellipse(x, y, r, r * .48, 0, 0, 7); g.stroke();
  const acting = up && p.act > performance.now(), i = pic(c.id, up ? (acting ? 'act' : '') : 'down'), own = ART.img['pawn-' + c.id], h = u * (own ? .72 * (POSE[c.id] && up ? POSE[c.id][2] : 1) : .62), w = h * i.width / i.height; g.globalAlpha = (c.hidden ? .4 : up ? 1 : .8) * fond;
  if (up) { const hop = Math.abs(Math.sin(s * 10)) * h * .06 * (p.go || 0), tl = Math.sin(s * 10) * .06 * (p.go || 0), br = 1 + Math.sin(s * 1.9 + c.i * 1.7) * .008; g.save(); g.translate(x, y + 2 - hop); g.rotate(tl); g.scale(p.flip ? -1 : 1, br); g.drawImage(i, -w / 2, -h, w, h); if (own) { g.globalCompositeOperation = 'lighter'; const l = LAMP[c.id] || [55, 5]; for (const q of l[3] ? [l, [l[3], l[4]]] : [l]) spr(glow('255,225,160'), w * (q[0] / 100 - .5), -h * (1 - q[1] / 100), u * (l[3] ? .13 : .17)); } g.restore(); } else if (ART.img['pawn-' + c.id + '-down']) g.drawImage(i, x - w / 2, y - h * .7, w, h); else { g.save(); g.translate(x, y - r * .5); g.rotate(Math.PI / 2); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); }
  g.globalAlpha = 1; if (up && !ART.img['pawn-' + c.id]) { g.globalCompositeOperation = 'lighter'; spr(glow('255,225,160'), x, y - h * .83, u * .2); g.globalCompositeOperation = 'source-over'; }
}
function gestures(el) {
  const pt = new Map(); let moved = 0, pinch = 0; const lim = v => Math.max(-40, Math.min(40, v)), zoom = v => { wantZ = Math.max(4.5, Math.min(34, v)); };
  el.addEventListener('pointerdown', e => { if (!pt.size) moved = 0; pt.set(e.pointerId, [e.clientX, e.clientY]); try { el.setPointerCapture(e.pointerId); } catch {} pinch = 0; });
  el.addEventListener('pointermove', e => { const p = pt.get(e.pointerId); if (!p) return; const n = [e.clientX, e.clientY];
    if (pt.size === 1) { moved += Math.hypot(n[0] - p[0], n[1] - p[1]); if (moved > 8) { const d = back(n[0] - p[0], n[1] - p[1]); want = [lim(want[0] - d[0]), lim(want[1] - d[1])]; look = [...want]; } }
    pt.set(e.pointerId, n); if (pt.size === 2) { moved = 99; const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(wantZ * pinch / d); pinch = d; } });
  const up = e => { if (!pt.delete(e.pointerId)) return; pinch = 0; if (!pt.size && moved < 8 && e.type === 'pointerup' && onTap) { const d = back(e.clientX - midX(), e.clientY - mid()); onTap(Math.round(d[0] + cx), Math.round(d[1] + cy)); }; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('wheel', e => zoom(wantZ * (1 + e.deltaY * .001)), { passive: true });
}
