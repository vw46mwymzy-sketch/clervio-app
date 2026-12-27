/* ══ ORDERS ═════════════════════════════════════════ */
/* ══ STORAGE ═══════════════════════════════════════════ */
// Aucune donnée démo en production — données chargées depuis Supabase uniquement
function loadOrders(){
  try{
    const saved = localStorage.getItem('clervio-orders')
    return saved ? JSON.parse(saved) : []
  }catch(e){ return [] }
}

function saveOrders(orders){
  try{ localStorage.setItem('clervio-orders', JSON.stringify(orders)) }catch(e){}
}

function addOrder(order){
  const orders = loadOrders()
  order.id = Date.now()
  orders.unshift(order)
  saveOrders(orders)
  return orders
}

let ORDS = loadOrders()
async function renderOrds(f){
  const el=document.getElementById('olist');if(!el)return
  try{
  ORDS = await fetchOrders()
  const totalEl = document.getElementById('orders-total')
  if(totalEl) totalEl.textContent = ORDS.length + (ORDS.length > 1 ? ' achats' : ' achat')
  const filt=ORDS.filter(o => {
    const status = String(o.st || '').toLowerCase()
    if(f === 'all') return true
    if(f === 'd') return status === 'livré'
    if(f === 'r') return status.includes('retour') || status.includes('rembours')
    if(f === 't') return status !== 'livré' && !status.includes('retour') && !status.includes('rembours') && status !== 'annulée'
    return true
  })
  if(filt.length === 0){
    el.innerHTML=`<div class="empty-state"><div class="es-icon">📦</div><h3>Aucun achat</h3><p>${f==='all' ? 'Photographiez une facture ou ajoutez votre premier achat à la main.' : 'Rien dans cette catégorie.'}</p><button class="bgh" onclick="toggleFabMenu('orders')" style="font-size:13px;">Ajouter un achat</button></div>`
    return
  }
  el.innerHTML=filt.map((o,i)=>{
    const amount = Number(o.amt) || 0
    return `<div class="cd tp" data-order-id="${escapeHTML(o.id)}" onclick="showOrd(this.dataset.orderId)" style="margin-bottom:10px;display:flex;align-items:center;gap:14px;animation:sk .45s var(--e) ${i*.07}s both;">
      <div style="width:52px;height:52px;border-radius:15px;flex-shrink:0;background:var(--s2);display:flex;align-items:center;justify-content:center;border:1px solid var(--ln2);box-shadow:0 4px 12px rgba(0,0,0,.3);">${logo(o.brand)}</div>
      <div class="f1 mn0"><div style="font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--g);margin-bottom:2px;font-weight:600;">${escapeHTML(o.brand)}</div><div style="font-size:13px;color:var(--cr);font-weight:400;" class="el">${escapeHTML(o.name)}</div><div style="font-size:11px;color:var(--d2);margin-top:2px;">${escapeHTML(o.dt)}</div></div>
      <div style="text-align:right;flex-shrink:0;"><div class="sr" style="font-size:1.15rem;color:var(--g);font-weight:300;margin-bottom:5px;">${euros(amount)}</div><span class="ba ba-${escapeHTML(o.sc || 'b')}">${escapeHTML(o.st)}</span></div>
    </div>`
  }).join('')
  }catch(err){
    console.error('renderOrds:', err)
    if(el) el.innerHTML='<div class="empty-state"><div class="es-icon">⚠️</div><h3>Impossible de charger</h3><p>Vérifiez votre connexion, puis réessayez.</p><button class="bgh" onclick="renderOrds(&#39;all&#39;)" style="font-size:13px;">Réessayer</button></div>'
  }
}
function fO(f,b){document.querySelectorAll('#p-orders .tab').forEach(t=>t.classList.remove('on'));b?.classList.add('on');renderOrds(f)}
function showOrd(id){
  const o=ORDS.find(x=>String(x.id)===String(id));if(!o)return
  const statuses=['En attente','Confirmée','Expédiée','En transit','Livré']
  const currentStatus=String(o.st||'En attente')
  const isReturn=/retour|rembours/i.test(currentStatus)
  let currentIndex=statuses.indexOf(currentStatus)
  if(currentIndex<0) currentIndex=isReturn?4:0
  const steps=statuses.map((label,index)=>({
    l:label==='Livré'?'Livrée':label,
    d:index===0 ? String(o.dt||'') : (index===statuses.length-1 ? (o.livr || 'Date non communiquée') : ''),
    ok:index<currentIndex || (index===currentIndex && currentStatus==='Livré'),
    cur:index===currentIndex && currentStatus!=='Livré'
  }))
  if(isReturn) steps.push({l:'Retour / remboursement',d:'',ok:false,cur:true})

  let stepsHtml=''
  steps.forEach((s,i)=>{
    const dotColor=s.ok?'linear-gradient(150deg,var(--gh),var(--gd))':s.cur?'var(--g)':'rgba(255,255,255,.15)'
    const dotGlow=s.ok?'0 0 10px rgba(201,168,76,.45)':s.cur?'0 0 0 4px rgba(201,168,76,.14),0 0 18px rgba(201,168,76,.5)':'none'
    const lineColor=s.ok?'linear-gradient(180deg,var(--g),rgba(201,168,76,.35))':'var(--ln2, rgba(255,255,255,.07))'
    const textColor=s.cur?'var(--g)':s.ok?'var(--d1)':'var(--d2)'
    const lineHtml=i<steps.length-1?'<div style="width:1px;flex:1;min-height:14px;background:'+lineColor+';margin:3px 0;"></div>':''
    stepsHtml+='<div style="display:flex;gap:14px;margin-bottom:10px;"><div style="display:flex;flex-direction:column;align-items:center;"><div style="width:10px;height:10px;border-radius:50%;flex-shrink:0;background:'+dotColor+';box-shadow:'+dotGlow+';"></div>'+lineHtml+'</div><div style="padding-bottom:6px;"><div style="font-size:12px;color:'+textColor+';">'+escapeHTML(s.l)+'</div>'+(s.d?'<div style="font-size:10px;color:var(--d2);margin-top:3px;">'+escapeHTML(s.d)+'</div>':'')+'</div></div>'
  })

  const amount=Number(o.amt)||0
  let html='<div style="padding:62px 22px 24px;">'
  html+='<p class="sl" style="margin-bottom:10px;">'+escapeHTML([o.brand!=='—'&&o.brand, o.dt!=='—'&&o.dt, o.ref&&'n° '+o.ref].filter(Boolean).join(', '))+'</p>'
  
  html+='<h2 style="font-family:Cormorant Garamond,serif;font-size:2rem;font-weight:300;color:var(--cr);margin-bottom:4px;">'+escapeHTML(o.name)+'</h2>'
  html+='<div style="font-family:Cormorant Garamond,serif;font-size:2.1rem;font-weight:400;margin-bottom:16px;background:linear-gradient(135deg,var(--gh),var(--g));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;">'+euros(amount)+'</div>'
  html+='<span class="ba ba-'+escapeHTML(o.sc||'b')+'">'+escapeHTML(o.st)+(currentStatus==='Livré'&&o.livr?' le '+escapeHTML(o.livr):'')+'</span>'
  if(typeof delaisAchat === 'function') html+=delaisAchat(o)
  if(currentStatus!=='Livré') html+='<div style="margin:20px 0 22px;background:var(--s2);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:16px 12px;">'+stepsHtml+'</div>'

  if(o.facture){
    html+='<div style="display:flex;gap:8px;margin-bottom:10px;"><div class="cd tp" data-p="'+escapeHTML(o.facture)+'" onclick="ouvrirFacture(this.dataset.p)" style="display:flex;align-items:center;gap:12px;flex:1;"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg><span style="font-size:13px;color:var(--cr);flex:1;">Facture</span><svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></div><button data-id="'+escapeHTML(o.id)+'" data-p="'+escapeHTML(o.facture)+'" onclick="retirerFacture(this.dataset.id,this.dataset.p)" aria-label="Retirer la facture" style="background:none;border:1px solid rgba(237,224,200,.09);border-radius:16px;padding:0 14px;color:rgba(237,224,200,.22);cursor:pointer;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>'
  }else{
    html+='<button data-id="'+escapeHTML(o.id)+'" onclick="attacherFacture(this.dataset.id)" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px dashed rgba(201,168,76,.22);border-radius:16px;padding:15px;margin-bottom:10px;color:var(--d1);font-size:13px;cursor:pointer;font-family:inherit;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Joindre la facture</button>'
  }
  if(o.tracking){
    html+='<div class="cd tp" data-id="'+escapeHTML(o.id)+'" data-tracking="'+escapeHTML(o.tracking)+'" onclick="trackDelivery(this.dataset.id,this.dataset.tracking)" style="display:flex;align-items:center;gap:12px;margin-bottom:10px;"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.5" stroke-linecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg><span style="font-size:13px;color:var(--d1);flex:1;">📦 Suivre · '+escapeHTML(o.tracking)+'</span><span style="font-size:11px;color:var(--g);">Actualiser</span></div>'
  }
  if(o.warr && !o.warrantyEndsAt){
    html+='<div class="cd tp" onclick="go(\'p-vault\')" style="display:flex;align-items:center;gap:12px;"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.5" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span style="font-size:13px;color:var(--d1);flex:1;">Garantie '+escapeHTML(o.warr)+' mois</span><span style="font-size:11px;color:var(--g);">Voir dans le coffre</span></div>'
  }
  if(o.notes && o.notes.trim()){
    html+='<button data-id="'+escapeHTML(o.id)+'" onclick="genererDossierLitige(this.dataset.id)" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px solid rgba(201,168,76,.22);border-radius:100px;padding:13px;margin-top:14px;color:var(--gh);font-size:12.5px;cursor:pointer;font-family:inherit;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--gh)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>Constituer le dossier de litige</button>'
  }
  if(o.refundStatus){
    var _lbl = o.refundStatus==='attente' ? 'Remboursement en attente' : (o.refundStatus==='recu' ? 'Remboursement reçu' : 'Remboursement refusé')
    var _coul = o.refundStatus==='attente' ? 'var(--gh)' : (o.refundStatus==='recu' ? '#8FBF7F' : '#E08A7A')
    html+='<div class="cd" style="margin-top:18px;padding:16px 18px;">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:'+(o.refundStatus==='attente'?'12':'0')+'px;">'
      +'<span style="font-size:12.5px;color:'+_coul+';">● '+_lbl+'</span>'
      +(o.refundAmount!=null?'<span style="font-size:13px;color:var(--cr);">'+euros(o.refundAmount)+'</span>':'')
      +'</div>'
      +(o.refundStatus==='attente'?'<div style="display:flex;gap:8px;"><button data-id="'+escapeHTML(o.id)+'" data-m="'+(o.amt||0)+'" onclick="confirmerRemboursementRecu(this.dataset.id,parseFloat(this.dataset.m))" style="flex:1;height:38px;border:none;border-radius:100px;background:rgba(143,191,127,.14);color:#8FBF7F;font-size:12px;font-family:inherit;">Reçu</button><button data-id="'+escapeHTML(o.id)+'" onclick="marquerRemboursementRefuse(this.dataset.id)" style="flex:1;height:38px;border:none;border-radius:100px;background:rgba(224,138,122,.10);color:#E08A7A;font-size:12px;font-family:inherit;">Refusé</button></div>':'')
      +'</div>'
  }
  if(o.returnDeadline){
    var _jrsRetour = Math.ceil((new Date(o.returnDeadline+'T00:00:00') - new Date())/86400000)
    if(_jrsRetour>=0){
      html+='<button data-id="'+escapeHTML(o.id)+'" onclick="imprimerBonRetour(this.dataset.id)" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px dashed rgba(237,224,200,.20);border-radius:100px;padding:13px;margin-top:12px;color:var(--d1);font-size:12.5px;cursor:pointer;font-family:inherit;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--d1)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6,9 6,2 18,2 18,9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>Imprimer le bon de retour</button>'
    }
  }
  html+='<button data-id="'+escapeHTML(o.id)+'" onclick="aiderReclamationParId(this.dataset.id)" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px solid rgba(201,168,76,.24);border-radius:100px;padding:14px;margin-top:18px;color:var(--cr);font-size:13px;cursor:pointer;font-family:inherit;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>Faire une réclamation</button>'
  html+='<button data-id="'+escapeHTML(o.id)+'" onclick="rangerDansCoffre(this.dataset.id)" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px solid rgba(237,224,200,.10);border-radius:100px;padding:14px;margin-top:18px;color:var(--d1);font-size:13px;cursor:pointer;font-family:inherit;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--d1)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Ranger dans le coffre</button>'
  html+='<div style="margin-top:26px;padding-top:17px;border-top:1px solid rgba(237,224,200,.08);display:flex;justify-content:space-between;gap:12px;font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--d2);">'
    +(o.warr?'<span>Garantie '+escapeHTML(o.warr)+' mois</span>':'')
    +(o.retour?'<span>Retour avant le '+escapeHTML(o.retour)+'</span>':'')
    +((!o.warr&&!o.retour)?'<span style="margin:0 auto;">Aucune garantie enregistrée</span>':'')
    +'</div>'
  html+='</div>'
  document.getElementById('od-c').innerHTML=html
  go('p-od')
}

