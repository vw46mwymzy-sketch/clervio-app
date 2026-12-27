import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { agenda, echeances, enClair, ferie, finRetractation, iso, lire, paques, plusAns, reste } from "../site/echeances.js";

const d = lire;

test("rétractation : exemple officiel et reports", () => {
  assert.equal(iso(finRetractation(d("2025-06-03"))), "2025-06-17");
  assert.equal(iso(finRetractation(d("2026-12-12"))), "2026-12-28"); // samedi 26 → lundi 28
  assert.equal(iso(finRetractation(d("2026-12-11"))), "2026-12-28"); // vendredi 25, Noël → lundi 28
  assert.equal(iso(finRetractation(d("2026-03-23"))), "2026-04-07"); // lundi de Pâques → mardi
});

test("jours fériés mobiles", () => {
  assert.equal(iso(paques(2026)), "2026-04-05");
  assert.equal(iso(paques(2027)), "2027-03-28");
  assert.ok(ferie(d("2026-05-14")) && ferie(d("2026-05-25")) && !ferie(d("2026-05-26")));
});

test("garantie : neuf, occasion, année bissextile", () => {
  const neuf = echeances({ recu: d("2025-10-24"), enLigne: false, neuf: true });
  assert.equal(neuf.retractation, null);
  assert.equal(iso(neuf.garantie), "2027-10-24");
  assert.equal(iso(neuf.presomption), "2027-10-24");
  assert.equal(iso(neuf.facture), "2030-10-24");
  assert.equal(iso(echeances({ recu: d("2025-10-24"), enLigne: true, neuf: false }).presomption), "2026-10-24");
  assert.equal(iso(plusAns(d("2028-02-29"), 2)), "2030-02-28");
});

test("saisies fausses et formulations", () => {
  assert.equal(lire("2026-02-30"), null);
  assert.equal(lire(""), null);
  const j = d("2026-12-27");
  assert.equal(reste(d("2026-12-26"), j), "délai passé");
  assert.equal(reste(j, j), "dernier jour");
  assert.equal(reste(d("2026-12-28"), j), "encore 1\u00a0jour");
  assert.equal(reste(d("2028-12-27"), j), "encore 2\u00a0ans");
  assert.equal(reste(d("2027-10-24"), j), "encore 9\u00a0mois");
  assert.equal(enClair(d("2027-01-01")), "1er janvier 2027");
});

test("agenda : seules les échéances à venir", () => {
  const t = agenda([
    { id: "a", date: d("2026-01-01"), titre: "Passée", avance: 2 },
    { id: "b", date: d("2027-10-24"), titre: "Garantie", avance: 30 },
  ], d("2026-12-27"));
  assert.ok(!t.includes("Passée") && t.includes("DTSTART;VALUE=DATE:20271024") && t.includes("TRIGGER:-P30D"));
});

test("pages : liens internes valides, pas de balise oubliée", () => {
  const pages = fs.readdirSync("guides", { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => `guides/${x.name}/index.html`).concat("guides/index.html", "decouvrir/index.html");
  assert.equal(pages.length, 12);
  for (const p of pages) {
    const h = fs.readFileSync(p, "utf8");
    assert.ok(!/\{\{|undefined|\[object/.test(h), p);
    assert.equal((h.match(/<h1/g) || []).length, 1, p);
    for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const f = u.slice(1);
      assert.ok(u === "/" || (fs.existsSync(f) && fs.statSync(f).isFile()) || fs.existsSync(`${f}/index.html`), `${p} → ${u}`);
    }
  }
});
