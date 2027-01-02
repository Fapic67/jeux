/* Séquence d'introduction : images fixes en couches, animées par des panoramiques et des zooms (esprit des scènes de Thief, 1998). Aucune vidéo.
   Montage validé par l'utilisateur sur storyboard. La cheffe raconte : son frère menait la première équipe, disparue ; un SOS à la radio ; elle descend avec la sienne ; l'entrée s'effondre ;
   ce S.O.S. n'était que les cliquetis des créatures : en 10, le même, à nu. Toutes les images sont finales. Même nom de fichier = remplacement direct.
   play() rend une promesse, résolue à la fin ou quand on passe. */
import { ART } from './art.js';
import * as A from './audio.js';

let root = null, over = null, timers = [], typing = 0;
export const running = () => !!root;
export function skip() { over && over(); }

const art = k => ART.url(k) || 'art/' + k + '.webp';
const el = (cls, html = '', css = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; e.style.cssText = css; return e; };
const img = (k, css = '', cls = '') => `<img class="${cls}" src="${art(k)}" alt="" style="${css}">`;
const pan = (e, a, b, ms, ease = 'cubic-bezier(.3,0,.5,1)', o = {}) => e.animate([{ transform: a }, { transform: b }], { duration: ms, easing: ease, fill: 'both', ...o });
const fade = (e, list, ms, o = {}) => e.animate(list.map(v => Array.isArray(v) ? { opacity: v[1], offset: v[0] } : { opacity: v }), { duration: ms, fill: 'both', ...o });
const wait = ms => new Promise(r => timers.push(setTimeout(r, ms)));

/* légende tapée à la machine */
async function type(text, cls = '') {
  const id = ++typing, p = root.querySelector('.cap'); p.className = 'cap ' + cls; p.innerHTML = [...text].map(c => c === '\n' ? '<br>' : `<i>${c}</i>`).join('');
  const L = p.querySelectorAll('i'); for (let i = 0; i < L.length; i++) { if (id !== typing || !root) return; L[i].className = 'on'; if (i % 2 === 0 && L[i].textContent !== ' ') A.sfx.key(); await wait(/[.,]/.test(L[i].textContent) ? 190 : 34); }
}
const hush = () => { typing++; const p = root.querySelector('.cap'); p.className = 'cap bye'; };
/* nouveau plan : fondu enchaîné, ou coupe franche si ms = 0 */
function shot(html, ms = 700, cls = '') { const s = el('shot ' + cls, html), box = root.querySelector('.shots'), old = [...box.children]; box.append(s); if (ms) fade(s, [0, 1], ms); timers.push(setTimeout(() => old.forEach(o => o.remove()), ms + 30)); return s; }
const q = (s, c) => s.querySelector(c);

/* tableau 21:9 ; cadre(x, y, z) : place le point (x %, y %) au centre de l'écran, agrandi z fois, sans jamais sortir de l'image */
const tab = (k, css = '', cls = '') => `<div class="tab ${cls}">${img(k, css)}</div>`;
const cadre = (x, y, z) => { const m = (z - 1) * 50, l = v => Math.max(-m, Math.min(m, v)); return `translate(${l((50 - x) * z)}%,${l((50 - y) * z)}%) scale(${z})`; };
const roc = n => `<div class="roc">${Array.from({ length: n }, (_, i) => `<i style="left:${3 + i * 61 % 94}%;width:${4 + i * 37 % 11}vh;height:${3 + i * 23 % 9}vh"></i>`).join('')}</div>`;
const chute = (s, ms) => s.querySelectorAll('.roc i').forEach((r, i) => r.animate([{ transform: 'translateY(-30vh) rotate(0)' }, { transform: `translateY(${125 + i % 4 * 12}vh) rotate(${(i % 2 ? 1 : -1) * 260}deg)` }], { duration: 800 + i * 53 % 500, delay: i * 97 % ms, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }));
const secousse = (s, ms, f) => s.animate(Array.from({ length: 21 }, (_, i) => ({ transform: i === 20 ? 'none' : `translate(${(i % 2 ? 1 : -1) * f * (1 - i / 22)}vh,${(i % 3 - 1) * f * .8 * (1 - i / 22)}vh)` })), { duration: ms });