// ── Variables globales du vault — vides par défaut, remplies depuis Supabase
let SUBS = []   // Abonnements
let WARR = []   // Garanties  
let CONTR = []  // Contrats & baux
let DOCS  = []  // Documents récents

const euros = n => (Number(n)||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})
const eurosRonds = n => Math.round(Number(n)||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0})

/* Une graduation : n traits, dont la part r encore devant soi reste allumée */
function graduation(n, r){
  return '<div class="grad" style="--n:'+n+';--r:'+Math.max(0,Math.min(1,r)).toFixed(3)+'" aria-hidden="true"><i></i><b></b></div>'
}
function tempsRestant(jours){
  if(jours < 0) return 'délai passé'
  if(jours === 0) return 'dernier jour'
  if(jours < 60) return 'encore '+jours+' jour'+(jours>1?'s':'')
  const m = Math.round(jours/30.44)
  return 'encore '+(m < 24 ? m+' mois' : Math.floor(m/12)+' ans'+(m%12 ? ' et '+m%12+' mois' : ''))
}
function ligneGarantie(w, i){
  const j = Number(w.days)||0
  return '<div class="echeance" style="animation:sk .5s var(--e2) '+(i%8)*.06+'s both"><p><strong>'+escapeHTML(w.name)+'</strong><em>'+tempsRestant(j)+'</em></p>'
    +graduation(24, j/730)+'<p><span>'+escapeHTML(w.brand==='—'?'':w.brand)+'</span><span>jusqu’au '+escapeHTML(w.exp)+'</span></p></div>'
}
function rienIci(t){ return '<p class="rien">'+t+'</p>' }

