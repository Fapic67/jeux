/* Séquence d'introduction : images fixes peintes, en couches, animées par des panoramiques et des zooms (esprit des scènes de Thief, 1998). Aucune vidéo.
   Histoire : une première équipe a disparu ; sa radio n'émet plus que des coups ; l'équipe descend, l'entrée s'effondre ; les coups n'étaient pas la radio.
   play() rend une promesse, résolue à la fin ou quand on passe. */
import { ART } from './art.js';
import * as A from './audio.js';
import { WHO } from './data.js';

const TEAM = [['leader', 'Elle a réuni l’équipe.', 47, 8.5], ['geologue', 'Il lit dans la pierre.', 49, 9.5], ['grimpeur', 'Elle ne tombe jamais.', 51, 9.5], ['plongeur', 'L’eau ne lui fait pas peur.', 58, 7.5], ['eclaireur', 'Elle voit sans être vue.', 59, 14], ['ingenieur', 'Il fait sauter le reste.', 46, 9], ['medecin', 'Elle les ramène vivants.', 55, 9], ['garde', 'Il passe toujours en dernier.', 46, 10]];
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

async function run() {
  // 1. épigraphe
  let s = shot('<p class="epi">« La terre ne rend rien.<br>Elle prête. »<small>Gravé à l’entrée du gouffre de Valnoir</small></p>', 0); A.music('intro', { vol: .5 }); fade(q(s, '.epi'), [[0, 0], [.14, 1], [.9, 1], [1, 0]], 7000); pan(q(s, '.epi'), 'scale(1)', 'scale(1.06)', 7000, 'linear'); await wait(6900);

  // 2. la première équipe : du spéléologue vers toute la caverne, puis la lampe meurt
  s = shot(`<div class="cam">${img('titre-nuit', '', 'full')}${img('titre-lampe', '', 'full lamp')}</div>`, 1200, 'bis'); const cam = q(s, '.cam'); cam.style.transformOrigin = '31% 52%'; pan(cam, 'scale(2.7)', 'scale(1.06)', 9800);
  await wait(700); type('Il y a neuf jours, une première équipe\nest descendue dans le gouffre de Valnoir.'); await wait(4500); hush(); await wait(350);
  fade(q(s, '.lamp'), [[0, 1], [.1, .25], [.16, .9], [.42, .8], [.5, .1], [.58, .7], [.7, 0], [1, 0]], 1500); type('Dès le premier soir, leurs lampes se sont éteintes.'); await wait(3700); hush();

  // 3. la radio : de la main de la cheffe jusqu'à son visage
  s = shot(`<div class="bgd">${img('bg-geologue')}</div><div class="fig" style="left:58vw;top:0">${img('cut-leader', 'height:100vh')}<i class="onde" style="left:91%;top:25%"></i><i class="onde" style="left:91%;top:25%"></i></div>`, 900, 'bis'); pan(q(s, '.bgd'), 'scale(1.5) translate(3%,2%)', 'scale(1.35) translate(-3%,-1%)', 8200, 'linear');
  const ac = q(s, '.fig'); ac.style.transformOrigin = '0 0'; ac.style.setProperty('--w', '1');
  { const W = 100 * 485 / 1100, at = (x, y, z, X, Y) => `translate(${X - x / 100 * W * z}vh,${Y - y * z}vh) scale(${z})`; pan(ac, at(88, 26, 4.6, 8, 48), at(56, 13, 3.1, 6, 42), 7600, 'cubic-bezier(.6,0,.3,1)'); }
  A.sfx.coups(); s.querySelectorAll('.onde').forEach((o, i) => o.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: .8 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 1100, delay: i * 520, iterations: 3, fill: 'both' }));
  await wait(900); type('Depuis, chaque nuit, leur radio s’allume.\nPersonne ne parle.'); await wait(3500); type('On n’entend que des coups.'); await wait(2300); hush();

  // 4. les volontaires : coupes franches, un côté puis l'autre
  for (let i = 0; i < TEAM.length; i++) {
    const [id, tx, x, y] = TEAM[i], left = i % 2, low = id === 'eclaireur', H = low ? 175 : 265, im = ART.img['cut-' + id], W = H * (im ? im.width / im.height : .45);
    s = shot(`<div class="bgd">${img('bg-geologue')}</div><div class="fig" style="left:${left ? 30 : 70}vw;top:44vh">${img('cut-' + id, `height:${H}vh;margin:${-y / 100 * H}vh 0 0 ${-x / 100 * W}vh`)}</div><p class="nom" style="${left ? `left:${id === 'ingenieur' ? 64 : 58}vw` : 'right:56vw;text-align:right'};--c:${WHO[id].c}"><b>${WHO[id].n}</b>${tx}</p>`, 0, 'bis');
    const d = left ? 1 : -1; pan(q(s, '.bgd'), `scale(1.4) translateX(${2.5 * d}%)`, `scale(1.46) translateX(${-2.5 * d}%)`, 3600, 'linear'); pan(q(s, '.fig'), `translateX(${-7 * d}vh) scale(1)`, `translateX(${2 * d}vh) scale(1.1)`, 3600, 'cubic-bezier(.1,.6,.4,1)'); pan(q(s, '.nom'), `translateX(${5 * d}vh)`, 'none', 1900, 'cubic-bezier(.1,.7,.3,1)');
    fade(s, [[0, .2], [.1, 1], [1, 1]], 900); await wait(3200);
  }

  // 5. la descente : l'équipe à contre-jour, puis la voûte s'effondre
  s = shot(`<div class="bgd haut">${img('bg-geologue')}</div><i class="jour"></i><div class="eq">${['garde', 'leader', 'medecin', 'geologue', 'plongeur'].map((k, i) => img('sil-' + k, `height:${[46, 43, 42, 44, 47][i]}vh`)).join('')}</div><div class="roc">${Array.from({ length: 16 }, (_, i) => `<i style="left:${6 + i * 5.7}%;width:${5 + i * 37 % 11}vh;height:${4 + i * 23 % 9}vh"></i>`).join('')}</div><i class="noir"></i>`, 600, 'bis');
  pan(q(s, '.bgd'), 'scale(1.15) translateY(-22%)', 'scale(1.15) translateY(4%)', 3300, 'cubic-bezier(.3,0,.2,1)'); pan(q(s, '.eq'), 'translate(-50%,34vh) scale(1.25)', 'translate(-50%,0) scale(1)', 3300, 'cubic-bezier(.3,0,.2,1)');
  await wait(500); type('À deux cents mètres de fond…'); await wait(2700); A.stopMusic(1.6); A.sfx.rumble(); A.sfx.boom(); A.buzz([200, 80, 300]);
  s.animate(Array.from({ length: 15 }, (_, i) => ({ transform: i === 14 ? 'none' : `translate(${(i % 2 ? 1 : -1) * (1.4 - i * .09)}vh,${(i % 3 - 1) * (1.1 - i * .07)}vh)` })), { duration: 1300 });
  s.querySelectorAll('.roc i').forEach((r, i) => r.animate([{ transform: 'translateY(-30vh) rotate(0)' }, { transform: `translateY(${125 + i % 4 * 12}vh) rotate(${(i % 2 ? 1 : -1) * 260}deg)` }], { duration: 850 + i * 53 % 500, delay: i * 97 % 700, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'both' }));
  fade(q(s, '.jour'), [[0, 1], [.5, .8], [1, 0]], 1500); fade(q(s, '.noir'), [0, 0, .35, .93], 2400); type('…la voûte s’est effondrée derrière eux.'); await wait(3600); hush();

  // 6. les coups, tout près
  s = shot(`<div class="lueur"></div><div class="bete" style="left:63%">${img('sil-horror2', 'height:58vh')}</div><div class="bete" style="left:78%">${img('sil-horror3', 'height:44vh')}</div><div class="bete" style="left:42%">${img('sil-horror', 'height:27vh')}</div>`, 900);
  fade(q(s, '.lueur'), [[0, 0], [.5, .15], [.62, .75], [1, 1]], 4300); s.querySelectorAll('.bete').forEach((b, i) => pan(b, 'scale(.94)', `scale(${1.1 + i * .04})`, 5600, 'linear')); await wait(500); A.sfx.coups(); type('Et les coups ont repris. Tout près.'); await wait(3700); type('Ce n’était pas la radio.', 'mid'); await wait(1900); hush();

  // 7. l'attaque (même scène que dans le jeu), puis la dernière lampe
  s = shot('', 120); document.body.dispatchEvent(new Event('scare')); await wait(2250);
  s = shot(`<div class="cam">${img('titre-nuit', '', 'full')}${img('titre-lampe', '', 'full lamp')}</div>`, 700, 'bis'); { const c = q(s, '.cam'); c.style.transformOrigin = '31% 45%'; pan(c, 'scale(1.1)', 'scale(1.5)', 7000, 'linear'); }
  A.music('intro', { vol: .32, fade: 2, dur: 7 }); await wait(300); type('Il existe une autre sortie.'); await wait(2300); type('Trouvez-la tant qu’il vous reste de la lumière.'); await wait(2800); fade(q(s, '.lamp'), [[0, 1], [.2, .3], [.3, .9], [.6, .15], [.7, .6], [1, 0]], 900); hush(); A.stopMusic(1.8); await wait(900); fade(s, [1, 0], 700); await wait(650);
}

