/* ══ PASSWORD ══════════════════════════════════════ */
function togglePw(){const i=document.getElementById('pwin'),eo=document.getElementById('eo'),ec=document.getElementById('ec');i.type=i.type==='password'?(eo.style.display='none',ec.style.display='block','text'):(eo.style.display='block',ec.style.display='none','password')}

/* ══ FACE ID ═══════════════════════════════════════
   Un verrou d'écran, facultatif : le compte reste ouvert par Google ou par e-mail,
   Face ID protège l'accès à l'écran sur cet appareil. Une fois activé, il est demandé
   à l'ouverture, puis au retour après cinq minutes d'absence. */
const VERROU = { actif:false, retour:null, ensuite:null }
const PAGES_SOUS_VERROU = ['p-faceid-reconnect','p-ob2','p-login','p-forgot','p-reset-password']
function faceIdActif(){
  try{ return !!localStorage.getItem('clervio-faceid') && !!window.PublicKeyCredential && !!navigator.credentials }catch(e){ return false }
}
/* Change d'écran sans relancer son contenu : une saisie en cours est conservée */
function montrerPage(id){
  document.querySelectorAll('.pg').forEach(p => p.classList.toggle('on', p.id === id))
}
function verrouiller(){
  if(VERROU.actif) return
  const page = document.querySelector('.pg.on')?.id
  VERROU.actif = true
  VERROU.ensuite = null
  VERROU.retour = ['p-splash','p-ob1','p-ob2','p-login'].includes(page) ? null : page
  document.documentElement.classList.add('verrouille')
  go('p-faceid-reconnect')
}
function leverVerrou(){
  VERROU.actif = false
  document.documentElement.classList.remove('verrouille')
}
function ouvrirApresVerrou(){
  const { retour, ensuite } = VERROU
  leverVerrou()
  if(ensuite) go(ensuite)
  else if(retour) montrerPage(retour)
  else go('p-home')
}
/* Face ID refusé ou clé effacée : on repasse par la connexion normale */
async function autreConnexion(){
  leverVerrou()
  try{ if(supa) await supa.auth.signOut({ scope:'local' }) }catch(e){}
  openSocialAuth('login')
}
function desactiverFaceID(){
  try{ localStorage.removeItem('clervio-faceid') }catch(e){}
  toast('Face ID désactivé')
  go('p-profile')
}
;(function(){
  let cache = 0
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ cache = Date.now(); return }
    if(cache && Date.now() - cache > 300000 && typeof currentUser !== 'undefined' && currentUser && !isLocalDemo() && faceIdActif()) verrouiller()
    cache = 0
  })
})()

function bytesToBase64Url(bytes){
  let binary = ''
  new Uint8Array(bytes).forEach(byte => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}

function base64UrlToBytes(value){
  const padded = value.replace(/-/g,'+').replace(/_/g,'/') + '='.repeat((4 - value.length % 4) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, char => char.charCodeAt(0))
}

async function activateFaceID(){
  localStorage.setItem('clervio-faceid-seen','1')
  if(!window.PublicKeyCredential || !navigator.credentials || !currentUser){
    toast('Biométrie indisponible sur cet appareil')
    go('p-home')
    return
  }
  try{
    const challenge = crypto.getRandomValues(new Uint8Array(32))
    const userId = new TextEncoder().encode(String(currentUser.id)).slice(0,64)
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'CLERVIO' },
        user: {
          id: userId,
          name: currentUser.email || 'utilisateur@clervio.app',
          displayName: currentProfile?.full_name || currentUser.email || 'Utilisateur CLERVIO'
        },
        pubKeyCredParams: [
          { type:'public-key', alg:-7 },
          { type:'public-key', alg:-257 }
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          residentKey: 'preferred',
          userVerification: 'required'
        },
        timeout: 60000,
        attestation: 'none'
      }
    })
    if(!credential) throw new Error('Aucun identifiant créé')
    localStorage.setItem('clervio-faceid', bytesToBase64Url(credential.rawId))
    toast('Face ID activé')
    go('p-home')
  }catch(error){
    console.warn('Biometric setup:', error)
    toast(error?.name === 'NotAllowedError' ? 'Activation annulée' : 'Biométrie non disponible')
    go('p-home')
  }
}

async function doFaceIDReconnect(){
  const credentialId = localStorage.getItem('clervio-faceid')
  if(!credentialId || !window.PublicKeyCredential || !navigator.credentials){
    autreConnexion()
    return
  }
  try{
    // Une session Supabase valide reste obligatoire : la biométrie ne remplace pas le compte.
    if(!supa){ toast('Pas de connexion. Réessayez.'); return }
    const { data: { session } } = await supa.auth.getSession()
    if(!session){ autreConnexion(); return }
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ type:'public-key', id:base64UrlToBytes(credentialId) }],
        userVerification: 'required',
        timeout: 60000
      }
    })
    if(!assertion) throw new Error('Vérification impossible')
    ouvrirApresVerrou()
  }catch(error){
    console.warn('Biometric unlock:', error)
    toast(error?.name === 'NotAllowedError' ? 'Déverrouillage annulé' : 'Vérification impossible')
  }
}

/* Show Face ID reconnect screen if returning user */
function startFaceID(){
  if(localStorage.getItem('clervio-faceid')){
    go('p-faceid-reconnect')
  } else {
    // Not yet activated — go to onboarding
    go('p-ob2')
  }
}



(function(){
  if (window.CLERVIO_RECONNEXION) return;
  window.CLERVIO_RECONNEXION = true;

  async function remplirReconnexion(){
    try{
      var profil = (typeof currentProfile !== 'undefined' && currentProfile) ? currentProfile : null;
      var email = (typeof currentUser !== 'undefined' && currentUser && currentUser.email) ? currentUser.email : '';

      if ((!profil || !email) && typeof supa !== 'undefined' && supa){
        try{
          var s = await supa.auth.getSession();
          var session = s && s.data && s.data.session;
          if (session && session.user){
            if (!email) email = session.user.email || '';
            if (!profil){
              var r = await supa.from('profiles').select('full_name').eq('id', session.user.id).maybeSingle();
              if (r && r.data) profil = r.data;
            }
          }
        }catch(e){}
      }

      var nom = String((profil && (profil.full_name || profil.name)) || '').split(' ')[0];
      var elNom = document.getElementById('reconnect-name');
      if (elNom) elNom.textContent = nom;
    }catch(e){}
  }

  function surNavigation(){
    if (typeof window.go !== 'function' || window.go.__reconnexion) return;
    var orig = window.go;
    var w = function(id){
      var r = orig.apply(window, arguments);
      if (id === 'p-faceid-reconnect') setTimeout(remplirReconnexion, 30);
      if (id === 'p-faceid-prompt'){
        var oui = faceIdActif();
        document.getElementById('faceid-activer').hidden = oui;
        document.getElementById('faceid-retirer').hidden = !oui;
      }
      return r;
    };
    w.__reconnexion = true;
    window.go = w;
  }

  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', surNavigation);
  else surNavigation();
  window.addEventListener('load', surNavigation);
  setTimeout(surNavigation, 900);
})();
