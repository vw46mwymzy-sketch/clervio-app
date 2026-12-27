# Mise en ligne de Clervio

## Déjà en place dans Supabase
- Le champ `plan` ne peut plus être modifié par l'utilisateur.
- Les tables et la fonction `recevoir-email` sont prêtes. Rien n'y arrive tant que Brevo n'est pas branché.
- Deux interrupteurs dans `app_config`, fermés : `reception_active` et `gmail_ouvert`.

## 1. Fusionner la branche
Vercel publie alors le site. L'adresse Clervio reste invisible tant que l'interrupteur est fermé.

## 2. Déployer `generate-alerts`
La version du dépôt ajoute les alertes de garantie et de retour pour les achats. Elle remplace la fonction actuelle (vérification du JWT désactivée, comme aujourd'hui : elle contrôle son propre secret).

## 3. Brancher la réception des e-mails
1. Chez le gestionnaire du domaine, sur `recu.clervio.app` :

   | Type | Priorité | Valeur |
   |---|---|---|
   | MX | 10 | `inbound1.sendinblue.com` |
   | MX | 20 | `inbound2.sendinblue.com` |

   Les adresses en `@clervio.app` ne sont pas touchées.
2. Vérifier `clervio.app` dans Brevo, et que la formule inclut la réception (« inbound parsing »).
3. Lire le secret dans Supabase : table `app_secrets`, ligne `reception_secret`. Ne jamais le copier dans le code.
4. Créer le webhook avec l'API Brevo (`POST https://api.brevo.com/v3/webhooks`, en-tête `api-key`) :

   ```json
   {
     "type": "inbound",
     "events": ["inboundEmailProcessed"],
     "url": "https://jwvhqtrofwmozhiajwip.supabase.co/functions/v1/recevoir-email",
     "domain": "recu.clervio.app",
     "description": "Adresse Clervio",
     "auth": { "type": "bearer", "token": "LE_SECRET" }
   }
   ```
5. Ouvrir l'interrupteur :

   ```sql
   update public.app_config set value = 'true' where key = 'reception_active';
   ```
6. Transférer trois vrais e-mails : une commande avec PDF, une expédition, un message sans rapport.

Pour tout arrêter, remettre la valeur à `'false'`.

## 4. Avant de vendre l'abonnement
- Créer l'entreprise, puis remplir forme juridique, SIREN et siège (`ml-forme`, `ml-siren`, `ml-siege` dans `index.html`, et l'article 2 de `terms.html`).
- Désigner un médiateur de la consommation (article 12 de `terms.html`).
- Ouvrir un compte de paiement, puis construire le tunnel. Il n'existe pas encore.
- Faire relire les textes juridiques.

## Tests
```
node --test tests/*.mjs
```
