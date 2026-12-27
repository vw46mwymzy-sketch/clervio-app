/* Du résultat de la lecture jusqu'à la ligne envoyée à la base : le fichier doit suivre. */
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const code = readFileSync(new URL('../js/06-scan.js', import.meta.url), 'utf8');
function appli() {
  const champs = { 'scan-brand': 'EDF', 'scan-name': 'Électricité', 'scan-amount': '87.30', 'scan-date': '2026-11-12', 'scan-number': 'FAC-1', 'scan-status-value': 'Livré', 'scan-warranty': '0' };
  const envois = [], el = {};
  const document = { getElementById: (id) => id in champs ? { value: champs[id] } : (el[id] ??= { style: {}, disabled: false }) };
  const c = vm.createContext({
    document, console, setTimeout, URL, currentUser: { id: 'u1' }, ORDS: [], EDGE: { scanDocument: 'x' }, sessionStorage: { getItem: () => null },
    supa: { auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) }, from: (t) => ({ insert: async (l) => { envois.push([t, l]); return { error: null }; } }), storage: { from: () => ({ remove: async (l) => { envois.push(['retrait', l]); } }) } },
    saveOrderToSupabase: async (o) => { envois.push(['achat', o]); return true; }, fetchOrders: async () => [],
    FileReader: class { readAsDataURL() { this.result = 'data:x;base64,AAAA'; setTimeout(() => this.onload(), 0); } },
    fetch: async () => ({ ok: true, json: async () => ({ extrait: { marchand: 'EDF', produit: 'Électricité', montant: 87.3, date_achat: '2026-11-12', confiance: 'haute' }, fichier: { chemin: 'u1/a.pdf', octets: 1234, mime: 'application/pdf' } }) }),
    toast() {}, mesurer() {}, escapeHTML: String, formatDateFR: String, highlight() {}, go() {},
  });
  vm.runInContext(code, c);
  return { c, envois, lire: async () => { await c.analyzeDocument({ type: 'application/pdf', size: 10, name: 'f.pdf' }); await new Promise((r) => setTimeout(r, 330)); } };
}
test('rangé au coffre, le document garde son fichier', async () => {
  const a = appli(); await a.lire(); await a.c.confirmScannedDocument();
  const [table, l] = a.envois[0];
  assert.equal(table, 'vault_documents'); assert.equal(l.file_path, 'u1/a.pdf'); assert.equal(l.file_size, 1234); assert.equal(l.file_mime, 'application/pdf'); assert.equal(l.type, 'invoice');
});
test('suivi comme un achat, il garde son fichier', async () => {
  const a = appli(); await a.lire(); await a.c.confirmScannedOrder();
  assert.equal(a.envois[0][1].invoicePath, 'u1/a.pdf'); assert.equal(a.envois[0][1].invoiceMime, 'application/pdf');
});
test('annulé, le fichier est retiré du coffre', async () => {
  const a = appli(); await a.lire(); await a.c.annulerScan();
  assert.deepEqual([...a.envois[0][1]], ['u1/a.pdf']);
});