/* « Électricité, 12 nov. 2026, 87,30 € » : de quoi reconnaître une facture sans l'ouvrir */
function detailDocument(d){
  const montant = d.montant ? d.montant.toLocaleString('fr-FR',{style:'currency',currency:'EUR'}) : ''
  return [d.brand !== '—' && d.brand !== d.name ? d.brand : '', d.quand, montant].filter(Boolean).join(', ') || d.sub || 'document'
}

/* La date saisie une fois se répète : on affiche le prochain prélèvement, pas le premier */
function prochainPrelevement(iso, frequence, aujourdhui){
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '')
  if(!m) return null
  const jour = aujourdhui || new Date().toLocaleDateString('sv-SE')
  const pas = { weekly:0, monthly:1, quarterly:3, yearly:12 }[frequence]
  if(pas === undefined) return iso
  for(let i = 0; i < 1200; i++){
    let d
    if(pas === 0) d = new Date(Date.UTC(+m[1], m[2]-1, +m[3] + 7*i))
    else{
      const mois = m[2]-1 + pas*i, fin = new Date(Date.UTC(+m[1], mois+1, 0)).getUTCDate()
      d = new Date(Date.UTC(+m[1], mois, Math.min(+m[3], fin)))
    }
    const t = d.toISOString().slice(0,10)
    if(t >= jour) return t
  }
  return iso
}
const TYPES_DOCUMENT = { invoice:'facture', receipt:'reçu', warranty:'garantie', contract:'contrat', other:'document' }

