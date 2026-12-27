/* Logique pure de la réception d'e-mails : aucune dépendance, testable hors ligne. */

export const DOMAINE = "recu.clervio.app";

export type Boite = { Address?: string; Name?: string | null } | string;
export type Piece = {
  Name?: string; ContentType?: string; ContentLength?: number;
  ContentID?: string; DownloadToken?: string;
};
export type Message = {
  MessageId?: string; Uuid?: string[]; From?: Boite; To?: Boite[]; Cc?: Boite[]; Recipients?: Boite[];
  Subject?: string; SentAtDate?: string; RawTextBody?: string | null; RawHtmlBody?: string | null;
  ExtractedMarkdownMessage?: string; SpamScore?: number; Spam?: { Score?: number };
  Attachments?: Piece[]; Headers?: Record<string, string | string[]>;
};

export const adresse = (b?: Boite): string =>
  String(typeof b === "string" ? b : b?.Address ?? "").trim().toLowerCase();

/* Un transfert automatique garde l'adresse d'origine dans « To ».
   On cherche donc d'abord le destinataire d'enveloppe, puis les en-têtes. */
export function trouverJeton(m: Message, domaine = DOMAINE): string | null {
  const candidats: string[] = [
    ...(m.Recipients ?? []), ...(m.To ?? []), ...(m.Cc ?? []),
  ].map(adresse);
  for (const [nom, valeur] of Object.entries(m.Headers ?? {})) {
    if (/^(delivered-to|x-forwarded-to|x-original-to|envelope-to)$/i.test(nom)) {
      candidats.push(...(Array.isArray(valeur) ? valeur : [valeur]).map((v) => String(v).toLowerCase()));
    }
  }
  const motif = new RegExp(`(?:^|[<\\s,])([a-f0-9]{10})@${domaine.replace(/\./g, "\\.")}(?:$|[>\\s,])`);
  for (const c of candidats) {
    const t = c.match(motif);
    if (t) return t[1];
  }
  return null;
}

export function scoreSpam(m: Message): number {
  return Number(m.SpamScore ?? m.Spam?.Score ?? 0) || 0;
}

export function sansHtml(h: string): string {
  return h
    .replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&euro;/gi, "€").replace(/&eacute;/gi, "é")
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(Number(n)); } catch { return " "; } })
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&amp;/gi, "&")
    .replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}

export function texteUtile(m: Message, max = 6000): string {
  const brut = (m.RawTextBody ?? "").trim();
  const texte = brut.length > 60 ? brut : sansHtml(m.RawHtmlBody ?? "") || brut || (m.ExtractedMarkdownMessage ?? "");
  return texte.slice(0, max);
}

/* Confirmation de transfert Gmail. Le lien n'est montré que s'il mène
   réellement chez Google : un faux message ne doit pas servir d'appât. */
