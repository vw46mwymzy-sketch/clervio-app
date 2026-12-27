/* La base refuse toute valeur hors de ses listes : « facture » a bloqué le rangement au coffre. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = (f) => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
test('documents : type et source acceptés par la base', () => {
  for (const f of ['06-scan.js', '22-coffre.js', '25-facture.js']) {
    const t = lire(f);
    assert.match(t, /\btype: (meta\.type \|\| )?'(invoice|warranty|contract|receipt|other)'/, f);
    assert.match(t, /\bsource: (meta\.source \|\| )?'(scan|email|manual)'/, f);
    assert.ok(!/\btype: (meta\.type \|\| )?'facture'|'manuel'|'deplace'/.test(t), f);
  }
});
test('abonnements : chaque catégorie de l’écran a son mot dans la base, et les dates partent', () => {
  const s = lire('08-data.js'), page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const carte = Object.fromEntries([...s.match(/typeMap = \{([^}]*)\}/)[1].matchAll(/(\w+):'(\w+)'/g)].map((m) => [m[1], m[2]]));
  for (const [, t] of page.matchAll(/selectSubType\('(\w+)'/g)) assert.ok(['subscription', 'energy', 'insurance', 'contract', 'lease'].includes(carte[t]), t);
  assert.match(s, /next_billing_at:sub\.nextAt/); assert.match(s, /renewal_date:sub\.renewAt/);
});
test('le prochain prélèvement avance avec le temps', () => {
  const f = new Function(lire('04-storage.js').match(/function prochainPrelevement[\s\S]*?\n\}\n/)[0] + 'return prochainPrelevement')();
  assert.equal(f('2026-10-05', 'monthly', '2026-12-27'), '2027-01-05');
  assert.equal(f('2026-12-27', 'monthly', '2026-12-27'), '2026-12-27');
  assert.equal(f('2026-01-31', 'monthly', '2026-02-10'), '2026-02-28');
  assert.equal(f('2024-02-29', 'yearly', '2026-12-27'), '2027-02-28');
  assert.equal(f('2026-12-01', 'weekly', '2026-12-27'), '2026-12-29');
  assert.equal(f(null, 'monthly'), null);
});
test('aucun message technique affiché tel quel', () => {
  for (const f of ['06-scan.js', '08-data.js']) assert.ok(!/toast\('❌ ' \+ \(error\.message/.test(lire(f)), f);
});
