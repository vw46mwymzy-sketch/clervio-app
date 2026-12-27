import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2.57.4";

/* Alertes quotidiennes : garanties du coffre, garanties et délais de retour
   des achats, renouvellements d'abonnement. Jusqu'au 27/12/2026, les achats
   n'étaient pas parcourus : leur garantie pouvait expirer sans un mot. */

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const jsonHeaders = { "Content-Type": "application/json" };
const dayMs = 86_400_000;
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const rep = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: jsonHeaders });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return rep({ error: "Method not allowed" }, 405);
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

  const { data: secret, error: errSecret } = await admin.from("app_config").select("value")
    .eq("key", "generate_alerts_cron_secret").maybeSingle();
  if (errSecret || !secret?.value) return rep({ error: "Cron secret unavailable" }, 503);
  if (req.headers.get("Authorization") !== `Bearer ${secret.value}`) return rep({ error: "Unauthorized" }, 401);

  try {
    const now = new Date();
    const today = isoDate(now);
    const horizon = isoDate(new Date(now.getTime() + 30 * dayMs));
    const horizonRetour = isoDate(new Date(now.getTime() + 5 * dayMs));
    const reste = (d: string) => Math.max(0, Math.round((Date.parse(d) - Date.parse(today)) / dayMs));
    const dans = (n: number) => n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`;
    const errors: string[] = [];
    let created = 0;

    const alerter = async (a: Record<string, unknown>) => {
      const { error } = await admin.from("alerts")
        .upsert({ ...a, send_at: now.toISOString() }, { onConflict: "dedupe_key", ignoreDuplicates: true });
      if (error) { errors.push(`${a.dedupe_key}:${error.message}`); return false; }
      created++;
      return true;
    };

    const { data: docs, error: e1 } = await admin.from("vault_documents")
      .select("id,user_id,name,brand,warranty_ends_at")
      .gte("warranty_ends_at", today).lte("warranty_ends_at", horizon).eq("warranty_alert_sent", false);
    if (e1) throw e1;
    for (const d of docs ?? []) {
      const n = reste(d.warranty_ends_at);
      const ok = await alerter({
        user_id: d.user_id, type: "warranty_expiry", priority: n <= 7 ? "urgent" : "high", document_id: d.id,
        title: `Garantie ${d.brand ?? ""} bientôt terminée`.replace("  ", " "),
        message: `La garantie de « ${d.name} » se termine ${dans(n)}.`, dedupe_key: `warranty:${d.id}:${d.warranty_ends_at}`,
      });
      if (ok) await admin.from("vault_documents").update({ warranty_alert_sent: true }).eq("id", d.id).eq("user_id", d.user_id);
    }

    const { data: achats, error: e2 } = await admin.from("orders")
      .select("id,user_id,name,brand,status,warranty_ends_at,return_deadline")
      .or(`and(warranty_ends_at.gte.${today},warranty_ends_at.lte.${horizon}),and(return_deadline.gte.${today},return_deadline.lte.${horizonRetour})`);
    if (e2) throw e2;
    for (const o of achats ?? []) {
      if (["returned", "cancelled"].includes(o.status)) continue;
      if (o.return_deadline && o.return_deadline >= today && o.return_deadline <= horizonRetour) {
        const n = reste(o.return_deadline);
        await alerter({
          user_id: o.user_id, type: "return_deadline", priority: n <= 2 ? "urgent" : "high", order_id: o.id,
          title: `Retour ${o.brand ?? ""} : dernier jour ${dans(n)}`.replace("  ", " "),
          message: `Vous pouvez encore renvoyer « ${o.name} ». La lettre est prête dans la commande.`,
          dedupe_key: `return:${o.id}:${o.return_deadline}`,
        });
      }
      if (o.warranty_ends_at && o.warranty_ends_at >= today && o.warranty_ends_at <= horizon) {
        const n = reste(o.warranty_ends_at);
        await alerter({
          user_id: o.user_id, type: "warranty_expiry", priority: n <= 7 ? "urgent" : "high", order_id: o.id,
          title: `Garantie ${o.brand ?? ""} bientôt terminée`.replace("  ", " "),
          message: `La garantie de « ${o.name} » se termine ${dans(n)}. Un défaut ? C'est le moment d'agir.`,
          dedupe_key: `order-warranty:${o.id}:${o.warranty_ends_at}`,
        });
      }
    }

    const { data: abos, error: e3 } = await admin.from("subscriptions")
      .select("id,user_id,name,amount,currency,renewal_date,next_billing_at").eq("status", "active")
      .or("renewal_date.not.is.null,next_billing_at.not.is.null");
    if (e3) throw e3;
    for (const s of abos ?? []) {
      const due = s.renewal_date ?? s.next_billing_at;
      if (!due || due < today || due > horizon) continue;
      const n = reste(due);
      const montant = Number(s.amount ?? 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      await alerter({
        user_id: s.user_id, type: "subscription_renewal", priority: n <= 7 ? "high" : "normal", subscription_id: s.id,
        title: `${s.name} se renouvelle ${dans(n)}`,
        message: `Votre abonnement ${s.name} sera prélevé de ${montant} ${s.currency === "USD" ? "$" : "€"} ${dans(n)}.`,
        dedupe_key: `subscription:${s.id}:${due}`,
      });
    }

    return rep({ success: !errors.length, alerts_processed: created, errors, timestamp: now.toISOString() }, errors.length ? 207 : 200);
  } catch (e) {
    return rep({ error: e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e) }, 500);
  }
});