export function confirmationGmail(m: Message): { lien: string | null; code: string | null } | null {
  if (adresse(m.From) !== "forwarding-noreply@google.com") return null;
  const corps = `${m.RawTextBody ?? ""}\n${sansHtml(m.RawHtmlBody ?? "")}`;
  let lien: string | null = null;
  for (const u of corps.match(/https:\/\/[^\s<>"')]+/g) ?? []) {
    try {
      const x = new URL(u);
      if (["mail.google.com", "mail-settings.google.com"].includes(x.hostname) && !x.username) { lien = x.href; break; }
    } catch { /* lien illisible, on passe */ }
  }
  const code = `${m.Subject ?? ""}\n${corps}`.match(/(?:#|code\D{0,40})(\d{6,12})/i)?.[1] ?? null;
  return { lien, code };
}

const TYPES: Record<string, string> = {
  "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
};
export const extension = (mime: string): string | null => TYPES[mime] ?? null;

/* Une facture PDF passe avant une image ; les logos incrustés sont écartés. */
export function choisirPiece(pieces: Piece[] = []): (Piece & { mime: string }) | null {
  const utiles = pieces
    .map((p) => ({ ...p, mime: String(p.ContentType ?? "").split(";")[0].trim().toLowerCase() }))
    .map((p) => p.mime === "application/octet-stream" && /\.pdf$/i.test(p.Name ?? "") ? { ...p, mime: "application/pdf" } : p)
    .filter((p) => p.DownloadToken && extension(p.mime) && Number(p.ContentLength ?? 0) <= 10 * 1024 * 1024)
    .filter((p) => p.mime === "application/pdf" || (Number(p.ContentLength ?? 0) > 40_000 && !p.ContentID));
  const note = (p: Piece & { mime: string }) =>
    (p.mime === "application/pdf" ? 10 : 0) + (/facture|invoice|re[cç]u|receipt|ticket/i.test(p.Name ?? "") ? 5 : 0);
  return utiles.sort((a, b) => note(b) - note(a))[0] ?? null;
}

export type Extrait = {
  type: "order" | "subscription" | "warranty" | "refund" | "none";
  brand: string | null; name: string | null; amount: number | null; currency: string;
  status: string | null; order_date: string | null; delivery_date: string | null; return_deadline: string | null;
  order_number: string | null; tracking_number: string | null; carrier: string | null;
  warranty_months: number | null; renewal_date: string | null; frequency: string | null; confidence: number;
};

/* La réponse du modèle vient d'un e-mail que n'importe qui peut écrire :
   chaque champ est contrôlé avant d'approcher la base. */
export function nettoyer(p: Record<string, unknown> | null): Extrait {
  const o = p ?? {};
  const texte = (v: unknown, n: number) => {
    const s = typeof v === "string" || typeof v === "number" ? String(v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : "";
    return s || null;
  };
  const parmi = (v: unknown, l: string[]) => (l.includes(String(v)) ? String(v) : null);
  const date = (v: unknown) => {
    const s = String(v ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const d = new Date(s + "T00:00:00Z");
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return null;
    const an = d.getUTCFullYear();
    return an >= 2000 && an <= 2100 ? s : null;
  };
  const nombre = (v: unknown, max: number) => {
    if (v === null || v === undefined || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
  };
  return {
    type: (parmi(o.type, ["order", "subscription", "warranty", "refund"]) ?? "none") as Extrait["type"],
    brand: texte(o.brand, 80), name: texte(o.name, 160),
    amount: nombre(o.amount, 1_000_000), currency: parmi(o.currency, ["EUR", "USD", "GBP", "CHF"]) ?? "EUR",
    status: parmi(o.status, ["pending", "confirmed", "shipped", "in_transit", "delivered", "returned"]),
    order_date: date(o.order_date), delivery_date: date(o.delivery_date), return_deadline: date(o.return_deadline),
    order_number: texte(o.order_number, 60), tracking_number: texte(o.tracking_number, 60), carrier: texte(o.carrier, 40),
    warranty_months: (() => { const n = nombre(o.warranty_months, 600); return n ? Math.round(n) : null; })(),
    renewal_date: date(o.renewal_date), frequency: parmi(o.frequency, ["monthly", "yearly", "quarterly", "weekly"]),
    confidence: nombre(o.confidence, 1) ?? 0,
  };
}

const jour = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function ajouterMois(iso: string, mois: number): string {
  const d = new Date(iso + "T00:00:00Z");
  const j = d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + mois);
  const dernier = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(j, dernier));
  return d.toISOString().slice(0, 10);
}

/* La phrase que l'utilisateur lit juste après l'envoi. */
export function resume(e: Extrait, dateAchat: string): string {
  const morceaux: string[] = [];
  if (e.amount) morceaux.push(e.amount.toFixed(2).replace(".", ",") + (e.currency === "EUR" ? " €" : " " + e.currency));
  if (e.type === "subscription") {
    if (e.renewal_date) morceaux.push("renouvellement le " + jour(e.renewal_date));
  } else {
    if (e.return_deadline) morceaux.push("retour possible jusqu'au " + jour(e.return_deadline));
    if (e.warranty_months) morceaux.push("garantie jusqu'au " + jour(ajouterMois(dateAchat, e.warranty_months)));
  }
  const t = morceaux.join(" · ");
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : "Ajouté à vos achats";
}
