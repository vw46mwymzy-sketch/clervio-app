import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

/* Charge le vrai module dans un faux navigateur et lit la lettre affichée. */
function charger() {
  let html = "";
  const w = { addEventListener() {}, location: {} };
  const document = {
    readyState: "complete", getElementById: () => null, querySelector: () => null, body: { appendChild() {} },
    createElement: () => ({ style: {}, remove() {}, set innerHTML(h) { html = h; } }),
  };
  vm.runInContext(fs.readFileSync(new URL("../js/27-agir.js", import.meta.url), "utf8"),
    vm.createContext({ window: w, document, setTimeout() {}, console, Date, encodeURIComponent, navigator: {} }));
  return (o) => {
    w.aiderReclamation(o);
    const t = html.replace(/&#x27;/g, "'");
    return { titre: t.match(/color:var\(--cr\);">([^<]*)</)[1], texte: t.match(/<textarea[^>]*>([\s\S]*)<\/textarea>/)[1], suivi: t.includes("suivreRemboursement") };
  };
}
const jour = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
/* Forme exacte fournie par fetchOrders() */
const achat = { id: "1", brand: "Fnac", name: "Casque", amt: 199, ref: "A123", tracking: "6A999", orderDate: jour(-20) };
const lettre = charger();

test("sans date de retour ni garantie : garantie légale, pas rétractation", () => {
  const l = lettre(achat);
  assert.equal(l.titre, "Réclamation"); assert.match(l.texte, /L217-3/); assert.doesNotMatch(l.texte, /rétractation/);
});
test("garantie en cours sans date de retour : lettre de garantie", () => {
  const l = lettre({ ...achat, warrantyEndsAt: jour(200) });
  assert.equal(l.titre, "Garantie"); assert.match(l.texte, /Mise en œuvre de la garantie/);
});
test("retour ouvert, y compris le dernier jour : rétractation avec montant", () => {
  for (const n of [5, 0]) {
    const l = lettre({ ...achat, returnDeadline: jour(n) });
    assert.equal(l.titre, "Rétractation"); assert.match(l.texte, /remboursement de 199,00 €/);
  }
  assert.notEqual(lettre({ ...achat, returnDeadline: jour(-1) }).titre, "Rétractation");
});
test("numéro de commande, jamais le numéro de colis", () => {
  assert.match(lettre(achat).texte, /A123/);
  assert.doesNotMatch(lettre({ ...achat, ref: null }).texte, /6A999/);
});
test("achat de plus de deux ans : la garantie légale échue n'est pas invoquée", () => {
  const l = lettre({ ...achat, orderDate: jour(-800) });
  assert.match(l.texte, /1641/); assert.doesNotMatch(l.texte, /L217-3/);
});
test("le suivi du remboursement est proposé pour chaque lettre", () => {
  assert.ok([achat, { ...achat, returnDeadline: jour(3) }, { ...achat, warrantyEndsAt: jour(9) }].every((o) => lettre(o).suivi));
});
