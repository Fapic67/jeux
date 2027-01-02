/* Textes du jeu. NAME = titre provisoire : à changer ici, dans index.html et dans manifest.webmanifest. */
import { ART } from "./art.js";
export const NAME = 'Until Dark';
export const WHO = {
  plongeur: { n: 'Plongeur', c: '#e6d34a', ic: 'dive', act: ['Plonger', 2, 'Disparais sous une tuile inondable. À ton prochain tour, ressors sur n’importe quelle autre.'], pas: ['Amphibie', 'Les inondations ne te blessent pas. Tu entres dans l’eau en marchant.'] },
  eclaireur: { n: 'Éclaireuse', f: 1, c: '#b48cf0', ic: 'eye', act: ['Guide', 0, 'Trois fois par partie, défausse la tuile piochée et prends la suivante.'], pas: ['Furtivité', 'Les horreurs ne te voient pas et ne te blessent pas.'] },
  geologue: { n: 'Géologue', c: '#c8a27a', ic: 'dig', act: ['Excaver', 1, 'Dégage un éboulis sur ta tuile ou une tuile voisine.'], pas: ['Intuition', 'Une tuile d’avance : choisis toujours laquelle des deux poser.'] },
  ingenieur: { n: 'Ingénieur', c: '#5b9cf2', ic: 'dynamite', act: ['Démolition', 2, 'Trois fois par partie, ouvre une paroi. L’explosion provoque un éboulement.'], pas: ['Prudent', 'Un éboulement ne te coûte qu’un point de vie.'] },
  grimpeur: { n: 'Grimpeuse', f: 1, c: '#d07ad6', ic: 'rope', act: ['S’assurer', 1, 'Pose une corde sur ta corniche ou ta chute, sans jet.'], pas: ['Agilité', 'Tu passes boyaux et éboulis en marchant.'] },
  medecin: { n: 'Médecin', f: 1, c: '#e4f1ee', ic: 'heal', act: ['Soigner · Sprinter', 1, 'Rends un point de vie à un autre, ou déplace-toi de deux tuiles.'], pas: ['Toujours prête', 'Ses deux capacités ne coûtent qu’un point d’action.'] },
  garde: { n: 'Garde du corps', c: '#f0604f', ic: 'shield', act: ['Repousser', 1, 'Élimine une horreur sur une tuile voisine.'], pas: ['Protéger', 'Cinq points de vie. Ceux qui partagent ta tuile sont à l’abri des dangers.'] },
  leader: { n: 'Cheffe', f: 1, c: '#6fcf7c', ic: 'lead', act: ['Diriger', 1, 'Une fois par tour, un autre joue aussitôt une action à 1 point.'], pas: ['Expérimentée', '+1 à tous tes jets de dé.'] },
};
export const TILE = {
  start: ['Gouffre', 1, 'Le point de chute. Aucun danger particulier.'],
  exit: ['Sortie', 1, 'Cachée dans les six dernières tuiles. On y est en sécurité. Le bouton Sortir quitte la grotte pour de bon.'],
  plain: ['Galerie', 16, 'Rien à signaler.'],
  flood: ['Inondable', 8, 'Inondation : 1 blessure. Ensuite il faut nager pour y entrer.'],
  gas: ['Émanations', 8, 'Gaz : 2 blessures, et autant en y entrant jusqu’au prochain danger.'],
  cave: ['Éboulement', 12, 'S’effondre si le dé tombe sur l’un de ses deux chiffres : 3 blessures.'],
  horror: ['Tanière', 8, 'Les horreurs apparaissent ici. Ne finis pas ton tour dessus.'],
  squeeze: ['Boyau', 3, '2 points d’action pour s’y glisser. Découvert en explorant, on y entre sans supplément.'],
  ledge: ['Crevasse', 3, 'Infranchissable sans corde.'],
  slide: ['Toboggan', 3, 'On glisse en bas dès qu’on y entre. On ne remonte pas sans corde.'],
  rough: ['Terrain accidenté', 3, 'Jet de dé en entrant, sinon 1 blessure.'],
};
/* FAQ du livret : chaque réponse décrit ce que fait engine.js ; à corriger si une règle change. */
export const FAQ = [
  ['Se déplacer', [
    ['Découvrir ou Explorer, quelle différence ?', 'Découvrir pose la tuile et tu restes où tu es : 1 point. Explorer la pose et t’y fait entrer aussitôt, pour 1 point aussi. C’est plus rapide, mais tu entres sans savoir sur quoi tu tombes.'],
    ['Pourquoi entrer dans un boyau ne coûte parfois qu’un point ?', 'Si tu le découvres en explorant, tu y entres dans la foulée. Un boyau déjà posé coûte 2 points, sauf pour la grimpeuse, qui y passe en marchant.'],
    ['Comment passer une crevasse ?', 'Il faut une corde, dans les deux sens. Sans elle, tu restes du côté par lequel tu es arrivé. Une corde posée reste en place et sert à tout le monde.'],
    ['Peut-on remonter un toboggan ?', 'Pas sans corde. Dès que tu entres sur la tuile, même en explorant, tu glisses en bas : tu peux continuer devant toi, mais plus revenir par le haut. Une corde posée depuis le bas rouvre le passage à tout le monde.'],
    ['Pourquoi une tuile piochée est-elle défaussée ?', 'Elle aurait fermé la grotte, sans plus aucun passage à explorer. Le jeu prend la suivante, sans te coûter de point.'],
  ]],
  ['Blessures et soins', [
    ['Peut-on soigner quelqu’un sous un éboulis ?', 'Pas s’il est inconscient : il faut d’abord dégager la tuile. Dégager coûte 2 points, 1 pour le géologue, depuis la tuile elle-même ou une tuile voisine reliée.'],
    ['Peut-on se soigner soi-même ?', 'Oui, tant que tu es conscient : 2 points d’action pour un point de vie. Le médecin soigne les autres pour 1 point, mais paie 2 pour se soigner.'],
    ['Que risque un inconscient ?', 'Plus rien tant qu’il reste des lampes : ni les dangers ni les horreurs ne le touchent. Un seul point de vie rendu suffit à le relever. Mais s’il est encore là quand les lampes sont vides, il lance le dé comme les autres.'],
    ['De quoi le garde du corps protège-t-il ?', 'De l’eau, du gaz, des éboulements et des secousses, pour ceux qui partagent sa tuile. Pas des horreurs, ni du terrain accidenté, ni du prix d’un effort. Et il ne se protège pas lui-même.'],
  ]],
  ['Dangers et horreurs', [
    ['Le gaz reste-t-il longtemps ?', 'Jusqu’à la prochaine carte Danger. D’ici là, entrer sur une tuile à émanations coûte 2 points de vie, même si tu viens de la découvrir en explorant.'],
    ['L’eau redescend-elle ?', 'Non. Une tuile inondée le reste jusqu’à la fin. Y entrer coûte 2 points d’action, sauf pour le plongeur, et elle peut encore blesser à la prochaine inondation.'],
    ['Qui les horreurs poursuivent-elles ?', 'La proie la plus proche, à sept tuiles de chemin au plus. Ni l’eau, ni les éboulis, ni les crevasses ne les arrêtent. Sans proie à portée, elles disparaissent. Il n’y en a jamais plus de trois.'],
    ['Combien de temps reste-t-on caché ?', 'Jusqu’à la fin de la manche. Il faut réussir un jet. Si tu t’es caché à tes deux derniers tours, tu réussis d’office au troisième.'],
  ]],
  ['La partie', [
    ['Que comptent la lampe et la pile de tuiles ?', 'La lampe : les manches qui restent avant le noir. La pile : les tuiles à découvrir. La sortie est parmi les six dernières.'],
    ['Que se passe-t-il quand la lampe est vide ?', 'La partie continue. À chaque fin de manche, tous ceux qui ne sont pas sur la sortie lancent le dé : 4 ou plus, sinon ils sont dévorés.'],
    ['L’effort est-il sans risque ?', 'Non. Il donne un point d’action de plus, une fois par tour. À la fin du tour, un jet raté coûte un point de vie.'],
    ['Que se passe-t-il quand j’atteins la sortie ?', 'Tu es à l’abri de tout. Tu peux rester sur la tuile, retourner aider les autres, ou toucher Sortir. C’est gratuit, mais définitif : tu es sauvé et tu ne joues plus.'],
    ['Quand la partie s’arrête-t-elle ?', 'Quand tous les survivants sont sur la sortie, ou quand plus personne n’est conscient dans la grotte, les autres étant sortis. Ceux qui restent en bas comptent comme abandonnés.'],
  ]],
];
export const CARD = {
  tremor: ['Secousse', 'tremor', 'Chacun lance le dé : 4 ou plus, sinon 1 blessure.'], flood: ['Inondation', 'water', 'L’eau monte sur toutes les tuiles inondables.'], gas: ['Émanations', 'gas', 'Le gaz envahit les tuiles vertes.'],
  cavein: ['Éboulement', 'cave', 'Le dé désigne les tuiles qui s’effondrent.'], horror: ['Horreur', 'horror', 'Elles avancent. Une autre arrive.'], out: ['Plus de lampe', 'lamp', 'Hors de la sortie, chacun lance le dé à chaque manche. Raté : dévoré.'],
};
export const ACT = {
  reveal: ['Découvrir', 'eye'], explore: ['Explorer', 'explore'], move: ['Avancer', 'boot'], swim: ['Nager', 'swim'], squeeze: ['Se glisser', 'squeeze'], run: ['Courir', 'run'], sprint: ['Sprinter', 'run'], heal: ['Soigner', 'heal'], dig: ['Dégager', 'dig'], rope: ['Corde', 'rope'], hide: ['Se cacher', 'hide'], repel: ['Repousser', 'repel'], dive: ['Plonger', 'dive'], surface: ['Remonter', 'surface'], blast: ['Dynamite', 'dynamite'], lead: ['Diriger', 'lead'], sortir: ['Sortir', 'exit'], exert: ['Se dépasser', 'exert'], end: ['Fin du tour', 'end'],
};
export const WHY = { rope: 'pose la corde', hide: 'se cache', exert: 'paie son effort', rough: 'terrain accidenté', tremor: 'secousse', out: 'dans le noir' };
export const HURT = { flood: 'l’eau', gas: 'le gaz', cavein: 'l’éboulement', horror: 'l’horreur', exert: 'l’effort', rough: 'les roches', tremor: 'la secousse' };
export const MEDAL = { or: ['Or', 'Tout le monde est dehors.'], argent: ['Argent', 'Un des vôtres est resté en bas.'], bronze: ['Bronze', 'Deux des vôtres sont restés en bas.'], defaite: ['Perdus', 'La grotte a gardé trop d’entre vous.'] };
export const DIFF = { normal: 'Normal', avance: 'Avancé', expert: 'Expert' };
/* Buste provisoire, remplacé par art/portrait-<id>.webp */
const GEAR = {
  plongeur: '<path d="M37 40h26v11q0 4-5 4h-4l-4-4-4 4h-4q-5 0-5-4z" fill="#10262e" stroke="C" stroke-width="2"/><path d="M66 50c10 6 10 26 2 36" fill="none" stroke="#1b2f38" stroke-width="5"/>',
  eclaireur: '<path d="M32 38c-4 12-3 22 0 28M68 38c4 12 3 22 0 28" stroke="C" stroke-width="6" fill="none" stroke-linecap="round"/>',
  geologue: '<circle cx="42" cy="47" r="6" fill="none" stroke="#d8c7a2" stroke-width="2"/><circle cx="58" cy="47" r="6" fill="none" stroke="#d8c7a2" stroke-width="2"/><path d="M48 47h4" stroke="#d8c7a2" stroke-width="2"/>',
  ingenieur: '<path d="M70 92V66h5v26M77 92V66h5v26" stroke="#e06a4a" stroke-width="5"/><path d="M76 64c0-7 5-7 6-12" fill="none" stroke="#e9d6a0" stroke-width="1.5"/>',
  grimpeur: '<path d="M26 74c14 10 34 10 50 22M26 82c14 10 30 10 44 20" stroke="#e8c78a" stroke-width="3.5" fill="none"/>',
  medecin: '<path d="M66 82h12M72 76v12" stroke="#e35a4d" stroke-width="4.5"/>',
  garde: '<path d="M39 60q11 9 22 0v5q-11 8-22 0z" fill="#20160f"/>',
  leader: '<path d="M22 100V62h5v38M20 62h9v14h-9z" fill="#0f1c14" stroke="C" stroke-width="1.5"/>',
};
/* Fiche animée : décor (celui du géologue pour tous, à la demande de l'utilisateur) et personnage détouré (cut-<id>). LAMP = place de la lampe dans l'image détourée, en %, puis taille du halo, puis place d'une 2e lampe (à remplir pour chacun, casque ou non). */
export const LAMP = { geologue: [60, 4.4], leader: [62.5, 22, 46], eclaireur: [71, 8], garde: [61, 24.7, 40], medecin: [42.3, 5.1, 52, 73.7, 6], ingenieur: [61.3, 23.5, 42], plongeur: [74.1, 26.9, 46], grimpeur: [66.9, 23.8, 44] };
/* cadrage particulier (accroupie, fusil qui dépasse) : haut et hauteur sur la fiche (en %), taille du pion par rapport aux autres, centre en x sur la fiche */
export const POSE = { eclaireur: [30, 65, .68], garde: [6, 116, 1.03], ingenieur: [10, 108, 1, 40] };
/* largeur des images détourées pour 1100 de haut : Firefox ne la déduit pas de l'image quand la hauteur est en % */
export const LARG = { eclaireur: 826, garde: 560, geologue: 501, grimpeur: 485, ingenieur: 555, leader: 485, medecin: 414, plongeur: 453 };
/* visage sur l'image détourée, en % : centre x, centre y, hauteur de la tête ; sert au zoom lent de la fiche */
export const FACE = { garde: [46, 10, 16], leader: [47, 8.5, 16], plongeur: [58, 7.5, 15.5], grimpeur: [51, 9.5, 17], ingenieur: [46, 9, 17], medecin: [55, 9, 18], geologue: [49, 9.5, 18.5], eclaireur: [59, 14, 28] };
function zoom(id) { const [x, y, h] = FACE[id] || [50, 9, 17], [top, H] = POSE[id] || [8, 116]; return `transform-origin:${x}% ${y}%;--zx:${50 - x}%;--zy:${((38 - top) / H * 100 - y).toFixed(1)}%;--zk:${(3800 / h / H).toFixed(2)}`; }
export function live(id, show) {
  const c = ART.url('cut-' + id), b = ART.url('bg-' + id) || ART.url('bg-geologue'); if (!c || !b) return portrait(id, '', true); const l = LAMP[id] || [55, 5];
  return `<div class="live ${show ? 'show' : ''}"><div class="lbg"><img src="${b}" alt=""><i class="fog"></i></div><div class="lpar" style="aspect-ratio:${LARG[id] || 500}/1100${POSE[id] ? `;top:${POSE[id][0]}%;height:${POSE[id][1]}%;left:${POSE[id][3] || 47}%` : ''}"><div class="zoom" style="${zoom(id)}"><div class="lid"><img class="sil" src="${ART.url('sil-' + id) || c}" alt=""><img class="pic" src="${c}" alt="">${[l, l[3] && [l[3], l[4], l[2]]].filter(Boolean).map(q => `<i class="lbeam" style="left:${q[0]}%;top:${q[1]}%;width:${q[2] || 78}%"></i>`).join('')}</div></div></div><i class="fog f2"></i></div>`;
}
export function portrait(id, cls = '', full = false) {
  const w = WHO[id], u = (full && ART.url('full-' + id)) || ART.url('portrait-' + id);
  if (u) return `<img class="pt ${cls}" src="${u}" alt="">`;
  const c = w.c, G = 'g' + id;
  return `<svg class="pt ${cls}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><radialGradient id="${G}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="${c}" stop-opacity=".62"/><stop offset=".5" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="#050a10"/></radialGradient><linearGradient id="${G}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b4152"/><stop offset="1" stop-color="#070d13"/></linearGradient><radialGradient id="${G}l"><stop offset="0" stop-color="#fffbe6"/><stop offset=".25" stop-color="#ffe3a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient></defs>
<rect width="100" height="100" fill="#060c13"/><rect width="100" height="100" fill="url(#${G})"/>
<path d="M0 0h100v22L92 12l-7 20-9-24-10 12-8-14-12 10L34 4l-8 22L16 8 6 34 0 20z" fill="#04080d" opacity=".85"/>
<path d="M12 104c0-22 12-31 27-34l11 7 11-7c15 3 27 12 27 34z" fill="url(#${G}b)" stroke="${c}" stroke-opacity=".5"/>
<path d="M42 60h16v12l-8 6-8-6z" fill="#1a2732"/><path d="M34 40c0 17 7 27 16 27s16-10 16-27z" fill="#33485a"/><path d="M50 67c9 0 16-10 16-27H54c4 10 2 20-4 27z" fill="#131f2a"/>
${GEAR[id].replaceAll('"C"', `"${c}"`)}
<path d="M30 41c0-15 8-23 20-23s20 8 20 23q-20-6-40 0z" fill="${c}"/><path d="M52 18c11 1 18 9 18 23q-6-2-12-3c1-9-1-16-6-20z" fill="#000" opacity=".28"/><path d="M28 41q22-8 44 0l-1 4q-21-7-42 0z" fill="#0b131b"/>
<circle cx="50" cy="29" r="24" fill="url(#${G}l)"/><circle cx="50" cy="29" r="4.5" fill="#fffdf2"/></svg>`;
}

