-- APPLIQUÉE EN PRODUCTION LE 27/12/2026.
-- Un utilisateur ne peut plus modifier son offre, sa fin d'essai ni son e-mail de profil.
-- Le profil est créé par le déclencheur on_auth_user_created, jamais par le client.
revoke insert, update, delete, truncate, references, trigger on table public.profiles from anon, authenticated;
grant update (full_name, avatar_url, notifications_prefs, push_enabled, push_subscription) on table public.profiles to authenticated;

-- Table technique : vide, réservée au rôle service.
alter table public._deploy_chunks enable row level security;
