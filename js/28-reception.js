/* ══ ADRESSE CLERVIO ═════════════════════════════════════
   Chaque utilisateur reçoit une adresse <jeton>@recu.clervio.app.
   Il y transfère ses e-mails de commande ; Clervio range l'achat,
   la facture et les échéances. Aucune boîte mail n'est ouverte.

   Ce module porte aussi les entrées venues de l'extérieur :
   partage Android, raccourcis de l'icône, ouverture depuis une
   notification. Elles attendaient toutes que la session soit prête.
   ════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.CLERVIO_RECEPTION) return;
  window.CLERVIO_RECEPTION = true;

  var DOMAINE = 'recu.clervio.app';
  var jeton = null, lignes = [], minuteur = null, enVerification = null;

  function journal(t,m){ try{ var D=window.CLERVIO_DIAG; if(D&&D[t]) D[t]('reception',m); }catch(e){} }
  function dire(m){ try{ if (typeof window.toast === 'function') window.toast(m); }catch(e){} }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#x27;'}[c]; }); }
  function demo(){ try{ return isLocalDemo(); }catch(e){ return false; } }
  function pret(){ try{ return !!(supa && currentUser && currentUser.id); }catch(e){ return false; } }
  function el(id){ return document.getElementById(id); }
  function adresse(){ return jeton ? jeton + '@' + DOMAINE : ''; }

  /* ── Interrupteurs de lancement ──────────────────────────
     Fermés tant que la base ne dit pas le contraire. Le HTML
     porte les classes si-reception / si-gmail. */
  function memoire(cle, valeur){
    try{ if (valeur !== undefined) localStorage.setItem(cle, valeur); return localStorage.getItem(cle); }catch(e){ return null; }
  }
  async function reglages(){
    var q = location.search;
    if (/[?&]beta=1\b/.test(q)) memoire('clervio-beta', '1');
    if (/[?&]beta=0\b/.test(q)) memoire('clervio-beta', '0');
    var beta = memoire('clervio-beta') === '1';
    var r = null;
    try{
      if (typeof supa !== 'undefined' && supa){ var x = await supa.rpc('reglages_publics'); r = x && x.data; }
    }catch(e){ journal('log', 'réglages indisponibles'); }
    var gmail = !!(r && r.gmail_ouvert) || beta;
    if (!gmail && pret()){
      /* Un testeur déjà connecté doit pouvoir gérer et révoquer son accès. */
      try{
        var s = await supa.from('email_sources').select('id',{count:'exact',head:true}).eq('user_id', currentUser.id).is('revoked_at', null);
        gmail = !!(s && s.count);
      }catch(e){}
    }
    document.body.classList.toggle('r-reception', !!(r && r.reception_active));
    document.body.classList.toggle('r-gmail', gmail);
    document.body.classList.toggle('r-email', !!(r && r.inscription_email));
  }
  window.rafraichirReglages = reglages;

  /* ── QR code : version 3, correction M, 42 octets au plus ── */
  function qr(texte){
    var o = Array.from(new TextEncoder().encode(texte)); if (o.length > 42) return null;
    var bits = [0,1,0,0]; function pousser(v,n){ for (var i=n-1;i>=0;i--) bits.push((v>>i)&1); }
    pousser(o.length, 8); o.forEach(function(b){ pousser(b,8); });
    for (var z=0; z<4 && bits.length<352; z++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var d = []; for (var i=0;i<bits.length;i+=8) d.push(parseInt(bits.slice(i,i+8).join(''),2));
    for (var p=0; d.length<44; p++) d.push(p%2 ? 17 : 236);
    var ex=[], lg=[], x=1; for (i=0;i<255;i++){ ex[i]=x; lg[x]=i; x<<=1; if (x&256) x^=285; }
    function mul(a,b){ return a&&b ? ex[(lg[a]+lg[b])%255] : 0; }
    var g=[1]; for (i=0;i<26;i++){ var n=new Array(g.length+1).fill(0); g.forEach(function(c,k){ n[k]^=c; n[k+1]^=mul(c,ex[i]); }); g=n; }
    var r = d.concat(new Array(26).fill(0));
    for (i=0;i<44;i++){ var c=r[i]; if (c) for (var k=0;k<g.length;k++) r[i+k]^=mul(g[k],c); }
    var flux=[]; d.concat(r.slice(44)).forEach(function(b){ for (var k=7;k>=0;k--) flux.push((b>>k)&1); });

    var T=29, M=[], F=[]; for (i=0;i<T;i++){ M.push(new Array(T).fill(0)); F.push(new Array(T).fill(false)); }
    function poser(l,c,v){ if (l>=0&&c>=0&&l<T&&c<T){ M[l][c]=v?1:0; F[l][c]=true; } }
    [[0,0],[0,T-7],[T-7,0]].forEach(function(q){
      for (var a=-1;a<8;a++) for (var b=-1;b<8;b++){
        var m=Math.max(Math.abs(a-3),Math.abs(b-3)); poser(q[0]+a,q[1]+b, m!==2 && m!==4);
      } });
    for (var a=-2;a<3;a++) for (var b=-2;b<3;b++) poser(22+a,22+b, Math.max(Math.abs(a),Math.abs(b))!==1);
    for (i=8;i<T-8;i++){ poser(6,i,i%2===0); poser(i,6,i%2===0); }
    function format(m){
      var v=m, s=v<<10; for (var i=14;i>=10;i--) if ((s>>i)&1) s^=0x537<<(i-10);
      var f=((v<<10)|s)^0x5412;
      for (i=0;i<15;i++){ var b=(f>>i)&1;
        if (i<6) poser(i,8,b); else if (i<8) poser(i+1,8,b); else poser(T-15+i,8,b);
        if (i<8) poser(8,T-1-i,b); else if (i<9) poser(8,7,b); else poser(8,14-i,b); }
      poser(T-8,8,1);
    }
    format(0);
    var R=[function(l,c){return (l+c)%2;},function(l){return l%2;},function(l,c){return c%3;},function(l,c){return (l+c)%3;},
      function(l,c){return ((l>>1)+Math.floor(c/3))%2;},function(l,c){return (l*c)%2+(l*c)%3;},
      function(l,c){return ((l*c)%2+(l*c)%3)%2;},function(l,c){return ((l+c)%2+(l*c)%3)%2;}];
    var cases=[], haut=true;
    for (var col=T-1; col>0; col-=2){ if (col===6) col--;
      for (var e=0;e<T;e++){ var li=haut?T-1-e:e; for (var j=0;j<2;j++) if (!F[li][col-j]) cases.push([li,col-j]); }
      haut=!haut; }
    var mieux=null, score=1e9;
    for (var m=0;m<8;m++){
      cases.forEach(function(q,i){ M[q[0]][q[1]] = (flux[i]||0) ^ (R[m](q[0],q[1])===0 ? 1 : 0); });
      format(m);
      var s=0; for (a=0;a<T-1;a++) for (b=0;b<T-1;b++){ var t=M[a][b]+M[a+1][b]+M[a][b+1]+M[a+1][b+1]; if (t===0||t===4) s++; }
      if (s<score){ score=s; mieux=M.map(function(q){ return q.slice(); }); }
    }
    return mieux;
  }
  window.clervioQR = qr;

  function dessinerQR(texte){
    var m = qr(texte); if (!m) return '';
    var d=''; m.forEach(function(l,y){ l.forEach(function(v,x){ if (v) d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'; }); });
    return '<svg role="img" aria-label="QR code de votre adresse Clervio" viewBox="0 0 37 37" style="width:100%;max-width:210px;display:block;margin:0 auto;border-radius:14px;" shape-rendering="crispEdges"><rect width="37" height="37" fill="#fff"/><path d="'+d+'" fill="#0A0A0C"/></svg>';
  }

  /* ── Écran ── */
  var STATUTS = {
    en_cours:     ['Lecture en cours…', 'var(--gh)'],
    ajoute:       ['Ajouté', '#8FBF7F'],
    a_verifier:   ['À vérifier', 'var(--gh)'],
    confirmation: ['Accord demandé par Google', 'var(--gh)'],
    ignore:       ['Aucun achat trouvé', 'var(--d2)'],
    limite:       ['Limite de votre offre', '#E0A05A'],
    erreur:       ['Lecture impossible', '#E08A7A']
  };
  var BTN = 'min-height:44px;border-radius:100px;font-family:inherit;font-size:13.5px;cursor:pointer;padding:0 18px;';
  var OR  = BTN + 'border:none;color:#0B0906;font-weight:500;background:linear-gradient(102deg,var(--gd),var(--g) 26%,var(--gh) 52%,var(--g) 78%,var(--gd));';
  var FIL = BTN + 'background:none;border:1px solid rgba(237,224,200,.16);color:var(--cr);';

  function ligneHTML(l){
    var s = STATUTS[l.statut] || STATUTS.erreur;
    var date = ''; try{ date = new Date(l.recu_le).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}); }catch(e){}
    var action = '';
    if (l.statut === 'ajoute' && l.order_id) action = '<button style="'+FIL+'" onclick="ouvrirCourriel(\''+esc(l.id)+'\')">Voir l\'achat</button>';
    if (l.statut === 'a_verifier') action = '<button style="'+OR+'" onclick="ouvrirCourriel(\''+esc(l.id)+'\')">Vérifier et ajouter</button>';
    if (l.statut === 'limite')     action = '<button style="'+FIL+'" onclick="go(\'p-pricing\')">Voir les offres</button>';
    if (l.statut === 'confirmation'){
      if (l.lien) action = '<button style="'+OR+'" onclick="ouvrirCourriel(\''+esc(l.id)+'\')">Confirmer chez Google</button>';
      if (l.code) action += '<div style="font-size:12.5px;color:var(--d1);margin-top:10px;">Code : <strong style="color:var(--cr);letter-spacing:.08em;">'+esc(l.code)+'</strong></div>';
      action += '<div style="font-size:12px;color:var(--d2);margin-top:8px;line-height:1.55;">Confirmez seulement si vous venez de demander ce transfert.</div>';
    }
    return '<div class="cd" style="padding:16px 18px;margin-bottom:10px;">'
      + '<div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline;">'
      + '<span style="font-size:12px;color:'+s[1]+';">'+s[0]+'</span>'
      + '<span style="font-size:11px;color:var(--d2);flex-shrink:0;">'+esc(date)+'</span></div>'
      + '<div style="font-size:14px;color:var(--cr);margin-top:6px;overflow-wrap:anywhere;">'+esc(l.sujet || 'Sans objet')+'</div>'
      + (l.detail ? '<div style="font-size:12.5px;color:var(--d1);line-height:1.55;margin-top:4px;">'+esc(l.detail)+'</div>' : '')
      + (action ? '<div style="margin-top:12px;">'+action+'</div>' : '') + '</div>';
  }

  function rendre(){
    var h = el('adresse-contenu'); if (!h) return;
    if (!jeton){ h.innerHTML = '<div class="cd" style="padding:22px;font-size:13.5px;color:var(--d1);">Préparation de votre adresse…</div>'; return; }
    h.innerHTML =
      '<div class="cd" style="padding:22px;margin-bottom:14px;border-color:rgba(201,168,76,.28);">'
      + '<div id="adresse-texte" style="font-size:16px;color:var(--cr);overflow-wrap:anywhere;line-height:1.45;margin-bottom:16px;user-select:all;-webkit-user-select:all;">'+esc(jeton)+'<wbr>@'+DOMAINE+'</div>'
      + '<button style="'+OR+'width:100%;height:50px;" onclick="copierAdresse()">Copier mon adresse</button>'
      + '<div style="display:flex;gap:10px;margin-top:10px;">'
      + '<button style="'+FIL+'flex:1;padding:0 8px;" id="adresse-qr-btn" aria-expanded="false" onclick="basculerQR()">Montrer en caisse</button>'
      + '<button style="'+FIL+'flex:1;padding:0 8px;" onclick="enregistrerContact()">Créer le contact</button></div>'
      + '<div id="adresse-qr" hidden style="margin-top:18px;">'+dessinerQR(adresse())
      + '<p style="font-size:12px;color:var(--d2);text-align:center;line-height:1.55;margin-top:12px;">Pour recevoir le ticket par e-mail, si le magasin le propose.</p></div></div>'

      + '<p style="font-size:12.5px;color:var(--d1);line-height:1.6;margin:0 2px 26px;">Ce que vous envoyez est lu par une IA (Claude, d\'Anthropic) pour en extraire le montant, la date et la garantie. Clervio n\'a pas accès à votre boîte mail.</p>'

      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><p class="sl">Reçus récemment</p>'
      + '<button onclick="actualiserCourriels()" style="background:none;border:none;color:var(--g);font-size:12.5px;font-family:inherit;cursor:pointer;min-height:44px;padding:0 4px;">Actualiser</button></div>'
      + (lignes.length ? lignes.map(ligneHTML).join('')
        : '<div class="cd" style="padding:20px;font-size:13.5px;color:var(--d1);line-height:1.6;">Rien pour l\'instant. Ouvrez un e-mail de commande, touchez « Transférer » et collez votre adresse.</div>')

      + '<details class="cd" style="padding:0 18px;margin-top:22px;"><summary style="min-height:52px;display:flex;align-items:center;cursor:pointer;font-size:14px;color:var(--cr);">Tout envoyer automatiquement depuis Gmail</summary>'
      + '<ol style="font-size:13px;color:var(--d1);line-height:1.7;padding:0 0 18px 18px;margin:0;">'
      + '<li>Sur un ordinateur, ouvrez Gmail, puis Paramètres et « Transfert et POP/IMAP ».</li>'
      + '<li>Ajoutez votre adresse Clervio. Google envoie une demande d\'accord : elle s\'affiche ici, dans « Reçus récemment ».</li>'
      + '<li>Une fois confirmée, créez un filtre avec les mots <strong style="color:var(--cr);">{commande facture livraison garantie}</strong> et choisissez « Transférer à » votre adresse.</li>'
      + '</ol></details>'
      + '<button onclick="changerAdresse()" style="background:none;border:none;color:var(--d2);font-size:12.5px;font-family:inherit;cursor:pointer;min-height:44px;width:100%;margin-top:16px;text-decoration:underline;">Vous recevez des indésirables ? Changer d\'adresse</button>';
  }

  async function charger(){
    if (demo()){
      jeton = 'demo000000';
      lignes = [{ id:'demo', statut:'ajoute', sujet:'Votre commande Fnac est confirmée', detail:"199,00 € · retour possible jusqu'au 10 janvier 2027 · garantie jusqu'au 27 décembre 2028", recu_le:new Date().toISOString() }];
      rendre(); return;
    }
    if (!pret()){ rendre(); return; }
    try{
      var a = await supa.rpc('mon_adresse_reception');
      if (a.error) throw a.error;
      jeton = a.data;
      await lire();
    }catch(e){
      journal('err', 'adresse : ' + ((e && e.message) || e));
      var h = el('adresse-contenu');
      if (h) h.innerHTML = '<div class="cd" style="padding:22px;font-size:13.5px;color:var(--d1);line-height:1.6;">Votre adresse n\'a pas pu être chargée. Vérifiez votre connexion.<br><button style="'+FIL+'margin-top:14px;" onclick="chargerAdresse()">Réessayer</button></div>';
    }
  }
  window.chargerAdresse = charger;

  async function lire(){
    var r = await supa.from('courriels_recus').select('id,statut,sujet,detail,recu_le,order_id,extrait,lien,code')
      .eq('user_id', currentUser.id).order('recu_le', { ascending:false }).limit(15);
    if (r.error) throw r.error;
    var qrOuvert = el('adresse-qr') && !el('adresse-qr').hidden;
    lignes = r.data || [];
    rendre();
    if (qrOuvert) window.basculerQR();
    clearTimeout(minuteur);
    if (lignes.some(function(l){ return l.statut === 'en_cours' && Date.now() - new Date(l.recu_le) < 180000; }))
      minuteur = setTimeout(function(){ if (el('p-adresse').classList.contains('on')) lire().catch(function(){}); }, 4000);
  }
  window.actualiserCourriels = function(){ return demo() ? null : lire().then(function(){ dire('À jour.'); }).catch(function(){ dire('Actualisation impossible.'); }); };

  window.copierAdresse = async function(){
    try{ await navigator.clipboard.writeText(adresse()); dire('Adresse copiée.'); }
    catch(e){
      try{ var s = getSelection(), p = document.createRange(); p.selectNodeContents(el('adresse-texte')); s.removeAllRanges(); s.addRange(p); }catch(x){}
      dire('Adresse sélectionnée : copiez-la.');
    }
  };
  window.basculerQR = function(){
    var q = el('adresse-qr'), b = el('adresse-qr-btn'); if (!q || !b) return;
    q.hidden = !q.hidden; b.setAttribute('aria-expanded', String(!q.hidden)); b.textContent = q.hidden ? 'Montrer en caisse' : 'Masquer le code';
  };

  /* Un contact nommé « Clervio » : transférer devient trois lettres et un geste. */
  window.enregistrerContact = async function(){
    var v = 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Clervio\r\nN:;Clervio;;;\r\nEMAIL;TYPE=INTERNET:' + adresse() + '\r\nEND:VCARD\r\n';
    try{
      var f = new File([v], 'Clervio.vcf', { type:'text/vcard' });
      if (navigator.canShare && navigator.canShare({ files:[f] })){ await navigator.share({ files:[f] }); return; }
      var u = URL.createObjectURL(f), a = document.createElement('a');
      a.href = u; a.download = 'Clervio.vcf'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(u); }, 10000);
    }catch(e){ if (!e || e.name !== 'AbortError') dire('Contact impossible à créer : copiez l\'adresse.'); }
  };

  window.changerAdresse = async function(){
    if (demo() || !pret()) return;
    if (!window.confirm('Changer d\'adresse ? L\'ancienne cessera aussitôt de fonctionner, y compris pour vos transferts automatiques.')) return;
    var r = await supa.rpc('renouveler_adresse_reception');
    if (r.error){ dire('Réessayez dans une minute.'); return; }
    jeton = r.data; rendre(); dire('Nouvelle adresse prête.');
  };

  window.ouvrirCourriel = async function(id){
    var l = lignes.find(function(x){ return String(x.id) === String(id); }); if (!l) return;
    if (l.statut === 'confirmation' && l.lien){
      try{ var u = new URL(l.lien); if (u.protocol === 'https:' && /^(mail|mail-settings)\.google\.com$/.test(u.hostname)) window.open(u.href, '_blank', 'noopener'); }catch(e){}
      return;
    }
    if (l.statut === 'ajoute' && l.order_id){
      try{ ORDS = await fetchOrders(); }catch(e){}
      showOrd(l.order_id); return;
    }
    if (l.statut === 'a_verifier' && l.extrait){
      var e = l.extrait;
      enVerification = l.id;
      go('p-scan');
      renderScan('result', {
        extrait: { marchand:e.brand, produit:e.name, montant:e.amount, date_achat:e.order_date, garantie_mois:e.warranty_months, numero_commande:e.order_number },
        fichier: e.fichier || null
      });
    }
  };
  /* Appelés par l'écran de scan */
  window.courrielEnVerification = function(){ return enVerification; };
  window.courrielTermine = async function(enregistre){
    var id = enVerification; enVerification = null;
    if (id && enregistre && pret()) try{ await supa.from('courriels_recus').delete().eq('id', id); }catch(e){}
  };

  /* ── Entrées extérieures ── */
  var ACTIONS = { 'add-order':'p-add-order', 'vault':'p-vault', 'ai':'p-ai', 'scan':'p-scan', 'adresse':'p-adresse' };
  var ECRANS = ['p-home','p-orders','p-vault','p-ai','p-profile'];

  function quandPret(suite){
    var n = 0, t = setInterval(function(){
      var ok = false;
      try{ ok = (sessionState === 'authenticated' || sessionState === 'demo') && el('p-home').classList.contains('on'); }catch(e){}
      if (ok){ clearInterval(t); suite(); } else if (++n > 600) clearInterval(t);
    }, 300);
  }

  function entrees(){
    var q = new URLSearchParams(location.search), h = location.hash.replace(/^#/, '');
    if (q.get('demo') === '1'){
      /* Lien du site public. Jamais de démonstration par-dessus une vraie session. */
      history.replaceState(null, '', '/');
      var n = 0, t = setInterval(function(){
        var etat = 'loading';
        try{ etat = sessionState; }catch(e){}
        if (etat === 'unauthenticated'){ clearInterval(t); loginDemo(); }
        else if (etat !== 'loading' || ++n > 100) clearInterval(t);
      }, 200);
      return;
    }
    if (q.get('partage') === '1'){
      quandPret(async function(){
        try{
          history.replaceState(null, '', '/');
          var c = await caches.open('clervio-partage'), r = await c.match('/partage-fichier');
          if (!r){ dire('Aucun document reçu.'); return; }
          var b = await r.blob(); await c.delete('/partage-fichier');
          go('p-scan');
          analyzeDocument(new File([b], 'partage', { type:b.type }));
        }catch(e){ journal('err', 'partage : ' + ((e && e.message) || e)); }
      });
    } else if (ACTIONS[q.get('action')]){
      quandPret(function(){ history.replaceState(null, '', '/'); go(ACTIONS[q.get('action')]); });
    } else if (ECRANS.indexOf(h) > 0){
      quandPret(function(){ history.replaceState(null, '', '/'); go(h); });
    }
  }

  function surNavigation(){
    if (typeof window.go !== 'function' || window.go.__reception) return;
    var orig = window.go;
    var w = function(id){
      var r = orig.apply(window, arguments);
      if (id === 'p-adresse') charger(); else clearTimeout(minuteur);
      if (id === 'p-home') reglages();
      return r;
    };
    w.__reception = true;
    window.go = w;
  }

  function demarrer(){ surNavigation(); }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', demarrer); else demarrer();
  window.addEventListener('load', function(){ demarrer(); reglages(); });
  setTimeout(demarrer, 1000);
  entrees();
})();
