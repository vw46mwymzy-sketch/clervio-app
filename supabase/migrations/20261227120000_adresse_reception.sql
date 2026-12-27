-- Adresse Clervio personnelle : chaque utilisateur reçoit une adresse
-- <jeton>@recu.clervio.app. Ce qui y arrive est lu par la fonction
-- recevoir-email. Aucune boîte mail n'est ouverte.

create table if not exists public.adresses_reception (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  jeton         text not null unique check (jeton ~ '^[a-f0-9]{10}$'),
  creee_le      timestamptz not null default now(),
  renouvelee_le timestamptz
);
alter table public.adresses_reception enable row level security;
revoke all on table public.adresses_reception from anon, authenticated;
grant select on table public.adresses_reception to authenticated;
drop policy if exists adresses_reception_select_own on public.adresses_reception;
create policy adresses_reception_select_own on public.adresses_reception
  for select to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.courriels_recus (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  message_id      text not null,
  expediteur      text,
  sujet           text,
  recu_le         timestamptz not null default now(),
  statut          text not null default 'en_cours'
                  check (statut in ('en_cours','ajoute','a_verifier','ignore','limite','erreur','confirmation')),
  detail          text,
  order_id        uuid references public.orders(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  extrait         jsonb,
  lien            text,
  code            text,
  unique (user_id, message_id)
);
create index if not exists courriels_recus_user_date on public.courriels_recus (user_id, recu_le desc);
create index if not exists courriels_recus_order on public.courriels_recus (order_id);
create index if not exists courriels_recus_subscription on public.courriels_recus (subscription_id);
alter table public.courriels_recus enable row level security;
revoke all on table public.courriels_recus from anon, authenticated;
grant select, delete on table public.courriels_recus to authenticated;
drop policy if exists courriels_recus_select_own on public.courriels_recus;
create policy courriels_recus_select_own on public.courriels_recus
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists courriels_recus_delete_own on public.courriels_recus;
create policy courriels_recus_delete_own on public.courriels_recus
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Crée l'adresse à la première demande, la renvoie ensuite.
create or replace function public.mon_adresse_reception()
returns text language plpgsql security definer set search_path to '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_jeton text;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  insert into public.adresses_reception (user_id, jeton)
  values (v_uid, substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))
  on conflict (user_id) do nothing;
  select jeton into v_jeton from public.adresses_reception where user_id = v_uid;
  return v_jeton;
end;
$$;

-- Change l'adresse : l'ancienne cesse aussitôt de fonctionner.
create or replace function public.renouveler_adresse_reception()
returns text language plpgsql security definer set search_path to '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_jeton text;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  update public.adresses_reception
     set jeton = substr(replace(gen_random_uuid()::text, '-', ''), 1, 10), renouvelee_le = now()
   where user_id = v_uid and (renouvelee_le is null or renouvelee_le < now() - interval '1 minute')
  returning jeton into v_jeton;
  if v_jeton is null then raise exception 'too soon' using errcode = '22023'; end if;
  return v_jeton;
end;
$$;

-- Interrupteurs de lancement : tout est fermé par défaut.
insert into public.app_config (key, value) values
  ('reception_active', 'false'),
  ('gmail_ouvert', 'false')
on conflict (key) do nothing;

create or replace function public.reglages_publics()
returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'reception_active', coalesce((select value = 'true' from public.app_config where key = 'reception_active'), false),
    'gmail_ouvert',     coalesce((select value = 'true' from public.app_config where key = 'gmail_ouvert'), false)
  );
$$;

revoke all on function public.mon_adresse_reception() from public, anon;
revoke all on function public.renouveler_adresse_reception() from public, anon;
revoke all on function public.reglages_publics() from public;
grant execute on function public.mon_adresse_reception() to authenticated;
grant execute on function public.renouveler_adresse_reception() to authenticated;
grant execute on function public.reglages_publics() to anon, authenticated;

-- Secret partagé avec le webhook Brevo : généré ici, jamais écrit dans le code.
insert into public.app_secrets (key, value)
values ('reception_secret', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (key) do nothing;

-- L'export RGPD inclut l'adresse et les e-mails reçus.
create or replace function public.export_user_data(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'export_date', now(),
    'user_id', p_user_id,
    'format_version', '1.1',
    'profile', (select to_jsonb(p) from profiles p where p.id = p_user_id),
    'orders', coalesce((select jsonb_agg(to_jsonb(o)) from orders o where o.user_id = p_user_id), '[]'::jsonb),
    'subscriptions', coalesce((select jsonb_agg(to_jsonb(s)) from subscriptions s where s.user_id = p_user_id), '[]'::jsonb),
    'vault_documents', coalesce((select jsonb_agg(to_jsonb(v)) from vault_documents v where v.user_id = p_user_id), '[]'::jsonb),
    'vault_folders', coalesce((select jsonb_agg(to_jsonb(f)) from vault_folders f where f.user_id = p_user_id), '[]'::jsonb),
    'alerts', coalesce((select jsonb_agg(to_jsonb(a)) from alerts a where a.user_id = p_user_id), '[]'::jsonb),
    'email_sources', coalesce((select jsonb_agg(jsonb_build_object('provider', es.provider, 'email', es.email, 'connected_at', es.created_at)) from email_sources es where es.user_id = p_user_id), '[]'::jsonb),
    'pending_emails', coalesce((select jsonb_agg(to_jsonb(pe)) from pending_emails pe where pe.user_id = p_user_id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(to_jsonb(pay)) from payments pay where pay.user_id = p_user_id), '[]'::jsonb),
    'adresse_reception', (select jsonb_build_object('jeton', ar.jeton, 'creee_le', ar.creee_le) from adresses_reception ar where ar.user_id = p_user_id),
    'courriels_recus', coalesce((select jsonb_agg(to_jsonb(cr)) from courriels_recus cr where cr.user_id = p_user_id), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

-- Le journal des e-mails reçus est effacé au bout de 90 jours.
select cron.schedule('clervio-purge-courriels', '20 3 * * *',
  $cron$delete from public.courriels_recus where recu_le < now() - interval '90 days'$cron$);
