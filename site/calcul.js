import { agenda, echeances, enClair, iso, lire, reste } from './echeances.js';

const f = document.getElementById('achat');
const $ = (id) => document.getElementById(id);
const n = new Date();
const jour = new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
let rappels = [];
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('calme');

/* La date se décode à l'écran ; les lecteurs d'écran reçoivent directement la valeur finale */
const minuteurs = new WeakMap();
function afficher(dd, texte) {
  const [lu, vu] = dd.children;
  if (lu.textContent === texte) return;
  lu.textContent = texte;
  cancelAnimationFrame(minuteurs.get(dd));
  if (calme()) { vu.textContent = texte; return; }
  const debut = performance.now(), hasard = '0123456789/:-';
  (function image(t) {
    const fixe = Math.max(0, Math.floor((t - debut - 250) / 28));
    vu.textContent = [...texte].map((c, i) => (i < fixe || c === ' ' ? c : hasard[Math.floor(Math.random() * hasard.length)])).join('');
    if (fixe < texte.length) minuteurs.set(dd, requestAnimationFrame(image));
  })(debut);
}

function ligne(id, fin, recu) {
  const l = $(id);
  l.hidden = false;
  l.classList.toggle('passe', fin < jour);
  afficher(l.querySelector('dd'), enClair(fin));
  const part = Math.max(0, Math.min(1, (fin - jour) / (fin - recu)));
  l.querySelector('.jauge').style.setProperty('--r', part);
  l.querySelector('small').textContent = reste(fin, jour);
  return part;
}

function calculer() {
  const recu = lire(f.recu.value);
  const erreur = !recu ? 'Indiquez la date de réception.' : recu > jour ? 'Choisissez la date du jour ou une date passée.' : '';
  $('erreur').textContent = erreur;
  f.recu.setAttribute('aria-invalid', String(!!erreur));
  $('resultat').hidden = !!erreur;
  if (erreur) return;

  const enLigne = f.lieu.value === 'ligne', neuf = f.etat.value === 'neuf';
  const e = echeances({ recu, enLigne, neuf });

  let retour = 0;
  if (enLigne) retour = ligne('l-retour', e.retractation, recu);
  else {
    $('l-retour').classList.remove('passe');
    afficher($('l-retour').querySelector('dd'), 'selon le magasin');
    $('l-retour').querySelector('.jauge').style.setProperty('--r', 0);
    $('l-retour').querySelector('small').textContent = 'la loi ne l’impose pas';
  }
  if (neuf) $('l-preuve').hidden = true; else ligne('l-preuve', e.presomption, recu);
  const garantie = ligne('l-garantie', e.garantie, recu), facture = ligne('l-facture', e.facture, recu);
  document.dispatchEvent(new CustomEvent('delais', { detail: [retour, garantie, facture] }));

  rappels = [
    enLigne && { id: 'retour', date: e.retractation, titre: 'Dernier jour pour changer d’avis sur mon achat', avance: 2 },
    { id: 'garantie', date: e.garantie, titre: 'Fin de la garantie légale de mon achat', avance: 30 },
  ].filter(Boolean);
  $('agenda').hidden = !rappels.some((r) => r.date >= jour);
}

$('agenda').addEventListener('click', () => {
  const u = URL.createObjectURL(new Blob([agenda(rappels, jour)], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: u, download: 'clervio-rappels.ics' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
});

f.recu.max = iso(jour);
if (!f.recu.value) f.recu.value = iso(jour);
f.addEventListener('input', calculer);
f.addEventListener('submit', (e) => e.preventDefault());
calculer();