// ── Charger les données vault depuis Supabase après auth
async function loadVaultData(){
  if(!currentUser || !supa) return

  // Réinitialiser les collections afin qu'aucune donnée locale ou d'un ancien compte ne persiste.
  SUBS = []
  WARR = []
  CONTR = []
  DOCS = []
  FOLDERS = []

  try{
    const [subsResult, warrResult, docsResult, foldersResult] = await Promise.all([
      supa.from('subscriptions').select('*').eq('user_id', currentUser.id).eq('status', 'active').order('created_at', { ascending: false }),
      supa.from('vault_documents').select('*').eq('user_id', currentUser.id).not('warranty_ends_at', 'is', null).gt('warranty_ends_at', new Date().toISOString().split('T')[0]).order('warranty_ends_at', { ascending: true }).limit(20),
      supa.from('vault_documents').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false }).limit(500),
      supa.from('vault_folders').select('*').eq('user_id', currentUser.id).order('position', { ascending: true, nullsFirst: false })
    ])

    if(subsResult.error) console.warn('Subscriptions loading:', subsResult.error)
    const allSubs = (subsResult.data || []).map(s => ({ ...s, next_billing_at:prochainPrelevement(s.next_billing_at, s.frequency) })).map(s => ({
      id:s.id, type:['contract','contracts','lease'].includes(s.type) ? 'contracts' : 'subs', name:s.name || 'Abonnement', sub:s.description || s.name || '',
      amt:Number(s.amount)||0,
      freq:s.frequency === 'monthly' ? 'mois' : s.frequency === 'yearly' ? 'an' : 'trim.',
      next:s.next_billing_at ? new Date(s.next_billing_at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) : '—',
      nextAt:s.next_billing_at || null, renewAt:s.renewal_date || null,
      st:s.status, res:s.cancellable !== false,
      renew:s.renewal_date ? new Date(s.renewal_date).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}) : null
    }))
    CONTR = allSubs.filter(s => s.type === 'contracts')
    SUBS = allSubs.filter(s => !CONTR.includes(s))

    if(warrResult.error) console.warn('Warranties loading:', warrResult.error)
    WARR = (warrResult.data || []).map(d => {
      const exp = new Date(d.warranty_ends_at)
      const days = Math.max(0, Math.ceil((exp - new Date()) / 86400000))
      return { id:d.id, brand:d.brand || '—', name:d.name || 'Garantie', exp:exp.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}), days, st:days <= 30 ? 'r' : 'g' }
    })

    if(docsResult.error) console.warn('Documents loading:', docsResult.error)
    DOCS = (docsResult.data || []).map(d => ({
      id:d.id, brand:d.brand || '—', name:d.name || 'Document', sub:TYPES_DOCUMENT[d.type] || 'document',
      date:d.created_at ? new Date(d.created_at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) : '—',
      quand:(d.doc_date || d.created_at) ? new Date(d.doc_date || d.created_at).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}) : '',
      montant:Number(d.amount) || 0,
      chemin:d.file_path || null, poids:d.file_size || 0
    }))

    if(foldersResult.error){
      console.warn('Folders loading:', foldersResult.error)
      FOLDERS = loadFolders()
    }else{
      FOLDERS = (foldersResult.data || []).map(f => ({
        id:f.id, name:f.name || 'Dossier', icon:f.icon || '📁',
        color:{ val:f.color_val || FOLDER_COLORS[0].val, border:f.color_border || FOLDER_COLORS[0].border, icon:f.color_icon || FOLDER_COLORS[0].icon },
        docs:Array.isArray(f.docs) ? f.docs : [],
        createdAt:f.created_at ? new Date(f.created_at).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}) : '—'
      }))
      saveFolders(FOLDERS)
    }
  }catch(e){
    console.warn('loadVaultData error:', e)
    FOLDERS = loadFolders()
  }
}

