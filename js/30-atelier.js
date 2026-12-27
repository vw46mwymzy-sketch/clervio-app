/* L'atelier : ce qui bouge et ce qui compte le temps.
   - les prochaines échéances de l'accueil et de la fiche d'achat ;
   - les factures en 3D (site/factures.js), sur l'ouverture et l'accueil ;
   - le rappel de renouvellement, ajouté à l'agenda du téléphone.
   Tout est facultatif : sans WebGL ou avec les animations réduites, l'appli fonctionne pareil. */
(function(){
  'use strict';
  var JOUR = 86400000;
  var reduit = window.matchMedia ? matchMedia('(prefers-reduced-motion:reduce)') : { matches:false };

  /* Nombre de jours jusqu'à une date « AAAA-MM-JJ », sans décalage d'heure d'été */
  function jours(iso){
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m) return null;
    var a = new Date();
    return Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / JOUR);
  }
  window.joursAvant = jours;
  function enClair(iso){
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    return new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' }).replace(/^1 /, '1er ');
  }

  /* ── Échéances ─────────────────────────────────────────── */
  function echeances(){
    var l = [], vus = {};
    function mettre(e){
      if (e.j === null || e.j === undefined || e.j < 0) return;
      var cle = e.genre + '|' + String(e.nom).toLowerCase();
      if (vus[cle]) return;
      vus[cle] = 1; l.push(e);
    }
    ORDS.forEach(function(o){
      var ouvrir = { f:'achat', id:o.id };
      /* un retour demandé n'est plus à demander */
      if (!/retour|rembours|annul/i.test(o.st || '')) mettre({ genre:'retour', nom:o.name, j:jours(o.returnDeadline), date:o.returnDeadline, quoi:'pour renvoyer', n:14, sur:14, ouvrir:ouvrir });
      mettre({ genre:'garantie', nom:o.name, j:jours(o.warrantyEndsAt), date:o.warrantyEndsAt, quoi:'de garantie pour', n:24, sur:(Number(o.warr) || 24) * 30.44, ouvrir:ouvrir });
    });
    WARR.forEach(function(w){
      mettre({ genre:'garantie', nom:w.name, j:Number(w.days), texte:w.exp, quoi:'de garantie pour', n:24, sur:730, ouvrir:{ f:'garanties' } });
    });
    SUBS.concat(CONTR).forEach(function(s){
      if (s.st === 'paused') return;
      var ouvrir = { f:'abonnement', id:s.id };
      mettre({ genre:'prelevement', nom:s.name, j:jours(s.nextAt), date:s.nextAt, montant:s.amt, quoi:'avant le prélèvement de', n:30, sur:30, ouvrir:ouvrir });
      mettre({ genre:'renouvellement', nom:s.name, j:jours(s.renewAt), date:s.renewAt, quoi:'avant le renouvellement de', n:12, sur:365, ouvrir:ouvrir });
    });
    return l.sort(function(a, b){ return a.j - b.j; });
  }
  var LIBELLE = { retour:'Dernier jour pour le renvoyer', garantie:'Garantie jusqu’au', prelevement:'Prélèvement', renouvellement:'Se renouvelle le' };

  function grand(j){
    if (j === 0) return 'Aujourd’hui';
    if (j < 90) return j + (j > 1 ? ' jours' : ' jour');
    var m = Math.round(j / 30.44);
    return m < 24 ? m + ' mois' : Math.floor(m / 12) + ' ans';
  }
  function ligne(e, i){
    var quand = e.texte || enClair(e.date);
    var detail = e.genre === 'prelevement' ? euros(e.montant) : LIBELLE[e.genre];
    return '<button class="echeance" data-f="' + e.ouvrir.f + '" data-id="' + escapeHTML(e.ouvrir.id || '') + '" style="animation:sk .5s var(--sortie) ' + i * .06 + 's both">'
      + '<p><strong>' + escapeHTML(e.nom) + '</strong><em>' + tempsRestant(e.j) + '</em></p>' + graduation(e.n, e.j / e.sur)
      + '<p><span>' + detail + '</span><span>' + escapeHTML(quand) + '</span></p></button>';
  }
  function ouvrir(b){
    var f = b.dataset.f, id = b.dataset.id;
    if (f === 'achat') showOrd(id);
    else if (f === 'abonnement') showSub(id);
    else goVaultTab('warr');
  }
  document.addEventListener('click', function(ev){
    var b = ev.target.closest && ev.target.closest('.echeance[data-f]');
    if (b) ouvrir(b);
  });

  var dernier = '';
  window.accueilDates = function(vide){
    var page = document.getElementById('p-home'), tete = document.getElementById('greet-line'), liste = document.getElementById('hm-dates');
    if (!page || !tete || !liste) return;
    page.classList.toggle('premier', vide);
    var l = vide ? [] : echeances();
    /* En tête : ce qui se perd si on ne fait rien (un retour, une garantie qui finit, un renouvellement), sinon la première date */
    var une = l.filter(function(e){ return e.genre === 'retour' || (e.genre === 'garantie' && e.j <= 60) || (e.genre === 'renouvellement' && e.j <= 45); })[0] || l[0];
    var h = une
      ? '<strong>' + grand(une.j) + '</strong><span>' + une.quoi + ' : ' + escapeHTML(une.nom) + '</span>'
      : vide ? 'Ajoutez une première facture : Clervio relève les dates à ne pas manquer.'
             : 'Aucune date à surveiller pour l’instant.';
    var lignes = l.slice(0, 5).map(ligne).join('');
    if (h + lignes === dernier) return;
    dernier = h + lignes;
    tete.innerHTML = h;
    liste.innerHTML = lignes;
    imprimerAccueil(l);
  };

  /* Fiche d'achat : le temps qui reste, avant l'état de la livraison */
  window.delaisAchat = function(o){
    var h = '', r = jours(o.returnDeadline), g = jours(o.warrantyEndsAt);
    function bloc(titre, j, n, sur, date){
      return '<div class="echeance"><p><strong>' + titre + '</strong><em>' + tempsRestant(j) + '</em></p>' + graduation(n, j / sur) + '<p><span>jusqu’au ' + enClair(date) + '</span></p></div>';
    }
    if (r !== null && r >= 0) h += bloc('Le renvoyer', r, 14, 14, o.returnDeadline);
    if (g !== null) h += bloc('Garantie', g, 24, (Number(o.warr) || 24) * 30.44, o.warrantyEndsAt);
    return h ? '<div class="delais">' + h + '</div>' : '';
  };

  /* Rappel dans l'agenda du téléphone, 30 jours avant le renouvellement */
  window.rappelRenouvellement = async function(id){
    var s = SUBS.concat(CONTR).filter(function(x){ return String(x.id) === String(id); })[0];
    if (!s) return;
    if (jours(s.renewAt) === null){ toast('Ajoutez d’abord la date de renouvellement'); return; }
    if (jours(s.renewAt) <= 0){ toast('Cette date de renouvellement est passée'); return; }
    window.mesurer('rappel_cree');
    var k = await import('/site/echeances.js');
    var a = new Date(), jour = new Date(Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()));
    var texte = k.agenda([{ id:'renouvellement', date:k.lire(String(s.renewAt).slice(0, 10)), titre:'Renouvellement : ' + String(s.name).replace(/[\\;,\r\n]+/g, ' '), avance:30 }], jour);
    var f = new File([texte], 'clervio-rappel.ics', { type:'text/calendar' });
    if (navigator.canShare && navigator.canShare({ files:[f] })){
      try{ await navigator.share({ files:[f] }); return; }catch(e){ if (e.name === 'AbortError') return; }
    }
    var u = URL.createObjectURL(f), l = Object.assign(document.createElement('a'), { href:u, download:f.name });
    document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 4000);
  };

  /* ── Factures en 3D ────────────────────────────────────── */
  var VUES = {
    ouverture: { clarte:2.1, x:.35, y:-1.62, z:0, lacet:-.32, roulis:.1, vrille:.2, recul:15.6, voile:0, ecart:0, retrait:0 },
    accueil:   { clarte:1.35, x:1.0, y:1.5, z:0, lacet:-.4, roulis:.12, vrille:.22, recul:11.6, voile:0, ecart:0, retrait:0 }
  };
  var PAGES = { 'p-ob1':'ouverture', 'p-home':'accueil' };
  var volee = null, toile = null, module = null, vue = null, hote = null, boucle = 0, avant = 0, temps = 0, fin = 0, eclat = 0, glisse = 0, echelle = 1, images = 0, cumul = 0, fige = false, reste = null;
  var doux = function(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function imprimerAccueil(l){
    reste = l.slice(0, 3).map(function(e){ return [e.nom.length > 34 ? e.nom.slice(0, 33) + '…' : e.nom, tempsRestant(e.j)]; });
    if (volee && vue === 'accueil'){ imprimer(); eclat = 1; animer(4); }
  }
  function imprimer(){
    if (vue === 'accueil' && reste && reste.length) volee.droits(reste, null, 'Vos dates');
    else volee.droits([['Changer d’avis', '14 jours'], ['Garantie légale', '2 ans'], ['Garder la facture', '5 ans']]);
  }
  function mesurer(){
    var d = Math.min(window.devicePixelRatio || 1, 2) * echelle;
    return volee.dimensionner(hote.clientWidth * d, hote.clientHeight * d);
  }
  function dessiner(){
    if (!volee || !vue) return;
    var e = Object.assign({}, VUES[vue]);
    var t = fige ? 9 : temps;
    e.front = -.2 + 1.14 * doux((t - .7) / 2.8);
    e.lueur = 1 + eclat * 1.6; e.ox = 0; e.oy = 0;
    e.x += (1 - doux(t / 1.8)) * .8; e.recul += (1 - doux(t / 2.2)) * 1.4;
    /* l'accueil défile : la feuille se tourne, comme si on la feuilletait */
    e.lacet += glisse * .9; e.y += glisse * 1.1;
    volee.rendre(temps, e);
  }
  function image(t){
    boucle = 0;
    var ms = t - avant, dt = Math.min(.05, ms / 1000 || 0); avant = t; temps += dt; eclat *= Math.exp(-dt * 1.7);
    dessiner();
    if (ms < 200){ cumul += ms; images++; }
    if (images === 40){
      var m = cumul / 40; images = cumul = 0;
      if (m > 24 && echelle > .5){ echelle *= .78; mesurer(); }
      else if (m > 55){ fige = true; dessiner(); return; }
    }
    tourner();
  }
  /* quelques secondes de mouvement, puis la feuille se pose : la batterie est épargnée */
  function tourner(){ if (volee && vue && !boucle && !fige && !document.hidden && temps < fin) boucle = requestAnimationFrame(image); }
  function animer(s){ fin = Math.max(fin, temps + s); avant = performance.now(); tourner(); }

  async function installer(id){
    var nom = PAGES[id];
    vue = nom || null;
    if (!nom) return;
    hote = document.querySelector('#' + id + ' .volee');
    var sans = !hote || module === false || reduit.matches || !!(navigator.connection && navigator.connection.saveData);
    document.documentElement.classList.toggle('sans3d', sans);
    if (sans) return;
    try{
      if (!volee){
        if (module) return;                       /* déjà en cours de chargement */
        module = await import('/site/factures.js');
        if (document.fonts) await Promise.all([400, 500, 600].map(function(g){ return document.fonts.load(g + ' 40px "DM Sans"'); }));
        if (!vue) { module = null; return; }
        hote = document.querySelector('.pg.on .volee') || hote;
        toile = document.createElement('canvas');
        volee = module.creer(toile);
        if (!volee){ module = false; document.documentElement.classList.add('sans3d'); return; }
        toile.addEventListener('webglcontextlost', function(ev){ ev.preventDefault(); if (toile.parentNode) toile.parentNode.classList.remove('vive'); volee = null; module = false; });
      }
      if (toile.parentNode && toile.parentNode !== hote) toile.parentNode.classList.remove('vive');
      hote.appendChild(toile);
      if (!mesurer()){ toile.remove(); volee = null; module = false; return; }
      temps = 0; fin = 0; glisse = 0; imprimer(); dessiner();
      hote.classList.add('vive');
      animer(9);
    }catch(e){ module = false; document.documentElement.classList.add('sans3d'); console.warn('Factures 3D indisponibles', e); }
  }

  var origine = window.go;
  window.go = function(id){
    var r = origine.apply(window, arguments);
    if (VERROU.actif && id !== 'p-faceid-reconnect') return r;   /* écran retenu par Face ID */
    installer(id);
    return r;
  };
  /* l'onglet ouvert reste visible dans sa rangée */
  var remplir = window.renderVault;
  window.renderVault = function(){
    var r = remplir.apply(window, arguments), t = document.querySelector('#p-vault .tab.on');
    if (t) t.parentNode.scrollTo({ left:t.offsetLeft - t.parentNode.offsetLeft - 60, behavior:reduit.matches ? 'auto' : 'smooth' });
    return r;
  };
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) animer(2); });
  window.addEventListener('resize', function(){ if (volee && vue && hote.clientWidth){ mesurer(); dessiner(); } });
  var defile = document.querySelector('#p-home .sc');
  if (defile) defile.addEventListener('scroll', function(){
    if (!volee || vue !== 'accueil' || fige) return;
    glisse = Math.min(1, defile.scrollTop / 420);
    if (glisse < 1 && !boucle) requestAnimationFrame(dessiner);
  }, { passive:true });
  var ouverte = document.querySelector('.pg.on');
  if (ouverte) installer(ouverte.id);
})();
