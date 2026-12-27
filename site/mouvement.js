/* Mise en scène de la page de présentation.
   - les factures en 3D suivent le défilement, de l'ouverture au calculateur ; la première imprime les dates saisies ;
   - le téléphone tourne et change d'écran à chaque étape.
   Rien ne tourne hors de l'écran, onglet masqué, ou si l'appareil demande moins d'animations. */
const racine = document.documentElement;
const reduit = matchMedia('(prefers-reduced-motion:reduce)');
const large = matchMedia('(min-width:56rem)');
const pause = document.querySelector('.pause');
const nuit = document.querySelector('.nuit'), toile = nuit.querySelector('canvas');
const calcul = document.getElementById('calcul');
const borne = (x) => Math.max(0, Math.min(1, x));
const doux = (x) => { x = borne(x); return x * x * (3 - 2 * x); };
const mixer = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));
const arret = () => reduit.matches || racine.classList.contains('calme');

/* ── Factures ── */
const VUES = {
  large: [
    { x: 1.75, y: .05, z: 0, lacet: -.4, roulis: .1, vrille: .2, recul: 9, voile: 0, ecart: 0, retrait: 0 },
    { x: 2, y: -.1, z: 0, lacet: .35, roulis: -.08, vrille: .2, recul: 7.8, voile: 0, ecart: .35, retrait: 1 },
  ],
  etroit: [
    { x: .1, y: -1.95, z: 0, lacet: -.35, roulis: .1, vrille: .2, recul: 12.4, voile: 0, ecart: 0, retrait: 0 },
    { x: .2, y: .3, z: 0, lacet: .35, roulis: -.08, vrille: .2, recul: 10, voile: .9, ecart: .3, retrait: 1 },
  ],
};
let volee = null, visible = true, boucle = 0, avant = 0, temps = 0, eclat = 0;
let suivi = 0, vise = [0, 0], oeil = [0, 0], echelle = 1, images = 0, cumul = 0;

function mesurer() {
  if (!volee) return false;
  const d = Math.min(devicePixelRatio || 1, large.matches ? 1.75 : 2) * echelle;
  return volee.dimensionner(toile.clientWidth * d, toile.clientHeight * d);
}
/* 0 pendant l'ouverture, 1 quand le calculateur est en place */
const progres = () => doux(1 - (calcul.getBoundingClientRect().top - innerHeight * .1) / (innerHeight * .9));
function dessiner() {
  const v = VUES[large.matches ? 'large' : 'etroit'];
  const e = mixer(v[0], v[1], suivi);
  const depart = arret() ? 9 : temps;
  e.front = -.2 + 1.14 * doux((depart - 1) / 3.4);
  e.lueur = doux((depart - 2.2) / 2) * (1 + eclat * 2.2);
  e.ox = oeil[0] * .55; e.oy = -oeil[1] * .3;
  e.x += (1 - doux(depart / 2.2)) * .9; e.recul += (1 - doux(depart / 2.6)) * 1.6;
  volee.rendre(temps, e);
}
function image(t) {
  boucle = 0;
  const ms = t - avant, dt = Math.min(.05, ms / 1000 || 0); avant = t; temps += dt;
  eclat *= Math.exp(-dt * 1.7);
  suivi += (progres() - suivi) * (1 - Math.exp(-dt * 5));
  oeil = oeil.map((p, i) => p + (vise[i] - p) * (1 - Math.exp(-dt * 2.4)));
  dessiner();
  /* appareil modeste : on réduit la finesse du rendu, puis on fige plutôt que de saccader */
  if (ms < 200) { cumul += ms; images++; }
  if (images === 45) {
    const moyenne = cumul / 45; images = cumul = 0;
    if (moyenne > 24 && echelle > .5) { echelle *= .78; mesurer(); }
    else if (moyenne > 55 && temps > 6) { temps = Math.max(temps, 9); suivi = progres(); dessiner(); volee.fige = true; return; }
  }
  tourner();
}
function tourner() { if (volee && !volee.fige && !boucle && visible && !document.hidden && !arret()) boucle = requestAnimationFrame(image); }

async function allumer() {
  if (volee || reduit.matches || navigator.connection?.saveData) return;
  const { creer } = await import('./factures.js');
  await Promise.all([400, 500, 600].map((g) => document.fonts.load(`${g} 40px "DM Sans"`)));
  volee = creer(toile);
  if (!volee) return;
  volee.droits([['Changer d’avis', '14 jours'], ['Garantie légale', '2 ans'], ['Garder la facture', '5 ans']]);
  if (!mesurer()) { volee = null; return; } // image fixe
  suivi = progres(); dessiner();
  racine.classList.add('vivant');
  toile.addEventListener('webglcontextlost', (e) => { e.preventDefault(); volee = null; racine.classList.remove('vivant'); });
  avant = performance.now(); tourner();
}
let attente3d = 0;
document.addEventListener('delais', (e) => {
  clearTimeout(attente3d);
  attente3d = setTimeout(() => { if (!volee) return; volee.droits(e.detail); eclat = 1; if (arret() || volee.fige) dessiner(); }, 140);
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; avant = performance.now(); tourner(); }).observe(nuit);
new ResizeObserver(() => { mesurer(); if (volee) dessiner(); }).observe(toile);
document.addEventListener('visibilitychange', () => { avant = performance.now(); tourner(); });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { vise = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });

/* ── Téléphone ── */
const scene = document.querySelector('.scene'), plateau = scene.querySelector('.plateau');
const etapes = [...scene.querySelectorAll('.etapes li')];
let dernier = -1, demande = false;
function jouer() {
  demande = false;
  racine.classList.toggle('defile', scrollY > 24);
  if (volee?.fige) { suivi = progres(); dessiner(); }
  if (!racine.classList.contains('anime')) return;
  const b = scene.getBoundingClientRect(), p = borne(-b.top / (b.height - innerHeight));
  if (p === dernier) return;
  dernier = p;
  const s = plateau.style, un = doux((p - .2) / .09), deux = doux((p - .45) / .09), trois = doux((p - .7) / .09);
  s.setProperty('--e1', un); s.setProperty('--e2', deux); s.setProperty('--e3', trois);
  s.setProperty('--ry', `${-30 + 26 * doux(p / .15) + 22 * un - 30 * deux + 26 * trois}deg`);
  s.setProperty('--rx', `${12 - 9 * doux(p / .15) + 2 * un}deg`);
  s.setProperty('--p', p);
  const n = p < .245 ? 0 : p < .495 ? 1 : p < .745 ? 2 : 3;
  etapes.forEach((l, i) => l.classList.toggle('actif', i === n));
  plateau.dataset.etape = n;
}
const demander = () => { if (!demande) { demande = true; requestAnimationFrame(jouer); } };
addEventListener('scroll', demander, { passive: true });
addEventListener('resize', () => { dernier = -1; demander(); });

/* ── Marche et arrêt ── */
function regler() {
  const non = arret();
  racine.classList.toggle('anime', !non);
  pause.hidden = reduit.matches;
  pause.textContent = non ? 'Relancer les animations' : 'Arrêter les animations';
  dernier = -1; jouer();
  if (volee && non) dessiner();
  avant = performance.now(); tourner();
}
pause.addEventListener('click', () => { racine.classList.toggle('calme'); regler(); });
reduit.addEventListener('change', () => { regler(); allumer(); });
regler();
if (document.readyState === 'complete') allumer(); else addEventListener('load', allumer);