function renderVault(filter){
  const el=document.getElementById('vc');if(!el)return
  let html=''

  // Dossiers toujours en premier
  html += renderFolderSection(filter)
  if(filter==='folders'){el.innerHTML=html;return}

  // ── Empty state global si rien du tout
  if(filter==='all' && SUBS.length===0 && WARR.length===0 && CONTR.length===0 && DOCS.length===0 && loadFolders().length===0){
    el.innerHTML=`<div class="empty-state" style="padding-top:32px;">
      <div class="es-icon">🔐</div>
      <h3>Coffre vide</h3>
      <p>Photographiez une facture ou ajoutez un abonnement : Clervio surveille ensuite les échéances.</p>
      <button class="bg" onclick="go('p-scan')" style="margin-bottom:10px;">Scanner une facture</button>
      <br/>
      <button class="bgh" onclick="go('p-add-sub')" style="font-size:13px;background:none;border:1px solid rgba(255,255,255,.1);color:var(--d1);">Ajouter manuellement</button>
    </div>`
    return
  }

  const allSubs=[...SUBS,...CONTR]

  // Banner total (subs/contracts/all)
  if(filter==='all'||filter==='subs'||filter==='contracts'){
    const selectedItems=allSubs.filter(s=>filter==='all'||s.type===filter)
    const tot=selectedItems.reduce((a,s)=>a+monthlyEquivalent(s),0)
    const annual=selectedItems.reduce((a,s)=>a+annualEquivalent(s),0)
    if(tot>0) html+=`
    <div class="glcd" style="margin-bottom:20px;">
      <p class="sl" style="margin-bottom:8px;">${filter==='all'?'Total mensuel':'Total'}</p>
      <div style="font-family:'DM Sans',sans-serif;font-size:2.8rem;font-weight:200;letter-spacing:-.06em;font-feature-settings:'tnum' 1;background:linear-gradient(135deg,var(--gh),var(--g));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:.9;margin-bottom:12px;">${eurosRonds(tot)}<span class="par">par mois</span></div>
      <p style="font-size:12px;color:var(--d1);line-height:1.55;">Coût annuel estimé : <span style="color:var(--g);font-weight:600;">${eurosRonds(annual)}</span></p>
    </div>`
  }

  // ── DOCUMENTS RÉCENTS — toujours visibles, pas en accordéon
  if(filter==='all'||filter==='docs'){
    if(filter==='all') html+=`<p class="sl" style="margin-bottom:11px;">Documents récents</p>`
    html+=DOCS.map((d,i)=>`
      <div class="cd tp"${d.chemin?` onclick="coffreOuvrir('${escapeHTML(d.chemin)}')"`:''} style="margin-bottom:8px;display:flex;align-items:center;gap:14px;padding:14px 16px;animation:sk .4s var(--e2) ${i*.07}s both;">
        <div class="vic">${logo(d.brand)}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:13px;color:var(--cr);font-weight:400;margin-bottom:2px;white-space:nowrap;overflow:visible;text-overflow:ellipsis;">${escapeHTML(d.name)}</div>
          <div style="font-size:11px;color:var(--d2);">${escapeHTML(detailDocument(d))}${d.chemin?'':', sans pièce jointe'}</div>
        </div>
        ${d.chemin?`<svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg>`:``}<button onclick="event.stopPropagation();supprimerDocument('${escapeHTML(d.id)}')" aria-label="Supprimer" style="background:none;border:none;padding:7px;margin-left:4px;color:rgba(237,224,200,.20);cursor:pointer;flex-shrink:0;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
      </div>`).join('')
    html+=`<button onclick="ajouterDocument()" style="display:flex;align-items:center;justify-content:center;gap:9px;width:100%;background:none;border:1px dashed rgba(201,168,76,.22);border-radius:16px;padding:15px;margin-top:4px;color:var(--d1);font-size:13px;cursor:pointer;font-family:inherit;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Ajouter un document</button>`
    if(filter==='all') html+=`<div style="height:6px;"></div>`
  }

  // ── SECTIONS EN ACCORDÉON pour le mode "all"
  if(filter==='all'){
    // Garanties accordéon
    html += makeAccordion('garanties','Garanties',
      `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      WARR.map(ligneGarantie).join('')
    )

    // Abonnements accordéon
    html += makeAccordion('abonnements','Abonnements',
      `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
      `` + SUBS.map(s=>`
        <div class="cd tp" onclick="showSub('${escapeHTML(s.id)}')" style="margin-bottom:8px;display:flex;align-items:center;gap:14px;padding:14px 16px;${s.st==='paused'?'opacity:.5':''}">
          <div class="vic">${logo(s.name)}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;color:var(--cr);font-weight:500;margin-bottom:1px;">${escapeHTML(s.name)}</div>
            <div style="font-size:11px;color:var(--d2);">${escapeHTML(s.sub)}</div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:300;color:var(--g);letter-spacing:-.02em;">${euros(s.amt)}</div>
            <div style="font-size:10px;color:var(--d2);">par ${escapeHTML(s.freq)}</div><div style="font-size:9.5px;color:rgba(201,168,76,.72);margin-top:4px;white-space:nowrap;">${eurosRonds(annualEquivalent(s))} par an</div>
          </div>
        </div>`).join('')
    )

    // Contrats accordéon
    html += makeAccordion('contrats','Contrats & Baux',
      `<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>`,
      CONTR.map(s=>`
        <div class="cd tp" onclick="showSub('${escapeHTML(s.id)}')" style="margin-bottom:8px;display:flex;align-items:center;gap:14px;padding:14px 16px;">
          <div class="sic">${s.name==='Bail appartement'?'🔑':'📱'}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;color:var(--cr);font-weight:500;margin-bottom:1px;">${escapeHTML(s.name)}</div>
            <div style="font-size:11px;color:var(--d2);">${escapeHTML(s.sub)}</div>
            ${s.renew?`<div style="font-size:10px;color:var(--d2);margin-top:1px;">Renouvelle le ${escapeHTML(s.renew)}</div>`:''}
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:300;color:var(--g);">${euros(s.amt)}</div>
            <div style="font-size:10px;color:var(--d2);">par ${escapeHTML(s.freq)}</div><div style="font-size:9.5px;color:rgba(201,168,76,.72);margin-top:4px;white-space:nowrap;">${eurosRonds(annualEquivalent(s))} par an</div>
          </div>
        </div>`).join('')
    )
  }

  // Mode filtré (pas all) — affichage direct sans accordéon
  if(filter==='warr'){
    html+=WARR.map(ligneGarantie).join('') || rienIci('Aucune garantie en cours')
  }
  if(filter==='subs'){
    html+=SUBS.map((s,i)=>`
      <div class="cd tp" onclick="showSub('${escapeHTML(s.id)}')" style="margin-bottom:8px;display:flex;align-items:center;gap:14px;padding:14px 16px;${s.st==='paused'?'opacity:.5':''}animation:sk .4s var(--e2) ${(i%4)*.07}s both;">
        <div class="vic">${logo(s.name)}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:13px;color:var(--cr);font-weight:500;margin-bottom:1px;">${escapeHTML(s.name)}</div>
          <div style="font-size:11px;color:var(--d2);">${escapeHTML(s.sub)}</div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:300;color:var(--g);letter-spacing:-.02em;">${euros(s.amt)}</div>
          <div style="font-size:10px;color:var(--d2);">par ${escapeHTML(s.freq)}</div><div style="font-size:9.5px;color:rgba(201,168,76,.72);margin-top:4px;white-space:nowrap;">${eurosRonds(annualEquivalent(s))} par an</div>
        </div>
      </div>`).join('')
  }
  if(filter==='contracts'){
    html+=CONTR.map((s,i)=>`
      <div class="cd tp" onclick="showSub('${escapeHTML(s.id)}')" style="margin-bottom:8px;display:flex;align-items:center;gap:14px;padding:14px 16px;animation:sk .4s var(--e2) ${i*.07}s both;">
        <div class="sic">${s.name==='Bail appartement'?'🔑':'📱'}</div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:13px;color:var(--cr);font-weight:500;margin-bottom:1px;">${escapeHTML(s.name)}</div>
          <div style="font-size:11px;color:var(--d2);">${escapeHTML(s.sub)}</div>
          ${s.renew?`<div style="font-size:10px;color:var(--d2);margin-top:1px;">Renouvelle le ${escapeHTML(s.renew)}</div>`:''}
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-family:'DM Sans',sans-serif;font-size:13px;font-weight:300;color:var(--g);">${euros(s.amt)}</div>
          <div style="font-size:10px;color:var(--d2);">par ${escapeHTML(s.freq)}</div><div style="font-size:9.5px;color:rgba(201,168,76,.72);margin-top:4px;white-space:nowrap;">${eurosRonds(annualEquivalent(s))} par an</div>
        </div>
      </div>`).join('')
  }

  el.innerHTML=html

  // Restaurer état des accordéons
  document.querySelectorAll('.accordion-body').forEach(body=>{
    const id = body.dataset.id
    const isOpen = localStorage.getItem('vault-acc-'+id) !== 'closed'
    if(!isOpen){ body.style.display='none'; const btn=document.querySelector('[data-acc="'+id+'"]'); if(btn)btn.style.transform='rotate(0deg)' }
  })
}

