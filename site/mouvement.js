/* Mouvement de la page de présentation.
   - anneaux : 14 jours de retour, 24 mois de garantie, 60 mois de facture. Les repères
     éteints sont le temps déjà écoulé, d'après la date saisie dans le ticket ;
   - scène : la progression du défilement pilote la lecture, le décompte et la lettre.
   Rien ne tourne hors de l'écran, onglet masqué, ou si l'appareil demande moins d'animations. */
import { enClair, lire, plusJours } from './echeances.js';

const racine = document.documentElement;
const reduit = matchMedia('(prefers-reduced-motion:reduce)');
const bloc = document.querySelector('.ouverture');
const porte = document.querySelector('.porte');
const ticket = porte.querySelector('.ticket');
const toiles = [...bloc.querySelectorAll('canvas')];
const plumes = toiles.map((c) => c.getContext('2d'));
const pause = document.querySelector('.pause');

let L = 0, H = 0, D = 1, cx = 0, cy = 0, R = 0, bord = [0, 0];
let parts = [1, 1, 1], but = [1, 1, 1], eclat = 0, vise = [0, 0], oeil = [0, 0];
let visible = true, boucle = 0, avant = 0, temps = 0;

const ANNEAUX = [{ n: 14, r: .56, v: .11 }, { n: 24, r: .77, v: -.07 }, { n: 60, r: 1, v: .045 }];
const signes = [...'0123456789,€/189'];
const encre = Array.from({ length: 70 }, (_, i) => ({ a: Math.random() * 6.283, t: Math.random(), v: .035 + Math.random() * .05, h: Math.random() * 2 - 1, s: signes[i % signes.length] }));

function mesurer() {
  const b = bloc.getBoundingClientRect(), p = porte.getBoundingClientRect(), t = ticket.offsetTop;
  D = Math.min(devicePixelRatio || 1, 2);
  L = b.width;
  cx = p.left - b.left + p.width / 2;
  cy = p.top - b.top + t + 6;
  R = L > 896 ? Math.min(580, L * .41) : Math.min(p.width * .84, 360);
  bord = [cx - p.width / 2, cx + p.width / 2];
  /* la toile s'arrête sous les anneaux : inutile de repeindre tout le ticket */
  H = Math.min(b.height, cy + R * .4 + 20);
  toiles.forEach((c) => { c.width = L * D; c.height = H * D; c.style.height = `${H}px`; });
}

/* Cercle incliné vu en perspective, avec un léger roulis */
function point(r, a, h = 0) {
  const inc = .15 + oeil[1] * .035, roulis = .13 + oeil[0] * .035;
  const X = Math.cos(a) * r, Z = Math.sin(a) * r, k = 1400 / (1400 - Z);
  const x = X * k, y = (Z * inc - h) * k;
  return [cx + x * Math.cos(roulis) - y * Math.sin(roulis), cy + x * Math.sin(roulis) + y * Math.cos(roulis), Z / R, k];
}

function dessiner() {
  plumes.forEach((g) => { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, L, H); g.lineCap = 'round'; });
  /* sur le papier, l'or clair disparaîtrait : on passe à l'or sombre */
  const papier = (p) => p[2] > 0 && p[0] > bord[0] && p[0] < bord[1] && p[1] > cy - 6;
  ANNEAUX.forEach((o, k) => {
    const r = o.r * R, tour = temps * o.v + k * 1.9, pas = 6.2832 / 120;
    for (let i = 0; i < 120; i++) {
      const a = i * pas, p = point(r, a), q = point(r, a + pas), g = plumes[p[2] > 0 ? 1 : 0];
      g.strokeStyle = `rgba(${papier(p) ? '150,116,30' : '201,168,76'},${.13 + .2 * (p[2] + 1) / 2 + eclat * .4})`;
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    }
    for (let i = 0; i < o.n; i++) {
      const a = tour + (i / o.n) * 6.2832, reste = (i + .5) / o.n <= parts[k];
      const p = point(r, a), h = point(r, a, reste ? 15 : 5), g = plumes[p[2] > 0 ? 1 : 0];
      const f = (p[2] + 1) / 2;
      g.strokeStyle = reste ? `rgba(${papier(p) ? '150,116,30' : '237,216,112'},${.3 + .7 * f})` : `rgba(171,163,148,${.1 + .22 * f})`;
      g.lineWidth = (reste ? 1.7 : 1) * p[3];
      g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(h[0], h[1]); g.stroke();
      if (reste && i === Math.ceil(parts[k] * o.n - .5) - 1) {
        /* dernier repère allumé : l'échéance */
        const l = g.createRadialGradient(h[0], h[1], 0, h[0], h[1], 20);
        l.addColorStop(0, `rgba(255,244,190,${.35 + .6 * f})`); l.addColorStop(1, 'rgba(237,216,112,0)');
        g.fillStyle = l; g.fillRect(h[0] - 20, h[1] - 20, 40, 40);
      }
    }
  });
  /* l'encre quitte le ticket et rejoint le temps */
  encre.forEach((e) => {
    const r = R * (.3 + e.t * .95), a = e.a + e.t * 2.4 + temps * .05, p = point(r, a, 12 + Math.sin(e.t * 3.14) * 55 * (1 + e.h));
    const g = plumes[p[2] > .1 ? 1 : 0], o = Math.sin(e.t * 3.1416) * (.3 + .5 * (p[2] + 1) / 2);
    g.fillStyle = `rgba(${papier(p) ? '93,102,240' : '159,166,255'},${o})`;
    g.font = `${Math.round(11 * p[3] + 2)}px "Anonymous Pro",monospace`;
    g.fillText(e.s, p[0], p[1]);
  });
}