async function run() {
  // 1. écran noir, silence complet
  A.muet(true); let s = shot('<p class="epi">« La terre ne rend rien.<br>Elle prête. »<small>Dicton de Valnoir</small></p>', 0); fade(q(s, '.epi'), [[0, 0], [.16, 1], [.86, 1], [1, 0]], 5200); pan(q(s, '.epi'), 'scale(1)', 'scale(1.05)', 5200, 'linear'); await wait(5200);

  // 2. la faille : la musique commence à sa toute première note, sans fondu ; un grondement discret dessous
  A.muet(false); A.music('intro', { vol: .5, fade: .05 }); s = shot(tab('in-faille'), 1600); pan(q(s, '.tab'), cadre(24, 60, 1.7), cadre(56, 48, 1.06), 9500, 'cubic-bezier(.3,0,.5,1)');
  A.sfx.rumble(.45); secousse(s, 3400, .7); await wait(900); type('Octobre 2027. La terre a tremblé sous Valnoir.\nEt la montagne s’est ouverte.'); await wait(6700); hush(); await wait(400);

  // 3. la première équipe au bord du gouffre, jusqu'au frère et sa radio
  s = shot(tab('in-gouffre'), 900); pan(q(s, '.tab'), cadre(62, 46, 1.2), cadre(14, 50, 1.9), 7800, 'cubic-bezier(.5,0,.3,1)');
  await wait(500); type('Six spéléologues sont descendus en dresser la carte.'); await wait(3500); type('Mon frère menait l’équipe.'); await wait(3500); hush(); await wait(300);

  // 4. son dernier message, puis sa lampe meurt
  s = shot(`<div class="cam">${img('titre-nuit', '', 'full')}${img('titre-lampe', '', 'full lamp')}</div>`, 900, 'bis'); { const c = q(s, '.cam'); c.style.transformOrigin = '31% 52%'; pan(c, 'scale(2.7)', 'scale(1.15)', 8600); }
  await wait(500); type('Le troisième jour, il a appelé :\n« On a trouvé une autre sortie. »'); await wait(4700);
  fade(q(s, '.lamp'), [[0, 1], [.1, .25], [.16, .9], [.42, .8], [.5, .1], [.58, .7], [.7, 0], [1, 0]], 1500); await wait(900); type('Puis plus rien.'); await wait(2000); hush();

  // 5. chez elle, la nuit, la radio est restée allumée (son : souffle dès le début du plan, claquements à 4,3 s) : du haut-parleur de la radio jusqu'à son visage
  s = shot(tab('in-radio').replace('</div>', '<i class="onde" style="left:75%;top:67%"></i><i class="onde" style="left:75%;top:67%"></i></div>'), 900);
  q(s, '.tab').animate([{ transform: cadre(84, 66, 2.1), easing: 'cubic-bezier(.3,0,.7,1)' }, { transform: cadre(79, 64, 1.8), offset: .42, easing: 'cubic-bezier(.5,0,.25,1)' }, { transform: cadre(47, 38, 1.65) }], { duration: 9800, fill: 'both' });
  A.sfx.signal(); await wait(400); type('Les secours ont renoncé.\nMoi, j’ai laissé la radio allumée.'); await wait(3600);
  s.querySelectorAll('.onde').forEach((o, i) => o.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: .8 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 1100, delay: 300 + i * 520, iterations: 3, fill: 'both' }));
  await wait(500); type('Cette nuit-là, un signal.\nTrois brefs. Trois longs. Trois brefs.'); await wait(4600); hush(); await wait(200);

  // 6. la deuxième équipe : de la cheffe vers les siens
  s = shot(tab('in-equipe'), 900); pan(q(s, '.tab'), cadre(25, 42, 1.5), cadre(66, 46, 1.3), 6900, 'cubic-bezier(.45,0,.4,1)');
  await wait(400); type('Un SOS. L’un d’eux est vivant, coincé en bas.\nAlors j’ai réuni une équipe.'); await wait(5300); hush(); await wait(250);

  // 7. la descente : la roche défile vers le haut, la cheffe glisse sur sa corde, par à-coups
  s = shot(`<div class="tab">${img('in-puits')}</div><div class="tab cord">${img('in-cheffe')}<i class="rai"></i></div><i class="noir"></i>`, 900); pan(q(s, '.tab'), 'translate(-5%,20%) scale(1.5)', 'translate(-5%,-22%) scale(1.5)', 7200, 'linear');
  q(s, '.cord').animate([[0, -25, .7], [.2, -22.5, -.6], [.27, -22.2, -.5], [.48, -19, .8], [.55, -18.8, .6], [.78, -16, -.5], [.85, -15.8, -.3], [1, -14, .5]].map(([o, y, r]) => ({ offset: o, transform: `translate(-5%,${y}%) rotate(${r}deg) scale(1.5)`, easing: 'ease-in-out' })), { duration: 7200, fill: 'both' }); fade(q(s, '.noir'), [[0, 0], [.5, .1], [1, .5]], 7200);
  await wait(700); type('Et nous sommes descendus le chercher.'); await wait(5000); hush(); await wait(300);

  // 8. l'effondrement, en deux plans ; la musique s'arrête
  A.stopMusic(1.4); A.sfx.rumble(); A.buzz([200, 80, 300]); s = shot(tab('in-eboulis') + roc(9).replace('roc', 'roc doux'), 0); pan(q(s, '.tab'), cadre(42, 46, 1.12), cadre(33, 42, 1.4), 3400, 'linear'); chute(s, 2300); secousse(s, 2600, 1.3); type('À deux cents mètres de fond…'); await wait(3000);
  A.sfx.boom(); A.buzz([350]); s = shot(tab('in-bouchon') + roc(9).replace('roc', 'roc doux') + '<i class="noir"></i>', 0); pan(q(s, '.tab'), cadre(60, 45, 1.12), cadre(68, 24, 1.75), 4400, 'cubic-bezier(.2,.6,.4,1)'); chute(s, 1500); secousse(s, 1500, 1.6); fade(q(s, '.noir'), [[0, 0], [.5, .05], [.9, 1], [1, 1]], 3900); type('…le gouffre s’est refermé derrière nous.'); await wait(4000); hush(); await wait(500);

  // 9. personne : du tunnel vide à la radio brisée
  s = shot(tab('in-camp'), 1400); pan(q(s, '.tab'), cadre(68, 34, 1.7), cadre(35, 74, 2), 8600, 'cubic-bezier(.45,0,.35,1)');
  await wait(900); type('Au fond, il n’y avait personne.'); await wait(3600); type('Seulement leur radio. En morceaux.'); await wait(4000); hush(); await wait(300);

  // 10. le même rythme, en claquements, tout près : une ombre floue derrière la cheffe
  s = shot(tab('in-derriere').replace('</div>', `<div class="lueur"></div><div class="bete flou" style="left:73%;bottom:37vh">${img('sil-horror2', 'height:44vh;width:auto')}</div></div>`), 900);
  pan(q(s, '.tab'), cadre(30, 34, 1.65), cadre(53, 42, 1.2), 7700, 'cubic-bezier(.5,0,.3,1)'); fade(q(s, '.lueur'), [[0, 0], [.45, 0], [.75, .7], [1, .9]], 7100); fade(q(s, '.bete'), [[0, 0], [.48, 0], [.8, .85], [1, .95]], 7100); pan(q(s, '.bete'), 'scale(.92)', 'scale(1.1)', 7700, 'linear');
  await wait(400); A.sfx.coups(); type('Le signal, lui, continuait.'); await wait(4200); A.sfx.souffle(); type('Juste derrière nous.', 'rouge'); await wait(2600); hush(); A.hush();

  // 11. l'attaque : un visage qu'on devine, jamais la créature entière
  s = shot(`<div class="vis">${img('cut-horror')}</div>`, 0); fade(q(s, '.vis'), [[0, 0], [.22, 0], [.3, .95], [.5, .7], [.72, 0], [1, 0]], 2100); pan(q(s, '.vis img'), 'scale(1)', 'scale(1.16)', 2100, 'linear'); await wait(480); A.sfx.attaque(); A.buzz([320]); await wait(1900);

  // 12. l'écran-titre
  s = shot(`<div class="cam">${img('titre-nuit', '', 'full')}${img('titre-lampe', '', 'full lamp')}</div>`, 1400); { const c = q(s, '.cam'); c.style.transformOrigin = '31% 45%'; pan(c, 'scale(1.35)', 'scale(1)', 7600, 'cubic-bezier(.3,0,.3,1)'); }
  A.music('intro', { vol: .32, fade: 2, dur: 8 }); await wait(900); type('Il reste une sortie, quelque part.\nEt quelques heures de lumière.'); await wait(5600); hush(); A.stopMusic(2); await wait(900);
}