/* Accordion helper */
function makeAccordion(id, label, icon, content){
  const count = id==='garanties'?WARR.length:id==='abonnements'?SUBS.length:CONTR.length
  return `
  <div style="margin-bottom:10px;">
    <button onclick="toggleAccordion('${id}')" style="
      width:100%;display:flex;align-items:center;justify-content:space-between;
      background:linear-gradient(160deg,#161618,#0F0F11);
      border:none;
      box-shadow:0 0 0 1px rgba(255,255,255,.09),inset 0 1px 0 rgba(255,255,255,.07),0 4px 14px rgba(0,0,0,.4);
      border-radius:18px;padding:16px 18px;cursor:pointer;
      transition:all .25s var(--e1);
    " data-acc="${id}">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:32px;height:32px;border-radius:10px;background:var(--gg);box-shadow:0 0 0 1px var(--bg);display:flex;align-items:center;justify-content:center;color:var(--g);">${icon}</div>
        <div style="text-align:left;">
          <div style="font-size:13px;color:var(--cr);font-weight:500;">${label}</div>
          <div style="font-size:11px;color:var(--d2);margin-top:1px;">${count} élément${count!==1?'s':''}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <svg aria-hidden="true" data-acc="${id}" style="width:16px;height:16px;color:var(--d2);transition:transform .3s var(--e1);transform:rotate(180deg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>
      </div>
    </button>
    <div class="accordion-body" data-id="${id}" style="overflow:visible;transition:all .35s var(--e1);padding-top:4px;">
      ${content}
    </div>
  </div>`
}

