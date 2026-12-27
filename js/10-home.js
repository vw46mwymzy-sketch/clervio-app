/* ══ DASHBOARD STATS — depuis Supabase ═════════════════ */
function monthlyEquivalent(item){
  const amount = Number(item?.amt) || 0
  if(item?.freq === 'an') return amount / 12
  if(item?.freq === 'trim.') return amount / 3
  return amount
}

function annualEquivalent(item){
  const amount = Number(item?.amt) || 0
  if(item?.freq === 'an') return amount
  if(item?.freq === 'trim.') return amount * 4
  return amount * 12
}

function buildLocalDashboardStats(){
  return {
    active_orders: ORDS.filter(o => !/livré|retour|rembours|annul/i.test(String(o.st||''))).length,
    orders_count: ORDS.length,
    warranties_count: WARR.length,
    subscriptions_count: SUBS.length + CONTR.length,
    pending_refunds: ORDS.filter(o => /retour|rembours/i.test(String(o.st||''))).length,
    unread_alerts: 0,
    savings_amount: 0
  }
}

async function updateDashboardStats(stats){
  if(!stats) return
  const values = {
    /* Le total, pas seulement les commandes en cours : l'accueil se disait
       « prêt » (vide) dès que tous les achats étaient livrés. */
    '.stat-orders': Math.max(ORDS.length, Number(stats.orders_count) || 0),
    '.stat-warr': stats.warranties_count ?? 0,
    '.stat-subs': stats.subscriptions_count ?? 0,
    '.stat-refunds': stats.pending_refunds ?? stats.refunds_count ?? 0
  }
  Object.entries(values).forEach(([selector, value]) => {
    document.querySelectorAll(selector).forEach(el => { el.textContent = value })
  })

  // Ne jamais présenter les dépenses mensuelles comme des économies.
  const savings = parseFloat(stats.savings_amount ?? stats.total_savings ?? 0) || 0
  document.querySelectorAll('#savings-amount-home,#savings-amount-profile').forEach(el => {
    el.textContent = eurosRonds(Math.max(0, savings))
  })

  const alertsCount = stats.unread_alerts || 0
  const alertsBadge = document.getElementById('alerts-count')
  if(alertsBadge) alertsBadge.textContent = alertsCount > 0 ? alertsCount + ' alerte' + (alertsCount>1?'s':'') : ''
}


/* ══ MODE DÉMO LOCAL — aucune session ni donnée partagée ═ */
function donneesDemo(){
  const jour = n => { const d = new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return d }
  const iso = n => jour(n).toISOString().slice(0,10)
  const fr = (n, o) => jour(n).toLocaleDateString('fr-FR', o || {day:'numeric',month:'short',year:'numeric'})
  const court = {day:'numeric',month:'short'}
  return {
    orders: [
      { id:'demo-o1', brand:'Équipement de la maison', name:'Machine à café', amt:189.90, st:'Livré', sc:'g', dt:fr(-429), orderDate:iso(-429), warr:24, warrantyEndsAt:iso(301), ref:'F-20418' },
      { id:'demo-o2', brand:'Librairie', name:'Lampe de bureau', amt:64, st:'Livré', sc:'g', dt:fr(-6), orderDate:iso(-6), warr:24, warrantyEndsAt:iso(724), returnDeadline:iso(8), retour:fr(8,court) },
      { id:'demo-o3', brand:'Sport', name:'Chaussures de trail', amt:119, st:'En transit', sc:'o', dt:fr(-3), orderDate:iso(-3), carrier:'Colissimo' }
    ],
    subscriptions: [
      { id:'demo-s1', type:'subs', name:'Salle de sport', sub:'Mensuel, sans engagement', amt:29.90, freq:'mois', next:fr(5,court), nextAt:iso(5), st:'active', res:true },
      { id:'demo-s2', type:'subs', name:'Téléphone et internet', sub:'Forfait et box', amt:44.98, freq:'mois', next:fr(12,court), nextAt:iso(12), st:'active', res:true }
    ],
    warranties: [
      { id:'demo-w1', brand:'Équipement de la maison', name:'Machine à café', exp:fr(301), days:301, st:'g' },
      { id:'demo-w2', brand:'Librairie', name:'Lampe de bureau', exp:fr(724), days:724, st:'g' }
    ],
    contracts: [
      { id:'demo-c1', type:'contracts', name:'Assurance habitation', sub:'Appartement', amt:28.50, freq:'mois', next:fr(9,court), nextAt:iso(9), renew:fr(74), renewAt:iso(74), st:'active', res:true }
    ],
    documents: [
      { id:'demo-d1', brand:'Électricité', name:'Facture d’électricité', sub:'facture', quand:fr(-38), montant:87.30, chemin:null, poids:0 },
      { id:'demo-d2', brand:'Garage', name:'Révision et freins', sub:'facture', quand:fr(-115), montant:357, chemin:null, poids:0 },
      { id:'demo-d3', brand:'Travaux', name:'Toiture', sub:'facture', quand:fr(-190), montant:8910, chemin:null, poids:0 }
    ],
    folders: []
  }
}

function cloneDemoData(items){
  return items.map(item => ({ ...item }))
}

async function enterLocalDemo(){
  await waitForAppReady()
  try{ sessionStorage.setItem('clervio-demo-mode','1') }catch(e){}
  sessionState = 'demo'
  clearTimeout(sessionTimeout)
  currentUser = null
  currentProfile = { full_name:'Lou', plan:'gratuit' }
  const exemple = donneesDemo()
  ORDS = cloneDemoData(exemple.orders)
  SUBS = cloneDemoData(exemple.subscriptions)
  WARR = cloneDemoData(exemple.warranties)
  CONTR = cloneDemoData(exemple.contracts)
  DOCS = cloneDemoData(exemple.documents)
  FOLDERS = cloneDemoData(exemple.folders)
  const loading = document.getElementById('loading-screen')
  if(loading){ loading.classList.add('hidden'); setTimeout(()=>loading.remove(), 400) }
  showDemoBanner()
  const ecrire = (id, t) => { const el = document.getElementById(id); if(el) el.textContent = t }
  ecrire('profile-name','Lou'); ecrire('prof-init','L'); ecrire('profile-badge','Démonstration'); ecrire('prof-abo-detail','Découverte, gratuit')
  updateDashboardStats(buildLocalDashboardStats())
  go('p-home')
}

function exitLocalDemo(){
  try{ sessionStorage.removeItem('clervio-demo-mode') }catch(e){}
  sessionState = 'unauthenticated'
  currentUser = null
  currentProfile = null
  ORDS = []; SUBS = []; WARR = []; CONTR = []; DOCS = []; FOLDERS = []
  hideDemoBanner()
  if(typeof openSocialAuth === 'function') openSocialAuth('signup')
  else go('p-ob2')
}

async function loginDemo(){
  mesurer('demo_ouverte')
  const buttons = Array.from(document.querySelectorAll('button')).filter(button => button.textContent.includes('démonstration'))
  buttons.forEach(button => { button.textContent='Préparation…'; button.disabled=true })
  try{
    await enterLocalDemo()
    toast('Démonstration ouverte')
  } finally {
    buttons.forEach(button => { button.textContent='Explorer la démonstration'; button.disabled=false })
  }
}


/* ══ PRICING PAGE LINK ══════════════════════════════════ */
function showPricing(){ go('p-pricing') }