export async function play() {
  A.theme(false);
  if (root) return; const keys = ['titre-nuit', 'titre-lampe', 'cut-horror', 'sil-horror2', 'in-gouffre', 'in-faille', 'in-equipe', 'in-puits', 'in-cheffe', 'in-eboulis', 'in-bouchon', 'in-camp', 'in-radio', 'in-derriere'];
  root = el('intro', '<div class="shots"></div><i class="voile"></i><i class="bar"></i><i class="bar b"></i><p class="cap"></p><button class="btn pass" data-a="pass">Passer</button>'); document.body.append(root);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v * .85; d.data[i + 2] = v * .6; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); q(root, '.voile').style.setProperty('--g', `url(${c.toDataURL()})`);
  const r = root, end = new Promise(ok => over = ok);
  await Promise.race([Promise.all(keys.map(k => { const i = new Image(); i.src = art(k); return i.decode().catch(() => {}); })), new Promise(ok => setTimeout(ok, 3500)), end]);
  await Promise.race([Promise.all([document.fonts.load('20px Elite'), A.ready('sos-radio'), A.ready('rumble'), A.load('intro')]), new Promise(ok => setTimeout(ok, 2500)), end]);   // au lancement : police et premiers sons
  if (A.locked()) { const h = el('son', 'Touche l’écran pour le son'); r.append(h); addEventListener('pointerdown', () => h.remove(), { once: true }); }   // navigateur : pas de son avant un premier geste
  await Promise.race([run().catch(e => console.warn('intro', e)), end]);
  timers.forEach(clearTimeout); timers = []; typing++; root = null; over = null; A.hush(); A.muet(false); r.classList.add('bye'); setTimeout(() => r.remove(), 600);
}
