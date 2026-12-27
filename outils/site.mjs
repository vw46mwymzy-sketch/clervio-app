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
const fr = (t) => t.replace(/ ([:;!?»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (ans?|jours?|mois|semaines|clics)\b/g, '$1\u00a0$2');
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
<link rel="preload" href="/site/polices/dmsans-grand.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/site/site.css">
${donnees ? `<script type="application/ld+json">${JSON.stringify(donnees)}</script>\n` : ''}</head>
<body${chemin === "/decouvrir" ? "" : " class=\"lecteur\""}>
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
<div><p>Clervio range vos factures, suit vos garanties et prépare vos réclamations. Les guides sont une information générale, pas un conseil juridique.</p></div>
<ul>${GUIDES.slice(0, 5).map((g) => `<li><a href="/guides/${g.slug}">${fr(g.titre.split(' : ')[0])}</a></li>`).join('')}<li><a href="/guides">Tous les guides</a></li></ul>
<ul><li><a href="/decouvrir">Découvrir Clervio</a></li><li><a href="/privacy.html">Confidentialité</a></li><li><a href="/terms.html">Conditions et éditeur</a></li><li><a href="mailto:contact@clervio.app">contact@clervio.app</a></li></ul>
</div><p class="signature" aria-hidden="true">CLERVIO</p></footer>
${script}<script src="/site/mesure.js" defer></script>
</body>
</html>
`;
}

const listeGuides = (liste = GUIDES) => `<ul class="sommaire">${liste.map((g) => `<li><a href="/guides/${g.slug}"><span class="cle">${g.chiffre[0]}<small>${g.chiffre[1]}</small></span><span class="mots"><strong style="view-transition-name:g-${g.slug}">${g.titre}</strong><span>${g.resume}</span></span></a></li>`).join('')}</ul>`;
const frise = (g) => `<ol class="frise">${g.frise.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ol>`;

/* ── Présentation ── */
const choix = (nom, legende, options) => `<fieldset><legend>${legende}</legend><div class="duo-choix">${options.map(([v, l], i) =>
  `<label><input type="radio" name="${nom}" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div></fieldset>`;
const echeance = (id, nom, n) => `<div id="${id}"><dt>${nom}</dt><dd><span class="cache"></span><span aria-hidden="true"></span></dd><small></small><div class="graduation" style="--n:${n}" aria-hidden="true"><i></i><b></b></div></div>`;
const ecran = (n, alt) => `<img src="/site/images/ecran-${n}.webp" width="780" height="1688" alt="${alt}" loading="lazy" decoding="async">`;

ecrire('decouvrir/index.html', page({
  chemin: '/decouvrir',
  titre: 'Clervio : toutes vos factures, garanties et abonnements',
  description: 'Achats, énergie, téléphone, garage, travaux : Clervio range toutes vos factures, surveille les dates et prépare vos réclamations. Gratuit pour commencer.',
  donnees: {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Clervio', url: URL_SITE,
    applicationCategory: 'FinanceApplication', operatingSystem: 'Web', inLanguage: 'fr',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  },
  script: '<script type="module" src="/site/mouvement.js"></script>\n<script type="module" src="/site/calcul.js"></script>\n',
  corps: `<div class="nuit">
<div class="toile" aria-hidden="true"><picture><source media="(min-width:56rem)" srcset="/site/images/factures-large.webp"><img src="/site/images/factures.webp" alt="" fetchpriority="high"></picture><canvas></canvas></div>
<section class="ouverture"><div class="large">
<h1><span class="un">Les factures s’oublient.</span> <span class="deux">Vos droits restent.</span></h1>
<p class="intro">Achats, électricité, téléphone, garage, travaux : Clervio range toutes vos factures, surveille les dates et écrit la lettre quand il faut agir.</p>
<div class="appel"><a class="bouton" href="#calcul">Calculer mes délais</a><a href="/">Ouvrir l’appli</a></div>
</div></section>
<section class="calcul" id="calcul"><div class="large"><div class="panneau">
<h2>Vos délais, au jour près</h2>
<p class="avant">Une facture d’achat vous donne des droits pendant des années. Voici jusqu’à quand.</p>
<form id="achat">
<div class="champ"><label for="recu">Reçu ou acheté le</label><input type="date" id="recu" name="recu" required aria-describedby="erreur"></div>
<div class="glisser"><label class="cache" for="age">Faire glisser la date d’achat</label><input type="range" id="age" min="0" max="1095" value="1095"><p><span>Il y a 3 ans</span><span>Aujourd’hui</span></p></div>
${choix('lieu', 'Où', [['ligne', 'En ligne'], ['magasin', 'En magasin']])}
${choix('etat', 'État', [['neuf', 'Neuf'], ['occasion', 'Occasion']])}
<p id="erreur" role="alert"></p>
</form>
<div id="resultat">
<dl aria-live="polite">
${echeance('l-retour', 'Changer d’avis', 14)}
${echeance('l-preuve', 'Panne, sans rien prouver', 12)}
${echeance('l-garantie', 'Garantie légale', 24)}
${echeance('l-facture', 'Garder la facture', 60)}
</dl>
<button class="bouton" type="button" id="agenda">Ajouter à mon agenda</button>
</div>
<noscript><p>Activez JavaScript pour calculer vos dates.</p></noscript>
<p class="note">Pour un achat à un vendeur professionnel en France. Certains produits ne se renvoient pas : <a href="/guides/retractation">voir les exceptions</a>. Rien n’est envoyé ni enregistré.</p>
</div></div></section>
</div>

<section class="scene"><div class="plateau">
<div class="geants" aria-hidden="true"><b>189,90 €</b><b>1 coffre</b><b>10 mois</b><b>1 lettre</b></div>
<div class="large">
<h2>Une facture, et Clervio s’occupe du reste</h2>
<div class="telephone"><div class="corps">${'<i></i>'.repeat(9)}<div class="ecran">${ecran('scan', 'Écran de Clervio : les informations lues sur la facture, prêtes à vérifier')}${ecran('coffre', 'Écran de Clervio : le coffre, avec des factures d’électricité, de téléphone, de garage et de travaux')}${ecran('vault', 'Écran de Clervio : la liste des garanties avec le temps restant')}${ecran('lettre', 'Écran de Clervio : une réclamation rédigée, à relire puis envoyer')}<span class="reflet"></span></div></div></div>
<ol class="etapes">
<li class="actif"><h3>Vous ajoutez la facture</h3><p>Une photo, un PDF ou un e-mail collé. L’émetteur, le montant et la date sont lus pour vous ; vous vérifiez et vous corrigez.</p></li>
<li><h3>Elle rejoint votre coffre</h3><p>Énergie, téléphone, garage, travaux ou achat : tout se retrouve au même endroit, avec vos contrats et vos justificatifs.</p></li>
<li><h3>Il compte les jours</h3><p>Fin du retour, fin de garantie, prochain prélèvement : l’appli met en avant ce qui arrive à échéance.</p></li>
<li><h3>Il prépare la lettre</h3><p>L’appareil lâche au bout de 14 mois ? La garantie court encore. La demande est rédigée ; vous la relisez et vous l’envoyez vous-même.</p></li>
</ol>
</div></div></section>

<section class="bloc"><div class="large">
<div class="tete"><h2>Toutes vos factures, un seul endroit</h2><p>Et pour chacune, le temps pendant lequel la garder. <a href="/guides/conserver-factures">Le tableau complet et ses sources</a></p></div>
<dl class="genres">${[
    ['Achats', 'Appareils, meubles, high-tech : retour et garantie à surveiller.', '5 ans'],
    ['Énergie et eau', 'Électricité, gaz, eau.', '5 ans'],
    ['Téléphone, internet', 'Forfait, box, prélèvements à suivre.', '5 ans'],
    ['Travaux', 'Plomberie, peinture, toiture, chaudière.', '5 à 10 ans'],
    ['Véhicule', 'Garage, entretien, réparations.', '2 ans après la revente'],
    ['Assurance', 'Contrat et échéances.', '2 ans après la fin'],
  ].map(([a, b, c]) => `<div><dt>${a}</dt><dd class="detail">${b}</dd><dd class="duree">${c}</dd></div>`).join('')}</dl>
</div></section>

<section class="bloc"><div class="large">
<div class="tete"><h2>Vos droits, sans jargon</h2><p>Des guides courts, avec leurs sources et une lettre à copier.</p></div>
${listeGuides(GUIDES.slice(0, 5))}
<p class="suite"><a href="/guides">Voir les ${GUIDES.length} guides</a></p>
</div></section>

<section class="bloc offre"><div class="large">
<div><p class="zero">0 €</p></div>
<div><h2>Gratuit pour commencer</h2>
<p>Sans carte bancaire et sans limite de durée. Un abonnement à 4,99 € par mois est prévu pour ceux qui en gardent beaucoup plus ; il n’est pas encore en vente.</p>
<dl class="compris"><div><dt>Achats suivis</dt><dd>10</dd></div><div><dt>Documents conservés</dt><dd>5</dd></div><div><dt>Factures lues par mois</dt><dd>5</dd></div><div><dt>E-mails collés par mois</dt><dd>20</dd></div><div><dt>Questions à l’assistant par mois</dt><dd>5</dd></div></dl></div>
</div></section>

<section class="bloc questions"><div class="large">
<h2>Avant de commencer</h2>
<div>
<details><summary>Faut-il donner accès à sa boîte mail ?</summary><p>Non. Vous choisissez vous-même les e-mails à coller et les factures à photographier.</p></details>
<details><summary>Où vont mes factures ?</summary><p>Elles sont conservées dans l’Union européenne, dans votre espace personnel. Pour les lire, Clervio les transmet à une IA de la société Anthropic, aux États-Unis. Le détail est dans la <a href="/privacy.html">page Confidentialité</a>.</p></details>
<details><summary>Faut-il installer quelque chose ?</summary><p>Non. Clervio s’ouvre dans le navigateur de votre téléphone ou de votre ordinateur. Vous pouvez ensuite l’ajouter à l’écran d’accueil. Il faut un compte Google pour se connecter.</p></details>
<details><summary>Clervio remplace-t-il un avocat ?</summary><p>Non. Il applique les règles générales et prépare des courriers simples. Pour un litige important, demandez conseil à une association de consommateurs, à un conciliateur de justice ou à un avocat.</p></details>
</div></div></section>

<section class="fin"><div class="large">
<h2>Commencez par la prochaine facture</h2>
<div class="appel"><a class="bouton" href="/">Ouvrir Clervio</a><a href="/?demo=1">Voir une démonstration sans compte</a></div>
<button class="pause" type="button" hidden>Arrêter les animations</button>
</div></section>`,
}));

/* Trois lectures proches de chaque guide */
const VOISINS = {
  'garantie-legale': ['vice-cache', 'produit-reconditionne', 'conserver-factures'],
  'retractation': ['remboursement-en-retard', 'colis-en-retard', 'achat-entre-particuliers'],
  'colis-en-retard': ['remboursement-en-retard', 'retractation', 'achat-entre-particuliers'],
  'resilier-abonnement': ['essai-gratuit-payant', 'retractation', 'conserver-factures'],
  'conserver-factures': ['garantie-legale', 'vice-cache', 'resilier-abonnement'],
  'remboursement-en-retard': ['retractation', 'colis-en-retard', 'essai-gratuit-payant'],
  'vice-cache': ['garantie-legale', 'achat-entre-particuliers', 'conserver-factures'],
  'achat-entre-particuliers': ['vice-cache', 'colis-en-retard', 'produit-reconditionne'],
  'produit-reconditionne': ['garantie-legale', 'retractation', 'vice-cache'],
  'essai-gratuit-payant': ['resilier-abonnement', 'remboursement-en-retard', 'retractation'],
};
const voisins = (g) => VOISINS[g.slug].map((v) => { const x = GUIDES.find((k) => k.slug === v); if (!x) throw new Error(v); return x; });

/* ── Guides ── */
ecrire('guides/index.html', page({
  chemin: '/guides',
  titre: 'Guides : garantie, retour, livraison, résiliation | Clervio',
  description: 'Vos droits après un achat, expliqués simplement : garantie de 2 ans, rétractation, colis en retard, abonnements et factures à garder.',
  corps: `<div class="guide index"><div class="large">
<h1>Vos droits après un achat</h1>
<p class="chapo">Des réponses courtes, avec leurs sources et des lettres à copier.</p>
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
    corps: `<div class="lecture" aria-hidden="true"></div><article class="guide"><div class="ouvre"><div class="large">
<p class="cle" aria-hidden="true">${g.chiffre[0]}<small>${g.chiffre[1]}</small></p>
<div><p class="fil"><a href="/guides">Tous les guides</a></p>
<h1 style="view-transition-name:g-${g.slug}">${g.titre}</h1>
<p class="reponse">${g.reponse}</p></div>
</div></div>
<div class="large">${frise(g)}</div>
<div class="colonne">
${g.corps.trim().replace('{{LETTRE}}', () => lettre)}
<aside class="encart"><h2>Vos dates, calculées pour vous</h2><p>Donnez la date de votre achat pour connaître vos délais, ou laissez Clervio les suivre.</p><div class="appel"><a class="bouton" href="/decouvrir#calcul">Calculer mes délais</a><a href="/">Ouvrir l’appli</a></div></aside>
<div class="sources"><p>Règles vérifiées le ${VERIFIE.clair}. Information générale : votre cas peut relever d’une exception.</p><ul>${g.sources.map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul></div>
</div>
<div class="large aussi"><h2>À lire aussi</h2>${listeGuides(voisins(g))}</div></article>`,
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
