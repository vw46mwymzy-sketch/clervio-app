/* Mesure d'audience, avec PostHog (serveurs de Francfort), réglée au plus strict :
   - rien n'est écrit sur l'appareil, sauf le choix de ne pas être compté ;
   - aucun nom, e-mail, montant, marchand ni contenu : seulement les événements listés plus bas ;
   - aucune capture automatique, aucun enregistrement d'écran, aucun identifiant de compte ;
   - les adresses sont réduites à la page : jamais les paramètres, où passent les jetons de connexion.
   Une panne ou un blocage de la mesure ne change rien au reste. */
(function(){
  'use strict';
  var JETON = 'phc_r6jPnZyFri3zUQvP2sWvvzneogHM9VRCBejgVmAJqKxn';   /* public par nature */
  var ACCUEIL = 'https://eu.i.posthog.com';
  var EVENEMENTS = ['$pageview', '$pageleave',
    'demo_ouverte', 'connexion_commencee', 'compte_cree', 'appli_ouverte',
    'lecture_lancee', 'lecture_reussie', 'lecture_echouee', 'facture_ajoutee', 'ajout_refuse',
    'lettre_ouverte', 'rappel_cree', 'delais_calcules', 'vers_appli'];
  var CLE = 'clervio-mesure';

  function refus(){
    try{ if (localStorage.getItem(CLE) === 'non') return true; }catch(e){}
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  }

  /* https://clervio.app/page?x=1#jeton → https://clervio.app/page, en gardant l'origine des campagnes */
  function adresse(t){
    try{
      var u = new URL(t), garde = [];
      u.searchParams.forEach(function(v, k){ if (/^utm_(source|medium|campaign)$/.test(k) && /^[\w .-]{1,60}$/.test(v)) garde.push(k + '=' + encodeURIComponent(v)); });
      return u.origin + u.pathname + (garde.length ? '?' + garde.join('&') : '');
    }catch(e){ return ''; }
  }
  function nettoyer(o){
    if (typeof o === 'string') return /^[a-z][a-z0-9+.-]*:\/\//i.test(o) ? adresse(o) : o;
    if (!o || typeof o !== 'object') return o;
    if (Array.isArray(o)) return o.map(nettoyer);
    var r = {};
    Object.keys(o).forEach(function(k){ if (k !== 'title' && k !== '$title') r[k] = nettoyer(o[k]); });
    return r;
  }
  function filtrer(e){
    if (!e || refus() || EVENEMENTS.indexOf(e.event) < 0) return null;
    ['properties', '$set', '$set_once'].forEach(function(k){ if (e[k]) e[k] = nettoyer(e[k]); });
    return e;
  }

  var attente = [], pret = false;
  /* Détails admis : un nombre, un oui/non, ou un mot-clé court écrit dans le code */
  window.mesurer = function(nom, details){
    if (EVENEMENTS.indexOf(nom) < 0 || refus()) return;
    var p = {};
    Object.keys(details || {}).forEach(function(k){
      var v = details[k];
      if (typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && /^[a-z0-9_-]{1,24}$/.test(v))) p[k] = v;
    });
    if (pret) try{ window.posthog.capture(nom, p); }catch(e){}
    else if (attente.length < 40) attente.push([nom, p]);
  };

  function charger(){
    if (refus() || !/^(www\.)?clervio\.app$/.test(location.hostname)) return;
    /* amorce officielle de PostHog */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register unregister set_config opt_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    window.posthog.init(JETON, {
      api_host:ACCUEIL, defaults:'2026-08-30',
      cookieless_mode:'always', person_profiles:'never',
      autocapture:false, rageclick:false, capture_dead_clicks:false, capture_heatmaps:false, capture_exceptions:false, capture_performance:false,
      disable_session_recording:true, disable_surveys:true, advanced_disable_flags:true, advanced_disable_toolbar_metrics:true,
      disable_external_dependency_loading:true,
      capture_pageview:true, capture_pageleave:true,
      mask_personal_data_properties:true,
      before_send:filtrer,
      loaded:function(){ setTimeout(function(){ pret = true; attente.splice(0).forEach(function(a){ window.mesurer(a[0], a[1]); }); }, 0); }
    });
  }

  /* Bouton « Ne pas me compter », sur les pages de confidentialité */
  function boutons(){
    document.querySelectorAll('[data-mesure]').forEach(function(b){
      var non = refus();
      b.textContent = non ? 'Accepter d’être compté' : 'Ne pas me compter';
      var etat = b.parentNode.querySelector('[data-mesure-etat]');
      if (etat) etat.textContent = non ? 'Vos visites ne sont pas comptées sur cet appareil.' : 'Vos visites sont comptées, sans savoir qui vous êtes.';
    });
  }
  document.addEventListener('click', function(ev){
    var c = ev.target.closest && ev.target.closest('[data-mesure],a[href="/"]');
    if (!c) return;
    if (!c.hasAttribute('data-mesure')){ if (location.pathname !== '/') window.mesurer('vers_appli'); return; }
    try{ if (localStorage.getItem(CLE) === 'non') localStorage.removeItem(CLE); else localStorage.setItem(CLE, 'non'); }catch(e){}
    boutons();
  });
  var calcul = document.querySelector('#calcul form');
  if (calcul) calcul.addEventListener('change', function(){ window.mesurer('delais_calcules'); }, { once:true });

  if (document.readyState !== 'loading') boutons(); else document.addEventListener('DOMContentLoaded', boutons);
  if (document.readyState === 'complete') setTimeout(charger, 300); else window.addEventListener('load', function(){ setTimeout(charger, 300); });
  window.CLERVIO_MESURE = { nettoyer:nettoyer, filtrer:filtrer, refus:refus };
})();
