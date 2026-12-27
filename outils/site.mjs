/* Génère les pages publiques : node outils/site.mjs
   Sortie : decouvrir/, guides/, sitemap.xml, robots.txt */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, VERIFIE } from './guides.mjs';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_SITE = 'https://clervio.app';

const ecrire = (f, t) => {
  const p = path.join(RACINE, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, t);
};
/* Espaces insécables devant la ponctuation double et dans les nombres */
const fr = (t) => t.replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (ans?|jours?|mois|clics)\b/g, '$1\u00a0$2');
const att = (t) => fr(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function page({ chemin, titre, description, corps, script = '', donnees }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${fr(titre)}</title>
<meta name="description" content="${att(description)}">
<link rel="canonical" href="${URL_SITE}${chemin}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Clervio">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${att(titre)}">
<meta property="og:description" content="${att(description)}">
<meta property="og:url" content="${URL_SITE}${chemin}">
<meta property="og:image" content="${URL_SITE}/site/partage.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#080709">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preload" href="/site/polices/dmsans.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/site/site.css">
${donnees ? `<script type="application/ld+json">${JSON.stringify(donnees)}</script>\n` : ''}</head>
<body>
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="entete"><nav class="large" aria-label="Navigation principale">
<a class="marque" href="/decouvrir">CLERVIO</a>
<a class="guides" href="/guides">Guides</a>
<a class="bouton" href="/">Ouvrir l’appli</a>
</nav></header>
<main id="contenu">
${fr(corps)}
</main>
<footer class="pied"><div class="large">
<div><p>Clervio range vos achats, suit leurs garanties et prépare vos réclamations. Les guides sont une information générale, pas un conseil juridique.</p></div>
<ul>${GUIDES.map((g) => `<li><a href="/guides/${g.slug}">${fr(g.titre.split(' : ')[0])}</a></li>`).join('')}</ul>
<ul><li><a href="/decouvrir">Découvrir Clervio</a></li><li><a href="/privacy.html">Confidentialité</a></li><li><a href="/terms.html">Conditions et éditeur</a></li><li><a href="mailto:contact@clervio.app">contact@clervio.app</a></li></ul>
</div></footer>
${script}</body>
</html>
`;
}

const listeGuides = (t = 'h2') => `<ul class="liste">${GUIDES.map((g) => `<li><a href="/guides/${g.slug}"><strong style="view-transition-name:g-${g.slug}">${g.titre}</strong><span>${g.resume}</span></a></li>`).join('')}</ul>`;

/* ── Présentation ── */
const choix = (nom, legende, options) => `<fieldset><legend>${legende}</legend>${options.map(([v, l], i) =>
  `<label class="choix"><input type="radio" name="${nom}" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset>`;
const echeance = (id, nom) => `<div id="${id}"><dt>${nom}</dt><dd><span class="cache"></span><span aria-hidden="true"></span></dd><small></small><div class="jauge" aria-hidden="true"><i></i></div></div>`;

ecrire('decouvrir/index.html', page({
  chemin: '/decouvrir',
  titre: 'Clervio : garanties, retours et factures, sans rien oublier',
  description: 'Calculez en un geste jusqu’à quand vous pouvez renvoyer un achat ou faire jouer la garantie. Clervio garde vos factures et prépare vos réclamations.',
  donnees: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Clervio', url: URL_SITE,
    applicationCategory: 'FinanceApplication', operatingSystem: 'Web', inLanguage: 'fr',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  },
  script: '<script type="module" src="/site/mouvement.js"></script>\n<script type="module" src="/site/calcul.js"></script>\n',
  corps: `<section class="ouverture"><canvas class="ciel" aria-hidden="true"></canvas><canvas class="ciel devant" aria-hidden="true"></canvas><div class="large">
<div class="mots">
<h1><span class="un">Le ticket s’efface.</span> <span class="deux">Vos droits restent.</span></h1>
<p class="intro">Donnez la date de votre achat : voici jusqu’à quand vous pouvez le renvoyer ou le faire réparer gratuitement.</p>
</div>
<div class="porte"><div class="ticket">
<i class="rayon"></i>
<div class="efface" aria-hidden="true"><div><span>MACHINE A CAFE</span><span>189,90</span></div><div><span>CB SANS CONTACT</span><span>189,90</span></div><div><span>MERCI DE VOTRE VISITE</span></div></div>
<form id="achat">
<div class="champ"><label for="recu">Reçu ou acheté le</label><input type="date" id="recu" name="recu" required aria-describedby="erreur"></div>
${choix('lieu', 'Où ?', [['ligne', 'En ligne'], ['magasin', 'En magasin']])}
${choix('etat', 'État', [['neuf', 'Neuf'], ['occasion', 'Occasion']])}
<p id="erreur" role="alert"></p>
</form>
<div id="resultat">
<dl aria-live="polite">
${echeance('l-retour', 'Changer d’avis')}
${echeance('l-preuve', 'Panne, sans rien prouver')}
${echeance('l-garantie', 'Garantie légale')}
${echeance('l-facture', 'Garder la facture')}
</dl>
<button type="button" id="agenda">Ajouter à mon agenda</button>
</div>
<noscript><p>Activez JavaScript pour calculer vos dates.</p></noscript>
<p class="note">Pour un achat à un vendeur professionnel en France. Certains produits ne se renvoient pas : <a href="/guides/retractation">voir les exceptions</a>. Rien n’est envoyé ni enregistré.</p>
</div></div>
<button class="pause" type="button" hidden>Arrêter les animations</button>
</div></section>

<section class="scene"><div class="large plateau">
<h2>Ce que Clervio fait de vos tickets</h2>
<div class="visuel">
<div class="v-ticket" aria-hidden="true"><div>MAGASIN</div><div>24/10/2025</div><div>&nbsp;</div><div><span>MACHINE</span><span>189,90</span></div><div>A CAFE</div><div>&nbsp;</div><div><span>TOTAL</span><span>189,90</span></div><div>CB</div><i class="rayon"></i></div>
<div class="v-donnees" aria-hidden="true"><div style="--n:0"><span>Achat</span><b>Machine à café</b></div><div style="--n:1"><span>Reçu le</span><b>24 octobre 2025</b></div><div style="--n:2"><span>Prix</span><b>189,90 €</b></div><div style="--n:3"><span>Garantie</span><b>24 octobre 2027</b></div></div>
<div class="v-temps" aria-hidden="true"><strong>730</strong><span>jours de garantie restants</span><em>24 octobre 2025</em><div class="regle"><i></i></div></div>
<div class="lettre" role="img" aria-label="Exemple de lettre préparée par Clervio">Objet : garantie légale de conformité

Madame, Monsieur,

J’ai reçu le 24 octobre 2025 une machine à café achetée 189,90 € dans votre magasin. Depuis le 20 décembre 2026, elle ne chauffe plus.

Je vous demande sa réparation, sans frais et sous 30 jours, au titre de la garantie légale de conformité.</div>
</div>
<ol class="etapes">
<li class="actif"><h3>Vous le photographiez</h3><p>Ou vous collez l’e-mail de commande. Le marchand, le prix et les dates sont lus pour vous ; vous vérifiez et vous corrigez.</p></li>
<li><h3>Il compte les jours</h3><p>Fin du retour, fin de garantie, prochain prélèvement : l’appli met en avant ce qui arrive à échéance.</p></li>
<li><h3>Il prépare la lettre</h3><p>L’appareil lâche au bout de 14 mois ? La garantie court encore. La demande est rédigée ; vous la relisez et vous l’envoyez vous-même.</p></li>
</ol>
</div></section>

<section class="bloc"><div class="large">
<h2>Essayez sur un vrai ticket</h2>
<div class="appel"><a class="bouton" href="/">Ouvrir Clervio</a><a href="/?demo=1">Voir une démonstration sans compte</a></div>
</div></section>

<section class="bloc"><div class="large">
<h2>Vos droits, sans jargon</h2>
<p class="chapo">Des guides courts, avec leurs sources officielles et une lettre à copier.</p>
${listeGuides()}
</div></section>

<section class="bloc"><div class="large duo">
<div>
<h2>Gratuit pour commencer</h2>
<p class="chapo">Sans carte bancaire et sans limite de durée. Un abonnement à 4,99 € par mois est prévu pour ceux qui en gardent beaucoup plus ; il n’est pas encore en vente.</p>
<div class="appel"><a class="bouton" href="/">Ouvrir Clervio</a></div>
</div>
<div class="prix"><p>La version gratuite comprend :</p><ul><li>10 achats suivis</li><li>5 documents conservés</li><li>5 photos lues par mois</li><li>20 e-mails collés par mois</li><li>5 questions à l’assistant par mois</li></ul></div>
</div></section>

<section class="bloc questions"><div class="large">
<h2>Avant de commencer</h2>
<details><summary>Faut-il donner accès à sa boîte mail ?</summary><p>Non. Vous choisissez vous-même les e-mails à coller et les factures à photographier.</p></details>
<details><summary>Où vont mes factures ?</summary><p>Elles sont conservées dans l’Union européenne, dans votre espace personnel. Pour les lire, Clervio les transmet à une IA de la société Anthropic, aux États-Unis. Le détail est dans la <a href="/privacy.html">page Confidentialité</a>.</p></details>
<details><summary>Faut-il installer quelque chose ?</summary><p>Non. Clervio s’ouvre dans le navigateur de votre téléphone ou de votre ordinateur. Vous pouvez ensuite l’ajouter à l’écran d’accueil. Il faut un compte Google pour se connecter.</p></details>
<details><summary>Clervio remplace-t-il un avocat ?</summary><p>Non. Il applique les règles générales et prépare des courriers simples. Pour un litige important, demandez conseil à une association de consommateurs, à un conciliateur de justice ou à un avocat.</p></details>
</div></section>`,
}));

/* ── Guides ── */
ecrire('guides/index.html', page({
  chemin: '/guides',
  titre: 'Guides : garantie, retour, livraison, résiliation | Clervio',
  description: 'Vos droits après un achat, expliqués simplement : garantie de 2 ans, rétractation, colis en retard, abonnements et factures à garder.',
  corps: `<div class="guide"><div class="colonne">
<h1>Vos droits après un achat</h1>
<p class="reponse">Des réponses courtes, des sources officielles et des lettres à copier.</p>
${listeGuides()}
</div></div>`,
}));

for (const g of GUIDES) {
  const lettre = g.lettre ? `<div class="lettre" id="lettre">${g.lettre}</div>
<button class="bouton copier" type="button" data-copier="lettre" hidden>Copier la lettre</button>
<p>Remplacez les passages entre crochets et gardez une copie de votre envoi.</p>` : '';
  ecrire(`guides/${g.slug}/index.html`, page({
    chemin: `/guides/${g.slug}`,
    titre: `${g.titre} | Clervio`,
    description: g.description,
    donnees: {
      '@context': 'https://schema.org', '@type': 'Article', headline: g.titre, description: g.description, inLanguage: 'fr',
      datePublished: '2026-12-27', dateModified: VERIFIE.iso, mainEntityOfPage: `${URL_SITE}/guides/${g.slug}`,
      author: { '@type': 'Organization', name: 'Clervio', url: URL_SITE }, publisher: { '@type': 'Organization', name: 'Clervio' },
    },
    script: g.lettre ? '<script type="module" src="/site/copier.js"></script>\n' : '',
    corps: `<div class="lecture" aria-hidden="true"></div><article class="guide"><div class="colonne">
<p class="fil"><a href="/guides">Tous les guides</a></p>
<h1 style="view-transition-name:g-${g.slug}">${g.titre}</h1>
<p class="reponse">${g.reponse}</p>
${g.corps.trim().replace('{{LETTRE}}', () => lettre)}
<aside class="encart"><h2>Vos dates, calculées pour vous</h2><p>Donnez la date de votre achat pour connaître vos délais, ou laissez Clervio les suivre.</p><div class="appel"><a class="bouton" href="/decouvrir#achat">Calculer mes délais</a><a href="/">Ouvrir l’appli</a></div></aside>
<div class="sources"><p>Règles vérifiées le ${VERIFIE.clair}. Information générale : votre cas peut relever d’une exception.</p><ul>${g.sources.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
</div></article>`,
  }));
}

/* ── Plan du site ── */
const chemins = ['/decouvrir', '/guides', ...GUIDES.map((g) => `/guides/${g.slug}`)];
ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...chemins].map((c) => `<url><loc>${URL_SITE}${c}</loc><lastmod>${VERIFIE.iso}</lastmod></url>`).join('\n')}
</urlset>
`);
ecrire('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${URL_SITE}/sitemap.xml\n`);
console.log(`${chemins.length} pages générées`);
