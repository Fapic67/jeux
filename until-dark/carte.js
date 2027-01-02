/* Image vivante des cartes du salon, peinte sur UN canevas permanent : décor, brume, personnage, lampe et fondus.
   Rien n'est créé ni détruit quand une carte bouge ou se pose. (La version en éléments animés, data.js live(), faisait refaire au téléphone une trentaine de couches graphiques à chaque pose : un éclair.)
   Le temps (t, en secondes) n'avance que pour la carte posée ; les autres gardent leur dernière image, sans saut. */
import { ART } from './art.js';
import { LAMP, POSE, FACE, LARG } from './data.js';
const doux = x => x < .5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x), lin = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
/* zoom lent jusqu'au visage puis retour, en 20 s */
const avance = t => { const x = Math.max(0, t - 1) % 20 / 20; return doux(lin(x, .04, .48)) - doux(lin(x, .58, 1)); };
const vient = (t, d) => { const x = t / d % 2; return doux(x < 1 ? x : 2 - x); };   // aller-retour
const vacille = t => { const x = t % 7 / 7 * 100, P = [[0, 1], [91, 1], [92.5, .62], [94, 1], [95.5, .8], [97, 1], [100, 1]]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return 1; };
function halo(g, x, y, rx, ry, arrets) { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [o, c] of arrets) q.addColorStop(o, c); g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
function fondu(g, w, h, a) { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#000'); q.addColorStop(a, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
/* vrai si tout a pu être peint (images chargées) */
export function peindre(c, id, t, px = 0, py = 0) {
  const f = ART.img['bg-' + id] || ART.img['bg-geologue'], i = ART.img['cut-' + id], w = c._w, h = c._h; if (!f || !i || !w) return false;
  const g = c._g ||= c.getContext('2d'), d = c.width / w, z = avance(t); g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, w, h);
  // décor
  const k = 1 + .16 * z, W = w * 1.18, H = h * 1.18, e = Math.max(W / f.width, H / f.height), fw = f.width * e, fh = f.height * e;
  g.save(); g.translate(w / 2 - px * 4, h / 2 - py * 3); g.scale(k, k); g.beginPath(); g.rect(-W / 2, -H / 2, W, H); g.clip(); g.drawImage(f, -W / 2 + (W - fw) * .5, -H / 2 + (H - fh) * .7, fw, fh); g.restore();
  { const bw = w * 1.9, bh = h * .46, x = -w * .4 + bw * .24 * vient(t, 17), y = h * 1.06 - bh; halo(g, x + bw * .3, y + bh * .7, bw * .4, bh * .5, [[0, 'rgba(200,163,115,.3)'], [1, 'rgba(200,163,115,0)']]); halo(g, x + bw * .72, y + bh * .62, bw * .34, bh * .44, [[0, 'rgba(195,156,106,.24)'], [1, 'rgba(195,156,106,0)']]); }
  fondu(g, w, h, .74);
  // personnage : zoom vers le visage, puis respiration
  const [top, haut, , gauche] = POSE[id] || [8, 116], ph = h * haut / 100, pw = ph * (LARG[id] || 500) / 1100, [vx, vy, vh] = FACE[id] || [50, 9, 17], zk = 3800 / vh / haut, r = vient(t, 2.3);
  g.save(); g.translate(w * (gauche || 47) / 100 - pw / 2 + px * 4, h * top / 100 + py * 2.5);
  const ox = pw * vx / 100, oy = ph * vy / 100, s = 1 + (zk - 1) * z; g.translate(ox + pw * (50 - vx) / 100 * z, oy + ph * ((38 - top) / haut - vy / 100) * z); g.scale(s, s); g.translate(-ox, -oy);
  g.translate(pw / 2, ph); g.rotate(.0061 * r); g.scale(1 + .004 * r, 1 + .011 * r); g.translate(-pw / 2, -ph); g.drawImage(i, 0, 0, pw, ph);
  const l = LAMP[id] || [55, 5]; g.globalCompositeOperation = 'screen'; g.globalAlpha = vacille(t);
  for (const q of l[3] ? [l, [l[3], l[4], l[2]]] : [l]) { const R = pw * (q[2] || 78) / 200 * 1.414; halo(g, pw * q[0] / 100, ph * q[1] / 100, R, R, [[0, 'rgba(255,240,195,.95)'], [.16, 'rgba(255,214,130,.36)'], [.4, 'rgba(255,190,90,.12)'], [.68, 'rgba(255,190,90,0)']]); }
  g.restore();
  { const bw = w * .82, bh = h * .3; g.globalAlpha = .75; halo(g, bw * (.46 + .16 * vient(t, 11)), h, bw * .52, bh * .6, [[0, 'rgba(200,163,115,.34)'], [1, 'rgba(200,163,115,0)']]); g.globalAlpha = 1; }
  fondu(g, w, h, .84);
  g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(w, 0); g.lineTo(w, h); g.arcTo(0, h, 0, 0, 24); g.arcTo(0, 0, w, 0, 24); g.closePath(); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over'; return true;
}
/* à rappeler si la carte change de taille */
export function tailler(c) { const w = c.clientWidth, h = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w) return; c._w = w; c._h = h; const W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c._neuf = true; }
