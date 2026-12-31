/* Gorge de créature, calculée échantillon par échantillon : impulsions irrégulières + souffle -> résonances mobiles -> saturation. */
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixv = (P, t) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [a, x] = P[i], [b, y] = P[i + 1], k = cl((t - a) / (b - a)); return x + (y - x) * k * k * (3 - 2 * k); };
function rng(z) { return () => (z = z * 16807 % 2147483647) / 2147483647; }
/* f, amp, souffle, râpe, bouche : courbes [[temps, valeur], ...] ; bouche 0 = fermée, 1 = grande ouverte */
function voix(out, R, at, len, o) {
  const r = rng(o.seed * 7919 + 17), n = len * R | 0, s0 = at * R | 0; let ph = 0, sub = 0, w1 = 0, w2 = 0, nz = 0, jit = 1, alt = 1, dc = 0, py = 0; const st = [0, 1, 2, 3].map(() => [0, 0]);
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / R; w1 += (r() * 2 - 1 - w1) * .0012; w2 += (r() * 2 - 1 - w2) * .012;
    const f = mixv(o.f, t) * (1 + w1 * 3.5 * (o.wild ?? 1) + w2 * .25 * (o.wild ?? 1) + (o.vib ? Math.sin(t * o.vib[0] * 6.2832) * o.vib[1] : 0)), rough = mixv(o.rape, t), br = mixv(o.souffle, t), mo = mixv(o.bouche, t);
    ph += f * jit / R; if (ph >= 1) { ph -= 1; alt = -alt; jit = 1 + (r() - .5) * .22 * rough; sub = 1 - rough * (alt > 0 ? .75 * r() + .15 : 0); }
    const p = ph, g = (p < .42 ? Math.sin(p / .42 * Math.PI) ** 2 : p < .5 ? -1.1 * Math.sin((p - .42) / .08 * Math.PI) : 0) * (sub || 1);
    nz += (r() * 2 - 1 - nz) * .7; let x = g * (1 - br * .6) + nz * br * (.5 + .7 * (p < .5 ? 1 : .25));
    const F = [420 + mo * 780, 1350 + mo * 750, 2900 + mo * 500, 4300], B = [160, 230, 340, 600], G = [1, .85, .6, .22]; let y = x * .12;
    for (let k = 0; k < 4; k++) { const fr = F[k] * (o.taille || 1), a = Math.exp(-Math.PI * B[k] / R), c = 2 * a * Math.cos(6.2832 * fr / R), z = x * (1 - a) * 2.2 + c * st[k][0] - a * a * st[k][1]; st[k][1] = st[k][0]; st[k][0] = z; y += z * G[k]; }
    y = Math.tanh(y * (o.sat || 2.4)); dc += (y - dc) * .012; y -= dc; py += (y - py) * .62; out[s0 + i] += py * mixv(o.amp, t) * (o.vol || 1);
  }
}
/* claquement de langue / os : résonance brève */
function clac(out, R, at, vol, f, r) { const s0 = at * R | 0, n = .03 * R | 0; for (let i = 0; i < n && s0 + i < out.length; i++) { const t = i / R; out[s0 + i] += vol * (Math.sin(t * f * 6.2832) * Math.exp(-t * 260) + Math.sin(t * f * 1.73 * 6.2832) * .5 * Math.exp(-t * 420) + (r() * 2 - 1) * .5 * Math.exp(-t * 900)) * Math.min(1, i / 12); } }
/* choix de l'utilisateur : les claquements (plateau, deux variantes) et le râle qui monte (attaque plein écran) */
const clics = SEED => [2.5, (o, R) => { const r = rng(SEED); let t = .02, d = .15; while (t < 1.25) { clac(o, R, t, .55 + r() * .4, 1500 + r() * 900, r); t += d * (.85 + r() * .3); d = Math.max(.024, d * .87); } voix(o, R, 1.2, 1.25, { seed: SEED, f: [[0, 900], [.1, 1700], [.7, 1850], [1.25, 700]], amp: [[0, 0], [.05, 1], [.8, .9], [1.25, 0]], souffle: [[0, .4], [1.25, .7]], rape: [[0, .5], [1.25, 1]], bouche: [[0, .4], [.12, 1], [.8, .9], [1.25, .2]], taille: 1.1 }); }];
export const CRIS = {
  // l'introduction : des coups comme un SOS, faits du même claquement que les créatures
  coups: [2.4, (o, R) => { const r = rng(17); [0, .16, .32, .66, 1, 1.34, 1.7, 1.86, 2.02].forEach(t => clac(o, R, t + .01, .9, 1150 + r() * 160, r)); }],
  clic1: clics(91), clic2: clics(57),
  // grondement dans le noir pendant .9 s, puis explosion : calé sur l'animation .scare
  rale: [2.35, (o, R) => voix(o, R, 0, 2.3, { seed: 21, f: [[0, 62], [.75, 92], [.88, 240], [1.02, 1000], [1.6, 1150], [2.3, 420]], amp: [[0, 0], [.1, .75], [.8, .85], [1, 1], [1.65, .95], [2.3, 0]], souffle: [[0, .75], [.8, .6], [1, .4], [2.3, .8]], rape: [[0, 1], [.85, .9], [1.1, .5], [2.3, 1]], bouche: [[0, .05], [.7, .35], [1, 1], [2.3, .2]], taille: .9, sat: 3.2 })],
};
export function gorge(nom, R) { const [d, f] = CRIS[nom], o = new Float32Array(d * R | 0); f(o, R); return o; }
