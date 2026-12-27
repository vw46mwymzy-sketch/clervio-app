import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2.57.4";

/* Branche Brevo pour Clervio, sans jamais afficher de secret.
   action=etat     : lit l'état du domaine, de ses enregistrements DNS et du webhook
   action=verifier : demande à Brevo de contrôler le DNS du domaine d'envoi
   action=brancher : crée le webhook de réception s'il n'existe pas
   Protégée par reception_secret (app_secrets). */

const BASE = Deno.env.get("SUPABASE_URL") ?? "";
const CIBLE = BASE + "/functions/v1/recevoir-email";
const DOMAINE = "clervio.app";
const RECEPTION = "recu.clervio.app";
const rep = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return rep({ error: "méthode non autorisée" }, 405);
  const admin = createClient(BASE, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
  const { data: s, error } = await admin.from("app_secrets").select("value").eq("key", "reception_secret").maybeSingle();
  if (error || !s?.value) return rep({ error: "base indisponible" }, 503);
  if (req.headers.get("Authorization") !== `Bearer ${s.value}`) return rep({ error: "non autorisé" }, 401);

  let cle = (Deno.env.get("BREVO_API_KEY") ?? "").trim();
  if (!cle) {
    const { data } = await admin.from("app_config").select("value").eq("key", "brevo_api_key").maybeSingle();
    cle = String(data?.value ?? "").trim();
  }
  if (!cle) return rep({ error: "clé Brevo absente" }, 503);
  const brevo = async (chemin: string, init: RequestInit = {}) => {
    const r = await fetch("https://api.brevo.com/v3" + chemin, {
      ...init, headers: { "api-key": cle, "Content-Type": "application/json", accept: "application/json" }, signal: AbortSignal.timeout(20_000),
    });
    return { code: r.status, corps: await r.json().catch(() => null) };
  };

  const { action } = await req.json().catch(() => ({ action: "etat" }));
  const etat: Record<string, unknown> = {};
  if (action === "verifier") {
    const v = await brevo(`/senders/domains/${DOMAINE}/authenticate`, { method: "PUT" });
    etat.verification = { code: v.code, message: v.corps?.message ?? null };
  }
  const [compte, domaine, webhooks] = await Promise.all([
    brevo("/account"), brevo("/senders/domains/" + DOMAINE), brevo("/webhooks?type=inbound"),
  ]);
  const existant = (webhooks.corps?.webhooks ?? []).find((w: { url: string }) => w.url === CIBLE);
  etat.compte = { code: compte.code, societe: compte.corps?.companyName ?? null, message: compte.code === 200 ? undefined : compte.corps?.message };
  etat.domaine = domaine.code === 200
    ? { verifie: domaine.corps?.verified, authentifie: domaine.corps?.authenticated, dns: domaine.corps?.dns_records }
    : { code: domaine.code, message: domaine.corps?.message };
  etat.webhook = { code: webhooks.code, present: !!existant, message: webhooks.code === 200 ? undefined : webhooks.corps?.message };
  if (action === "brancher" && !existant) {
    const c = await brevo("/webhooks", {
      method: "POST",
      body: JSON.stringify({
        type: "inbound", events: ["inboundEmailProcessed"], url: CIBLE, domain: RECEPTION,
        description: "Adresse Clervio", auth: { type: "bearer", token: String(s.value) },
      }),
    });
    etat.creation = { code: c.code, id: c.corps?.id ?? null, message: c.corps?.message ?? null };
  }
  return rep(etat);
});
