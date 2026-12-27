/* La mesure d'audience ne doit jamais laisser passer un jeton, un e-mail ou un montant. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const code = readFileSync(new URL('../site/mesure.js', import.meta.url), 'utf8');
function charger({ hote = 'clervio.app', refus = false, gpc = false } = {}) {
  const recus = [], script = { parentNode: { insertBefore() {} } };
  const f = { location: { hostname: hote, pathname: '/' }, navigator: { globalPrivacyControl: gpc }, URL, console,
    localStorage: { getItem: () => (refus ? 'non' : null) }, setTimeout: (g) => g(), addEventListener() {},
    document: { readyState: 'complete', addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({}), getElementsByTagName: () => [script] } };
  f.window = f; vm.runInNewContext(code, f);
  const appel = f.posthog && f.posthog._i && f.posthog._i[0];
  if (appel) { f.posthog.capture = (n, p) => recus.push([n, { ...p }]); appel[1].loaded(); }
  return { f, recus, reglages: appel && appel[1] };
}
test('les adresses perdent leurs paramètres et leurs jetons', () => {
  const { reglages } = charger();
  const e = reglages.before_send({ event: '$pageview', properties: { $current_url: 'https://clervio.app/?partage=1&utm_source=ami#access_token=SECRET', $title: 'x', n: { u: 'https://clervio.app/#refresh_token=SECRET' } }, $set_once: { $initial_current_url: 'https://clervio.app/?code=SECRET' } });
  assert.ok(!JSON.stringify(e).includes('SECRET'));
  assert.equal(e.properties.$current_url, 'https://clervio.app/?utm_source=ami');
  assert.equal(e.properties.$title, undefined);
});
test('seuls les événements prévus partent, avec des mots-clés et des nombres', () => {
  const { f, recus, reglages } = charger();
  assert.equal(reglages.before_send({ event: '$autocapture', properties: {} }), null);
  f.mesurer('facture_ajoutee', { type: 'achat', marchand: 'Garage du Lac', mail: 'a@b.fr', montant: '357,00 €', limite: true });
  f.mesurer('autre_chose');
  assert.deepEqual(recus, [['facture_ajoutee', { type: 'achat', limite: true }]]);
});
test('rien ne se charge après un refus, un signal de refus ou hors de clervio.app', () => {
  assert.equal(charger({ refus: true }).reglages, undefined);
  assert.equal(charger({ gpc: true }).reglages, undefined);
  assert.equal(charger({ hote: 'localhost' }).reglages, undefined);
});
test('réglages stricts : sans cookie, sans capture automatique, sans enregistrement', () => {
  const { reglages: r } = charger();
  assert.equal(r.cookieless_mode, 'always'); assert.equal(r.person_profiles, 'never');
  assert.equal(r.autocapture, false); assert.equal(r.disable_session_recording, true);
  assert.equal(r.api_host, 'https://eu.i.posthog.com');
});
test('tous les appels à mesurer() citent un événement prévu', () => {
  for (const n of ['index.html', 'js/05-ai.js', 'js/06-scan.js', 'js/08-data.js', 'js/10-home.js', 'js/22-coffre.js', 'js/27-agir.js', 'js/29-coller.js', 'js/30-atelier.js'])
    for (const [, e] of readFileSync(new URL('../' + n, import.meta.url), 'utf8').matchAll(/mesurer\('([^']+)'/g)) assert.ok(code.includes(`'${e}'`), e);
});