function toggleAccordion(id){
  const body = document.querySelector('.accordion-body[data-id="'+id+'"]')
  const chevrons = document.querySelectorAll('[data-acc="'+id+'"]')
  if(!body) return
  const isOpen = body.style.display !== 'none'
  if(isOpen){
    body.style.display='none'
    chevrons.forEach(c=>{if(c.tagName==='svg')c.style.transform='rotate(0deg)'})
    localStorage.setItem('vault-acc-'+id,'closed')
  } else {
    body.style.display='block'
    chevrons.forEach(c=>{if(c.tagName==='svg')c.style.transform='rotate(180deg)'})
    localStorage.removeItem('vault-acc-'+id)
  }
}


function fV(f,b){document.querySelectorAll('#p-vault .tab').forEach(t=>t.classList.remove('on'));b?.classList.add('on');renderVault(f)}

function showSub(id){
  const all=[...SUBS,...CONTR];const s=all.find(x=>String(x.id)===String(id));if(!s)return
  document.getElementById('sd-c').innerHTML=`
    <div style="padding:62px 22px 32px;">
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:28px;">
        <div style="width:62px;height:62px;border-radius:18px;background:var(--s2);border:1px solid var(--ln2);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 6px 20px rgba(0,0,0,.35);">${logo(s.name,40)}</div>
        <div>
          <h2 class="sr" style="font-size:1.9rem;font-weight:300;color:var(--cr);line-height:1.08;">${escapeHTML(s.name)}</h2>
          <p style="font-size:12px;color:var(--d2);margin-top:5px;">${escapeHTML(s.sub)}</p>
        </div>
      </div>
      <div class="glcd" style="margin-bottom:18px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
          <div><p class="sl" style="margin-bottom:8px;">Montant</p><div class="sr" style="font-family:'DM Sans',sans-serif;font-size:1.9rem;font-weight:200;letter-spacing:-.05em;font-feature-settings:'tnum' 1;color:var(--g);">${euros(s.amt)}<span class="par">par ${escapeHTML(s.freq)}</span></div></div>
          <div><p class="sl" style="margin-bottom:8px;">Prochain prélèv.</p><div style="font-size:14px;color:var(--cr);margin-top:9px;font-weight:400;">${escapeHTML(s.next)}</div></div>
          ${s.renew?`<div><p class="sl" style="margin-bottom:8px;">Renouvellement</p><div style="font-size:13px;color:var(--cr);margin-top:9px;">${escapeHTML(s.renew)}</div></div>`:''}
          <div><p class="sl" style="margin-bottom:8px;">Coût annuel</p><div class="sr" style="font-family:'DM Sans',sans-serif;font-size:1.2rem;font-weight:200;letter-spacing:-.04em;font-feature-settings:'tnum' 1;color:var(--cr);margin-top:7px;">${eurosRonds(annualEquivalent(s))}</div></div>
        </div>
        ${s.notice?`<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--ln2);"><p style="font-size:12px;color:var(--g);">${escapeHTML(s.notice)}</p></div>`:''}
      </div>
      <div class="cd tp" onclick="go(\'p-vault\')" style="margin-bottom:18px;display:flex;align-items:center;gap:13px;"><div class="vic"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--g)" stroke-width="1.5" stroke-linecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg></div><span style="font-size:13px;color:var(--d1);flex:1;">Contrat dans le Coffre-Fort</span><span style="font-size:11px;color:var(--g);">Voir</span></div>
      <p class="sl" style="margin-bottom:13px;">Actions</p>
      ${s.res?`<button class="bg fw" style="margin-bottom:10px;" onclick="aiderResiliationParId('${escapeHTML(s.id)}')">Résilier cet abonnement</button>`:`<div class="cd" style="margin-bottom:10px;"><p style="font-size:13px;color:var(--d1);line-height:1.65;">CLERVIO peut préparer un courrier de résiliation à envoyer vous-même au prestataire.</p></div><button class="bgh fw" style="margin-bottom:10px;" onclick="aiderResiliationParId('${escapeHTML(s.id)}')">Préparer un courrier de résiliation</button>`}
      <button class="bgh fw" data-id="${escapeHTML(s.id)}" onclick="rappelRenouvellement(this.dataset.id)">Rappel avant le renouvellement</button>
    </div>`
  go('p-sd')
}

