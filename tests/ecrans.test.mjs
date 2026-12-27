/* Un écran imbriqué dans un autre reste invisible : c'est arrivé à « Mot de passe oublié ». */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<style[\s\S]*?<\/style>/g, '');
test('chaque écran est posé directement dans l’application', () => {
  let d = 0; const ecrans = [];
  for (const [balise, attributs] of [...page.matchAll(/<\/?div\b([^>]*)>/g)]) {
    if (balise[1] === '/') { d--; continue; }
    if (/class="pg[" ]/.test(attributs)) ecrans.push([/id="([^"]+)"/.exec(attributs)[1], d]);
    d++;
  }
  assert.equal(d, 0, 'balises div équilibrées');
  assert.ok(ecrans.length >= 27);
  assert.deepEqual(ecrans.filter(([, p]) => p !== 1), []);
  assert.equal(new Set(ecrans.map(([i]) => i)).size, ecrans.length);
});
test('aucune police ni feuille de style demandée à Google', () => {
  for (const f of ['index.html', 'privacy.html', 'terms.html', 'data-deletion.html'])
    assert.ok(!/<link[^>]+fonts\.g/.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f);
});
