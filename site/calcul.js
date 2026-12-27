import { agenda, echeances, enClair, iso, lire, reste } from './echeances.js';

const f = document.getElementById('achat');
const $ = (id) => document.getElementById(id);
const n = new Date();
const jour = new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
let rappels = [];

function ligne(id, fin) {
  const l = $(id);
  l.hidden = false;
  l.classList.toggle('passe', fin < jour);
  l.querySelector('dd').textContent = enClair(fin);
  l.querySelector('small').textContent = reste(fin, jour);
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

  if (enLigne) ligne('l-retour', e.retractation);
  else {
    $('l-retour').classList.remove('passe');
    $('l-retour').querySelector('dd').textContent = 'selon le magasin';
    $('l-retour').querySelector('small').textContent = 'la loi ne l’impose pas';
  }
  if (neuf) $('l-preuve').hidden = true; else ligne('l-preuve', e.presomption);
  ligne('l-garantie', e.garantie);
  ligne('l-facture', e.facture);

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