export async function play() {
  if (root) return; const keys = ['titre-nuit', 'titre-lampe', 'bg-geologue', 'cut-leader', 'cut-geologue', 'sil-garde', 'sil-horror2'];
  root = el('intro', '<div class="shots"></div><i class="voile"></i><i class="bar"></i><i class="bar b"></i><p class="cap"></p><button class="btn pass" data-a="pass">Passer</button>'); document.body.append(root);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = v; d.data[i + 1] = v * .85; d.data[i + 2] = v * .6; d.data[i + 3] = 26; } g.putImageData(d, 0, 0); q(root, '.voile').style.setProperty('--g', `url(${c.toDataURL()})`);
  const r = root, end = new Promise(ok => over = ok);
  await Promise.race([Promise.all(keys.map(k => { const i = new Image(); i.src = art(k); return i.decode().catch(() => {}); })), new Promise(ok => setTimeout(ok, 3500)), end]);
  await Promise.race([Promise.all([document.fonts.load('20px Elite'), A.ready('coups'), A.load('intro')]), new Promise(ok => setTimeout(ok, 2500)), end]);   // au lancement : police et premiers sons
  if (A.locked()) { const h = el('son', 'Touche l’écran pour le son'); r.append(h); addEventListener('pointerdown', () => h.remove(), { once: true }); }   // navigateur : pas de son avant un premier geste
  await Promise.race([run().catch(e => console.warn('intro', e)), end]);
  timers.forEach(clearTimeout); timers = []; typing++; root = null; over = null; document.querySelector('.scare')?.remove(); A.hush(); r.classList.add('bye'); setTimeout(() => r.remove(), 600);
}
