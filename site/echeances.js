/* Calcul des échéances d'un achat. Aucune dépendance, aucune donnée envoyée.
   Les dates sont manipulées en UTC à minuit pour éviter les décalages d'heure d'été.

   Règles (vérifiées le 27/12/2026 sur service-public.gouv.fr et justice.fr) :
   - rétractation : 14 jours à partir du lendemain de la livraison, reportés au
     premier jour ouvrable si le dernier tombe un samedi, un dimanche ou un jour férié ;
   - garantie légale de conformité : 2 ans à partir de la délivrance ;
   - présomption : toute la durée pour le neuf, 12 mois pour l'occasion ;
   - facture d'un appareil ou d'un meuble : 5 ans conseillés. */

const JOUR = 86400000;

export function lire(texte) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texte || '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? d : null;
}

export const iso = (d) => d.toISOString().slice(0, 10);
export const plusJours = (d, n) => new Date(d.getTime() + n * JOUR);

export function plusAns(d, n) {
  const r = new Date(Date.UTC(d.getUTCFullYear() + n, d.getUTCMonth(), d.getUTCDate()));
  /* 29 février + n ans : dernier jour de février, pas le 1er mars */
  return r.getUTCMonth() === d.getUTCMonth() ? r : plusJours(r, -1);
}

export function paques(an) {
  const a = an % 19, b = Math.floor(an / 100), c = an % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(an, mois - 1, jour));
}

export function ferie(d) {
  const p = paques(d.getUTCFullYear());
  const fixes = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'];
  return fixes.includes(iso(d).slice(5)) || [1, 39, 50].some((n) => iso(plusJours(p, n)) === iso(d));
}

export function finRetractation(recu) {
  let d = plusJours(recu, 14);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6 || ferie(d)) d = plusJours(d, 1);
  return d;
}

export function echeances({ recu, enLigne, neuf }) {
  return {
    retractation: enLigne ? finRetractation(recu) : null,
    presomption: plusAns(recu, neuf ? 2 : 1),
    garantie: plusAns(recu, 2),
    facture: plusAns(recu, 5),
  };
}

const s = (n, mot) => `${n}\u00a0${mot}${n > 1 && !mot.endsWith('s') ? 's' : ''}`;

export function reste(fin, jour) {
  const n = Math.round((fin - jour) / JOUR);
  if (n < 0) return 'délai passé';
  if (n === 0) return 'dernier jour';
  if (n < 60) return `encore ${s(n, 'jour')}`;
  let mois = (fin.getUTCFullYear() - jour.getUTCFullYear()) * 12 + fin.getUTCMonth() - jour.getUTCMonth();
  if (fin.getUTCDate() < jour.getUTCDate()) mois--;
  const ans = Math.floor(mois / 12), m = mois % 12;
  return 'encore ' + [ans && s(ans, 'an'), m && s(m, 'mois')].filter(Boolean).join(' et ');
}

export const enClair = (d) =>
  d.toLocaleDateString('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');

/* Fichier d'agenda : un rappel par échéance encore à venir */
export function agenda(liste, jour) {
  const brut = (d) => iso(d).replace(/-/g, '');
  const ev = liste.filter((x) => x.date >= jour).map((x) => [
    'BEGIN:VEVENT',
    `UID:${x.id}-${brut(x.date)}@clervio.app`,
    `DTSTAMP:${brut(jour)}T080000Z`,
    `DTSTART;VALUE=DATE:${brut(x.date)}`,
    `DTEND;VALUE=DATE:${brut(plusJours(x.date, 1))}`,
    `SUMMARY:${x.titre}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${x.titre}`, `TRIGGER:-P${x.avance}D`, 'END:VALARM',
    'END:VEVENT',
  ].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Clervio//Echeances//FR', ...ev, 'END:VCALENDAR', ''].join('\r\n');
}
