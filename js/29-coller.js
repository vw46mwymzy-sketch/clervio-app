/* ══ COLLER UN E-MAIL ════════════════════════════════════
   Le client copie un e-mail de commande et le colle ici.
   Ni boîte mail à connecter, ni adresse à configurer : la
   lecture passe par parse-email, déjà en service.
   ════════════════════════════════════════════════════════ */
(function(){
  'use strict';
  if (window.CLERVIO_COLLER) return;
  window.CLERVIO_COLLER = true;

  var MIN = 40, MAX = 12000;

  function journal(t,m){ try{ var D=window.CLERVIO_DIAG; if(D&&D[t]) D[t]('coller',m); }catch(e){} }
  function dire(m){ try{ if (typeof window.toast === 'function') window.toast(m); }catch(e){} }
  function el(id){ return document.getElementById(id); }
  function demo(){ try{ return isLocalDemo(); }catch(e){ return false; } }

  /* Le même e-mail collé deux fois ne crée pas deux achats. */
  function empreinte(t){
    var a = 5381, b = 52711, s = t.replace(/\s+/g, ' ').trim();
    for (var i=0;i<s.length;i++){ var c=s.charCodeAt(i); a=((a*33)^c)>>>0; b=((b*31)^c)>>>0; }
    return 'colle:' + a.toString(16) + b.toString(16) + s.length.toString(16);
  }

  /* parse-email ne lit que les 4 000 premiers caractères : on commence
     à la première ligne qui parle d'un achat, objet conservé. */
  function utile(t){
    var s = t.replace(/\r/g, '').replace(/https?:\/\/\S{40,}/g, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
    if (s.length <= 3900) return s;
    var i = s.search(/commande|facture|total|montant|order|invoice|abonnement/i);
    return s.slice(Math.max(0, i - 300)).slice(0, 3900);
  }

  window.ouvrirColler = function(){
    go('p-scan');
    var c = el('sc-c'); if (!c) return;
    c.innerHTML = '<div style="padding:92px 24px 40px;">'
      + '<h1 class="sr" style="font-size:2.2rem;font-weight:300;color:var(--cr);line-height:1.15;margin-bottom:10px;">Coller un e-mail</h1>'
      + '<p style="font-size:14px;color:var(--d1);line-height:1.6;margin-bottom:20px;">Ouvrez l\'e-mail de commande, sélectionnez tout, copiez, puis collez ici.</p>'
      + '<label for="colle-texte" class="sr-only">Texte de l\'e-mail</label>'
      + '<textarea id="colle-texte" maxlength="' + MAX + '" placeholder="Votre commande n° 12345 est confirmée…" style="width:100%;min-height:210px;background:rgba(255,255,255,.03);border:1px solid rgba(237,224,200,.14);border-radius:16px;padding:16px;color:var(--cr);font-size:16px;line-height:1.55;font-family:inherit;resize:vertical;margin-bottom:12px;"></textarea>'
      + '<button onclick="collerPressePapiers()" style="width:100%;min-height:46px;border-radius:100px;background:none;border:1px solid rgba(237,224,200,.16);color:var(--cr);font-size:14px;font-family:inherit;cursor:pointer;margin-bottom:10px;">Coller ce que j\'ai copié</button>'
      + '<button class="bg fw lg" id="colle-lire" onclick="lireCourrielColle()">Ajouter cet achat</button>'
      + '<p style="font-size:12.5px;color:var(--d1);line-height:1.6;margin-top:18px;">Le texte est lu par une IA (Claude, d\'Anthropic) pour en extraire le montant et les dates. Il n\'est pas conservé dans Clervio.</p>'
      + '<button class="bt" onclick="renderScan(\'choice\')" style="margin-top:8px;min-height:44px;">Annuler</button></div>';
  };

  window.collerPressePapiers = async function(){
    try{
      var t = await navigator.clipboard.readText();
      if (!t.trim()){ dire('Rien n\'est copié pour l\'instant.'); return; }
      el('colle-texte').value = t.slice(0, MAX);
    }catch(e){ el('colle-texte').focus(); dire('Appuyez longuement dans la zone, puis « Coller ».'); }
  };

  window.lireCourrielColle = async function(){
    var t = (el('colle-texte') || {}).value || '';
    if (t.trim().length < MIN){ dire('Collez le texte complet de l\'e-mail.'); return; }
    var bouton = el('colle-lire'); if (bouton){ if (bouton.disabled) return; bouton.disabled = true; }

    renderScan('loading', { type:'texte', note:'Vous pourrez corriger l\'achat ensuite' });
    updateScanProgress(30, 'Lecture de l\'e-mail…');

    if (demo()){
      setTimeout(function(){ renderScan('result', { extrait:{ marchand:'Fnac', produit:'Casque audio', montant:199, date_achat:new Date().toISOString().slice(0,10), garantie_mois:24, numero_commande:'DEMO-123' } }); }, 700);
      return;
    }
    try{
      if (!supa || !currentUser) throw new Error('Connectez-vous pour ajouter un achat.');
      var s = await supa.auth.getSession(), session = s && s.data && s.data.session;
      if (!session) throw new Error('Votre session a expiré. Reconnectez-vous.');
      var id = empreinte(t);

      var r = await fetch(EDGE.parseEmail, {
        method:'POST',
        headers:{ 'Authorization':'Bearer ' + session.access_token, 'Content-Type':'application/json' },
        body: JSON.stringify({
          email_id: id, email_from: '',
          email_subject: (t.split('\n').find(function(l){ return l.trim(); }) || '').trim().slice(0, 200),
          email_date: new Date().toISOString().slice(0, 10), email_body: utile(t)
        })
      });
      var j = await r.json().catch(function(){ return {}; });
      if (r.status === 429) throw new Error('Vos lectures du mois sont utilisées. Vous pouvez encore ajouter l\'achat à la main.');
      if (!r.ok || !j.data) throw new Error('La lecture est indisponible pour le moment. Réessayez, ou ajoutez l\'achat à la main.');
      var d = j.data;
      if (!d.type || d.type === 'none') throw new Error('Aucun achat trouvé dans ce texte. Vérifiez que l\'e-mail est complet.');
      updateScanProgress(100, 'Lecture terminée');

      if (d.type === 'subscription' && Number(d.confidence) >= 0.7){
        window.mesurer('facture_ajoutee', { type:'abonnement', source:'texte' }); await loadVaultData(); dire('Abonnement ajouté.'); goVaultTab('subs'); return;
      }
      var o = await supa.from('orders').select('id').eq('user_id', currentUser.id).eq('raw_email_id', id).maybeSingle();
      if (o && o.data){
        window.mesurer('facture_ajoutee', { type:'achat', source:'texte' });
        ORDS = await fetchOrders();
        try{ updateDashboardStats(buildLocalDashboardStats()); }catch(e){}
        dire('Achat ajouté.'); showOrd(o.data.id); return;
      }
      /* Lecture incertaine : le client vérifie avant d'ajouter. */
      renderScan('result', { extrait:{ marchand:d.brand, produit:d.name, montant:d.amount, date_achat:d.order_date, garantie_mois:d.warranty_months, numero_commande:d.order_number } });
    }catch(e){
      journal('err', (e && e.message) || e);
      renderScan('error', { message:(e && e.message) || 'Lecture impossible.' });
    }
  };

  window.clervioTexteUtile = utile;
})();
