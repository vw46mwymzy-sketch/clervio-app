-- L'inscription par e-mail exige un message de confirmation. Tant qu'aucun
-- envoi ne fonctionne (clés Brevo refusées), elle reste masquée.
insert into public.app_config (key, value) values ('inscription_email', 'false') on conflict (key) do nothing;
create or replace function public.reglages_publics()
returns jsonb language sql stable security definer set search_path to '' as $$
  select jsonb_build_object(
    'reception_active',  coalesce((select value = 'true' from public.app_config where key = 'reception_active'), false),
    'gmail_ouvert',      coalesce((select value = 'true' from public.app_config where key = 'gmail_ouvert'), false),
    'inscription_email', coalesce((select value = 'true' from public.app_config where key = 'inscription_email'), false)
  );
$$;
