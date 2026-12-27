# Mise en ligne de Clervio

## Déjà en place dans Supabase
- Le champ `plan` ne peut plus être modifié par l'utilisateur.
- Les tables et la fonction `recevoir-email` sont prêtes. Rien n'y arrive tant que Brevo n'est pas branché.
- Deux interrupteurs dans `app_config`, fermés : `reception_active` et `gmail_ouvert`.

- Le site et `generate-alerts` sont en ligne depuis le 27/12/2026.
- Les 4 modèles d'e-mails Brevo sont au nom de Clervio.

## État au 27/12/2026
Le lancement gratuit ne dépend d'aucun réglage : inscription avec Google, photo, e-mail collé, saisie à la main. La suite est facultative.

## Facultatif : brancher Brevo
Les identifiants Brevo enregistrés (clé API et SMTP) sont refusés. Conséquences : pas d'inscription par e-mail, pas de mot de passe oublié, pas d'adresse Clervio. Après l'étape 1, mettre aussi à jour le SMTP dans Supabase (Authentication, Emails), puis passer `inscription_email` à `'true'` dans `app_config`.

1. **Clé.** L'ancienne clé est désactivée. Créer une clé API dans Brevo, puis l'enregistrer dans Supabase : Edge Functions, Secrets, nom `BREVO_API_KEY`. Ne jamais la mettre dans le code ni dans une conversation.
2. **DNS chez OVH.** Ajouter sur `recu.clervio.app` :

   | Type | Priorité | Valeur |
   |---|---|---|
   | MX | 10 | `inbound1.sendinblue.com.` |
   | MX | 20 | `inbound2.sendinblue.com.` |

   Ajouter aussi les enregistrements que Brevo affiche pour authentifier `clervio.app` (page Domaines).
3. **Webhook.** Appeler la fonction `brancher-reception` avec `{"action":"verifier"}`, puis `{"action":"brancher"}`. Elle attend `reception_secret` en jeton porteur.
4. **Ouvrir.**

   ```sql
   update public.app_config set value = 'true' where key = 'reception_active';
   ```
5. **Essayer** avec trois vrais e-mails : une commande avec PDF, une expédition, un message sans rapport.
6. **Expéditeur.** Une fois `clervio.app` authentifié, remplacer l'adresse d'envoi de `send-email` par `contact@clervio.app`.

Pour tout arrêter, remettre `reception_active` à `'false'`.

## Avant de vendre l'abonnement
- Créer l'entreprise, puis remplir forme juridique, SIREN et siège (`ml-forme`, `ml-siren`, `ml-siege` dans `index.html`, et l'article 2 de `terms.html`).
- Désigner un médiateur de la consommation (article 12 de `terms.html`).
- Ouvrir un compte de paiement, puis construire le tunnel. Il n'existe pas encore.
- Faire relire les textes juridiques.

## Tests
```
node --test tests/*.mjs
```
