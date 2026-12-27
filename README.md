# Clervio

PWA de suivi des achats, garanties et abonnements. Sans étape de compilation : `index.html`, puis les modules de `js/` dans l'ordre de chargement.

- Mise en ligne : [docs/MISE-EN-LIGNE.md](docs/MISE-EN-LIGNE.md)
- Base et fonctions serveur : `supabase/`
- Tests : `node --test tests/*.mjs` (Node 22.18 ou plus)

## Site public

Pages `decouvrir/` et `guides/`, générées par `node outils/site.mjs` (textes dans `outils/guides.mjs`). Tests : `node --test tests/*.mjs`.
