import test from "node:test";
import assert from "node:assert/strict";
import {
  ajouterMois, choisirPiece, confirmationGmail, nettoyer, resume, sansHtml, texteUtile, trouverJeton,
} from "../supabase/functions/recevoir-email/logique.ts";

const J = "a3f09c7b21";

test("jeton : envoi direct, transfert automatique et formes inattendues", () => {
  assert.equal(trouverJeton({ To: [{ Address: `${J}@recu.clervio.app` }] }), J);
  assert.equal(trouverJeton({ To: [{ Address: "lea@gmail.com" }], Recipients: [`${J.toUpperCase()}@recu.clervio.app`] }), J);
  assert.equal(trouverJeton({ To: [{ Address: "lea@gmail.com" }], Headers: { "X-Forwarded-To": `<${J}@recu.clervio.app>` } }), J);
  assert.equal(trouverJeton({ To: [{ Address: `${J}@recu.clervio.app.pirate.com` }] }), null);
  assert.equal(trouverJeton({ To: [{ Address: `x${J}@recu.clervio.app` }] }), null);
  assert.equal(trouverJeton({}), null);
});

test("confirmation Gmail : seul un vrai lien Google est montré", () => {
  const vrai = confirmationGmail({
    From: { Address: "forwarding-noreply@google.com" }, Subject: "(#123456789) Confirmation de transfert Gmail",
    RawTextBody: "Cliquez : https://mail-settings.google.com/mail/vf-abc123 merci",
  });
  assert.equal(vrai.lien, "https://mail-settings.google.com/mail/vf-abc123");
  assert.equal(vrai.code, "123456789");
  const faux = confirmationGmail({ From: { Address: "forwarding-noreply@google.com" }, RawTextBody: "https://mail.google.com.pirate.io/x https://mail.google.com@pirate.io/" });
  assert.equal(faux.lien, null);
  assert.equal(confirmationGmail({ From: { Address: "a@b.fr" }, RawTextBody: "https://mail.google.com/x" }), null);
});

test("pièce jointe : la facture PDF gagne, les logos sont écartés", () => {
  const p = choisirPiece([
    { Name: "logo.png", ContentType: "image/png", ContentLength: 90000, ContentID: "x", DownloadToken: "1" },
    { Name: "cgv.pdf", ContentType: "application/pdf", ContentLength: 5000, DownloadToken: "2" },
    { Name: "Facture-12.pdf", ContentType: "application/octet-stream", ContentLength: 5000, DownloadToken: "3" },
  ]);
  assert.equal(p.DownloadToken, "3");
  assert.equal(p.mime, "application/pdf");
  assert.equal(choisirPiece([{ Name: "a.exe", ContentType: "application/x-msdownload", ContentLength: 10, DownloadToken: "1" }]), null);
  assert.equal(choisirPiece([{ Name: "a.pdf", ContentType: "application/pdf", ContentLength: 20 * 1024 * 1024, DownloadToken: "1" }]), null);
});

test("nettoyage : les valeurs aberrantes n'atteignent pas la base", () => {
  const e = nettoyer({ type: "pirate", amount: -5, order_date: "2026-02-31", status: "drop table", confidence: 9, name: "A\u0000B", warranty_months: "24" });
  assert.deepEqual([e.type, e.amount, e.order_date, e.status, e.confidence, e.name, e.warranty_months], ["none", null, null, null, 0, "A B", 24]);
  assert.equal(nettoyer(null).type, "none");
  assert.equal(nettoyer({ type: "order", amount: "199.90" }).amount, 199.9);
});

test("résumé lu par l'utilisateur", () => {
  const e = nettoyer({ type: "order", brand: "Fnac", name: "Casque", amount: 199, return_deadline: "2027-01-10", warranty_months: 24, confidence: 1 });
  assert.equal(resume(e, "2026-12-27"), "199,00 € · retour possible jusqu'au 10 janvier 2027 · garantie jusqu'au 27 décembre 2028");
  assert.equal(ajouterMois("2026-08-31", 6), "2027-02-28");
});

test("texte : HTML nettoyé et longueur bornée", () => {
  assert.equal(sansHtml("<style>x{}</style><p>Total&nbsp;: 12&euro;</p><script>1</script>"), "Total : 12€");
  assert.equal(texteUtile({ RawTextBody: "x".repeat(9000) }).length, 6000);
});