function image(t) {
  boucle = 0;
  const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t; temps += dt * (1 + eclat * 9);
  eclat *= Math.exp(-dt * 2.6);
  parts = parts.map((p, i) => p + (but[i] - p) * (1 - Math.exp(-dt * 4)));
  oeil = oeil.map((p, i) => p + (vise[i] - p) * (1 - Math.exp(-dt * 3)));
  encre.forEach((e) => { e.t += dt * e.v * (1 + eclat * 6); if (e.t > 1) { e.t = 0; e.a = Math.random() * 6.283; } });
  dessiner();
  tourner();
}
const arret = () => reduit.matches || racine.classList.contains('calme');
function tourner() {
  if (!boucle && visible && !document.hidden && !arret()) boucle = requestAnimationFrame(image);
}
function figer() { parts = [...but]; dessiner(); }

document.addEventListener('delais', (e) => {
  but = e.detail;
  if (arret()) return figer();
  eclat = 1;
  ticket.classList.remove('lu'); void ticket.offsetWidth; ticket.classList.add('lu');
  tourner();
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; tourner(); }).observe(bloc);
new ResizeObserver(() => { mesurer(); dessiner(); }).observe(bloc);
document.addEventListener('visibilitychange', () => { avant = performance.now(); tourner(); });
if (matchMedia('(hover:hover)').matches) {
  bloc.addEventListener('pointermove', (e) => { vise = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; });
}

/* ── Scène ── */
const scene = document.querySelector('.scene');
const visuel = scene.querySelector('.visuel');
const etapes = [...scene.querySelectorAll('.etapes li')];
const nombre = scene.querySelector('.v-temps strong'), date = scene.querySelector('.v-temps em');
const lettre = visuel.querySelector('.lettre'), entier = lettre.textContent;
const achat = lire('2025-10-24'), panne = 422, total = 730;
const borne = (x) => Math.max(0, Math.min(1, x));
let dernier = -1, attente = false;

function jouer() {
  attente = false;
  if (!racine.classList.contains('anime')) return;
  const b = scene.getBoundingClientRect(), p = borne(-b.top / (b.height - innerHeight));
  if (p === dernier) return;
  dernier = p;
  const s = borne(p / .27), dedans = borne((p - .36) / .3), c = borne((p - .7) / .24);
  const v = { '--a': borne(p / .16), '--s': s, '--b': dedans, '--c': c, '--t': borne((dedans - .12) / .75) * panne / total };
  for (const k in v) visuel.style.setProperty(k, v[k]);
  const j = Math.round(borne((dedans - .12) / .75) * panne);
  nombre.textContent = total - j;
  date.textContent = enClair(plusJours(achat, j));
  const n = Math.round(borne((c - .15) / .85) * entier.length);
  const reste = document.createElement('span'), curseur = document.createElement('span');
  reste.className = 'reste'; reste.textContent = entier.slice(n);
  curseur.className = 'curseur';
  lettre.replaceChildren(entier.slice(0, n), ...(n < entier.length ? [curseur, reste] : []));
  const e = p < .37 ? 0 : p < .7 ? 1 : 2;
  etapes.forEach((l, i) => l.classList.toggle('actif', i === e));
}
function demander() { if (!attente) { attente = true; requestAnimationFrame(jouer); } }
addEventListener('scroll', demander, { passive: true });
addEventListener('resize', demander);

/* ── Marche et arrêt ── */
function regler() {
  const non = arret();
  racine.classList.toggle('anime', !non);
  pause.hidden = reduit.matches;
  pause.textContent = non ? 'Relancer les animations' : 'Arrêter les animations';
  dernier = -1;
  if (non) { lettre.textContent = entier; figer(); } else { avant = performance.now(); jouer(); tourner(); }
}
pause.addEventListener('click', () => { racine.classList.toggle('calme'); regler(); });
reduit.addEventListener('change', regler);
mesurer();
regler();
document.fonts?.ready.then(() => { mesurer(); dessiner(); });
