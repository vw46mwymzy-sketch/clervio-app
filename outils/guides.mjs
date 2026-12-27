/* Textes des guides. Toute règle de droit doit rester appuyée sur les sources
   citées en bas de chaque guide ; mettre à jour VERIFIE après relecture. */
export const VERIFIE = { iso: '2026-12-27', clair: '27 décembre 2026' };

const SP = 'https://www.service-public.gouv.fr/particuliers/vosdroits/';

export const GUIDES = [
  {
    slug: 'garantie-legale',
    chiffre: ['2', 'ans'],
    frise: [['Livraison', 'La garantie commence le jour où vous recevez le produit.'], ['12 mois', 'Occasion : jusqu’ici, vous n’avez rien à prouver.'], ['2 ans', 'Neuf ou occasion : dernier jour pour agir.']],
    titre: 'Appareil en panne : la garantie légale de 2 ans',
    resume: 'Qui contacter, quoi demander et quand exiger un remboursement.',
    description: 'Un appareil tombe en panne moins de 2 ans après l’achat ? Le vendeur doit le réparer ou le remplacer. Délais, exceptions et lettre prête à envoyer.',
    reponse: 'Pendant 2 ans après la livraison, c’est au vendeur professionnel de réparer ou de remplacer gratuitement un produit défectueux. Vous n’avez pas besoin d’avoir payé une extension de garantie.',
    corps: `
<h2>Adressez-vous au vendeur, pas à la marque</h2>
<p>La garantie légale de conformité engage le magasin ou le site qui vous a vendu le produit. S’il vous renvoie vers le fabricant, rappelez-lui cette obligation par écrit. La garantie de la marque existe parfois en plus, avec ses propres conditions.</p>
<p>Elle ne joue pas pour un achat entre particuliers.</p>
<h2>Neuf ou d’occasion : qui doit prouver quoi</h2>
<div class="defile"><table>
<thead><tr><th scope="col">Produit</th><th scope="col">Durée</th><th scope="col">Sans avoir à prouver l’origine du défaut</th></tr></thead>
<tbody>
<tr><td>Neuf</td><td>2 ans</td><td>Pendant les 2 ans</td></tr>
<tr><td>Occasion ou reconditionné</td><td>2 ans</td><td>Pendant les 12 premiers mois</td></tr>
</tbody></table></div>
<p>Pour l’occasion, après 12 mois, c’est à vous de montrer que le défaut existait déjà à la vente.</p>
<h2>Ce que vous pouvez demander</h2>
<ol>
<li><strong>La réparation ou le remplacement.</strong> Vous choisissez, sauf si votre choix coûte manifestement bien plus cher au vendeur. Il a 30 jours pour s’exécuter, sans frais pour vous.</li>
<li><strong>Le remboursement ou une réduction du prix,</strong> si la réparation et le remplacement sont impossibles, dépassent ce délai ou vous causent un inconvénient majeur.</li>
</ol>
<p>Après une réparation sous garantie, vous gagnez 6 mois de garantie supplémentaires. Si vous aviez demandé une réparation et que le vendeur impose un remplacement, une nouvelle garantie de 2 ans commence.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}
<h2>Si le vendeur refuse</h2>
<p>Signalez le litige sur <a href="https://signal.conso.gouv.fr/">SignalConso</a>, puis saisissez gratuitement le médiateur indiqué dans ses conditions de vente. Un conciliateur de justice peut aussi vous aider, sans frais.</p>`,
    lettre: `Objet : garantie légale de conformité, demande de mise en conformité

Madame, Monsieur,

Le [date de livraison], j’ai reçu [produit], acheté chez vous [prix] € (facture ou commande n° [référence]).

Depuis le [date], ce produit présente le défaut suivant : [description].

En application des articles L217-3 et suivants du Code de la consommation, je vous demande [sa réparation / son remplacement], sans frais et dans un délai de 30 jours.

À défaut, je demanderai la réduction du prix ou le remboursement prévu par la loi.

Vous trouverez ci-joint une copie de la facture.

[Nom, adresse, date]`,
    sources: [
      ['Justice.fr, « Achat d’un produit : garantie légale de conformité »', 'https://www.justice.fr/fiche/achat-produit-garantie-legale-conformite'],
      ['DGCCRF, « Les garanties légales »', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/les-garanties-legales-de-conformite-et-contre-les-vices-caches'],
    ],
  },
  {
    slug: 'retractation',
    chiffre: ['14', 'jours'],
    frise: [['Réception', 'Le décompte part du lendemain.'], ['Jour 14', 'Dernier jour pour prévenir le vendeur.'], ['14 jours après', 'Le produit doit être renvoyé et le vendeur doit rembourser.']],
    titre: 'Renvoyer un achat en ligne : vos 14 jours',
    resume: 'Quand le délai commence, qui paie le retour, quand vous êtes remboursé.',
    description: 'Vous avez 14 jours pour changer d’avis sur un achat en ligne, sans vous justifier. Calcul du délai, frais de retour, exceptions et lettre type.',
    reponse: 'Pour un achat en ligne, vous avez 14 jours à partir du lendemain de la livraison pour changer d’avis, sans donner de raison. En magasin, la loi n’impose rien : tout dépend de l’enseigne.',
    corps: `
<h2>Compter les 14 jours</h2>
<p>Pour un colis reçu le 3 juin, vous pouvez vous rétracter jusqu’au 17 juin à minuit. Si le dernier jour tombe un samedi, un dimanche ou un jour férié, le délai va jusqu’au premier jour ouvrable suivant.</p>
<p>Quand une commande arrive en plusieurs colis, le délai part du dernier reçu. Et si le vendeur ne vous a pas informé de ce droit, il peut être prolongé jusqu’à 12 mois.</p>
<h2>Les étapes</h2>
<ol>
<li><strong>Prévenez le vendeur avant la fin du délai.</strong> Depuis le 19 juin 2026, un site marchand doit proposer une fonction pour se rétracter en ligne. Vous pouvez aussi écrire. Gardez la preuve de l’envoi.</li>
<li><strong>Renvoyez le produit</strong> au plus tard 14 jours après avoir prévenu. Le retour est à vos frais, sauf si le vendeur le prend en charge ou ne vous avait pas prévenu de ce coût.</li>
<li><strong>Attendez le remboursement :</strong> 14 jours au plus après votre demande, livraison standard comprise. Le vendeur peut toutefois attendre d’avoir reçu le produit ou la preuve de son envoi.</li>
</ol>
<h2>Les achats que vous ne pouvez pas renvoyer ainsi</h2>
<ul>
<li>un produit fabriqué sur mesure ou personnalisé ;</li>
<li>une denrée périssable ;</li>
<li>un produit descellé qui ne peut pas être repris pour des raisons d’hygiène ;</li>
<li>un CD, un DVD ou un logiciel dont l’emballage est ouvert ;</li>
<li>un hébergement, une location de voiture ou un loisir réservé à une date précise.</li>
</ul>
<p>Cette liste n’est pas complète : la fiche officielle citée plus bas donne tous les cas.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}`,
    lettre: `Objet : rétractation

Madame, Monsieur,

Je vous informe que je me rétracte du contrat portant sur l’achat de [produit], commandé le [date] et reçu le [date], commande n° [référence].

Conformément aux articles L221-18 et suivants du Code de la consommation, je vous demande de me rembourser la totalité des sommes versées, frais de livraison standard compris, dans un délai de 14 jours.

Je vous renvoie le produit dans les 14 jours suivant ce message.

[Nom, adresse, date]`,
    sources: [
      ['Service Public, « Achat à distance : droit de rétractation du consommateur »', SP + 'F10485'],
      ['Ministère de l’Économie, « Vente à distance : le droit de rétractation »', 'https://www.economie.gouv.fr/particuliers/vente-distance-droit-retractation'],
      ['UFC-Que Choisir, sur la rétractation en ligne depuis juin 2026', 'https://www.quechoisir.org/actualite-achats-en-ligne-les-sites-doivent-desormais-proposer-un-bouton-de-retractation-n177246/'],
    ],
  },
  {
    slug: 'colis-en-retard',
    chiffre: ['30', 'jours'],
    frise: [['Commande', 'Une date vous est annoncée, ou non.'], ['30 jours', 'Sans date annoncée, livraison au plus tard.'], ['Dernier délai', 'Vous le fixez par écrit. Passé ce jour, vous annulez.'], ['14 jours après', 'L’argent doit être rendu.']],
    titre: 'Colis en retard ou jamais reçu : être remboursé',
    resume: 'Relancer, fixer un dernier délai, annuler la commande.',
    description: 'Commande en retard ou colis perdu : le vendeur est responsable jusqu’à la remise en mains propres. Démarche en deux messages, délais et lettres types.',
    reponse: 'Le vendeur répond du colis jusqu’à ce que vous l’ayez en main, même si c’est le transporteur qui l’a perdu. Donnez-lui par écrit un dernier délai ; s’il ne livre pas, annulez et exigez le remboursement.',
    corps: `
<h2>À partir de quand le colis est en retard</h2>
<p>Dès que la date annoncée est dépassée. Si aucune date ne vous a été donnée, le vendeur doit livrer au plus tard 30 jours après la commande.</p>
<h2>Deux messages, dans l’ordre</h2>
<ol>
<li><strong>Demandez la livraison avec un délai raisonnable,</strong> par e-mail ou lettre recommandée.</li>
<li><strong>Annulez la commande</strong> de la même façon si rien n’arrive dans ce délai.</li>
</ol>
<p>Vous pouvez annuler tout de suite si le vendeur refuse de livrer, ou si la date était essentielle et qu’il le savait, pour un mariage par exemple.</p>
<h2>Le remboursement</h2>
<p>Le vendeur a 14 jours après l’annulation pour rendre la totalité de la somme. S’il tarde, elle est majorée de plein droit, de 10 % jusqu’à 50 % selon la durée du retard.</p>
<h2>« Livré », mais vous n’avez rien reçu</h2>
<p>C’est au vendeur de prouver la livraison. Contestez par écrit auprès de lui, sans attendre la fin de l’enquête du transporteur. La règle change si vous avez choisi vous-même un transporteur que le vendeur ne proposait pas.</p>
<h2>Le colis arrive abîmé</h2>
<p>Si le transporteur était proposé par le vendeur, vous pouvez refuser le colis, ou l’accepter en notant des réserves précises, puis prévenir vite le vendeur. Si vous avez vous-même choisi le transporteur, il faut lui écrire en recommandé dans les 3 jours.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}`,
    lettre: `Objet : commande n° [référence], mise en demeure de livrer

Madame, Monsieur,

Le [date], j’ai commandé [produit] pour [prix] €. La livraison était prévue le [date]. À ce jour, je n’ai rien reçu.

Conformément à l’article L216-6 du Code de la consommation, je vous mets en demeure de me livrer avant le [date].

Passé ce délai, j’annulerai la commande. Vous devrez alors me rembourser la totalité des sommes versées dans les 14 jours, comme le prévoit l’article L216-7.

[Nom, adresse, date]`,
    sources: [
      ['Justice.fr, « Achat à distance : livraison du bien »', 'https://www.justice.fr/fiche/achat-distance-livraison-bien-execution-prestation'],
      ['Institut national de la consommation, remboursement après annulation', 'https://www.inc-conso.fr/node/8167'],
    ],
  },
  {
    slug: 'resilier-abonnement',
    chiffre: ['3', 'clics'],
    frise: [['31 mars', 'Exemple : contrat d’un an, préavis de 3 mois.'], ['Octobre ou novembre', 'On doit vous rappeler que vous pouvez refuser.'], ['31 décembre', 'Dernier jour pour résilier.'], ['31 mars suivant', 'Sinon, le contrat repart.']],
    titre: 'Résilier un abonnement sans payer un an de plus',
    resume: 'La résiliation en ligne, le préavis et le rappel que l’on vous doit.',
    description: 'Résiliation en 3 clics, préavis, reconduction automatique : comment arrêter un abonnement, et quoi faire si l’on ne vous a pas prévenu du renouvellement.',
    reponse: 'Si l’abonnement peut être souscrit en ligne, vous devez pouvoir le résilier en ligne, gratuitement. Et si l’on ne vous a pas prévenu avant une reconduction automatique, vous pouvez partir à tout moment sans frais.',
    corps: `
<h2>Résilier en ligne</h2>
<ol>
<li>Cherchez « Résilier votre contrat » sur le site ou dans l’appli.</li>
<li>Indiquez votre nom, un moyen de contact et la référence du contrat.</li>
<li>Confirmez, puis gardez la réponse reçue.</li>
</ol>
<p>Ce parcours simplifie la démarche. Il ne supprime ni la durée d’engagement ni le préavis prévus par le contrat.</p>
<h2>Repérer la bonne date</h2>
<p>La date qui compte n’est pas celle du renouvellement, mais celle qui la précède du préavis. Un contrat annuel signé le 31 mars avec 3 mois de préavis doit être dénoncé au plus tard le 31 décembre.</p>
<h2>On ne vous a pas prévenu ?</h2>
<p>Pour un contrat à durée déterminée qui se renouvelle tout seul, le professionnel doit vous rappeler par écrit que vous pouvez refuser, entre 3 mois et 1 mois avant la date limite.</p>
<p>S’il ne l’a pas fait, vous pouvez résilier à tout moment après la reconduction. Les sommes payées pour la période restante doivent vous être rendues dans les 30 jours.</p>
<p>Les assurances et les contrats de téléphone ou d’internet suivent aussi des règles particulières.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}`,
    lettre: `Objet : résiliation du contrat n° [référence]

Madame, Monsieur,

Mon abonnement [nom] a été reconduit le [date], sans que j’aie été informé(e) dans les délais de la possibilité de refuser ce renouvellement.

En application de l’article L215-1 du Code de la consommation, je résilie ce contrat à compter de la réception de ce courrier.

Je vous demande de me rembourser, dans un délai de 30 jours, les sommes correspondant à la période restante.

[Nom, adresse, date]`,
    sources: [
      ['Service Public, « Résilier un contrat à tacite reconduction »', SP + 'F33991'],
      ['Institut national de la consommation, « Résilier en quelques clics »', 'https://www.inc-conso.fr/content/vous-pouvez-resilier-votre-contrat-dabonnement-en-quelques-clics'],
    ],
  },
  {
    slug: 'conserver-factures',
    chiffre: ['5', 'ans'],
    frise: [['2 ans', 'Tickets : au moins le temps de la garantie.'], ['5 ans', 'Appareils, meubles, énergie, petits travaux.'], ['10 ans', 'Gros travaux.']],
    titre: 'Combien de temps garder ses factures',
    resume: 'Le tableau des durées, et ce que vaut une photo de ticket.',
    description: 'Ticket de caisse, électroménager, énergie, téléphone, travaux : combien de temps conserver chaque facture, et comment garder un ticket qui s’efface.',
    reponse: 'Gardez la facture d’un appareil ou d’un meuble 5 ans, et au minimum jusqu’à la fin de sa garantie. Photographiez les tickets de caisse tout de suite : l’encre thermique s’efface.',
    corps: `
<h2>Les durées à retenir</h2>
<div class="defile"><table>
<thead><tr><th scope="col">Document</th><th scope="col">Durée minimale</th></tr></thead>
<tbody>
<tr><td>Ticket de caisse, bon de livraison</td><td>Jusqu’à la fin de la garantie</td></tr>
<tr><td>Facture d’électroménager, de télévision, de meuble</td><td>5 ans</td></tr>
<tr><td>Électricité, gaz, eau</td><td>5 ans</td></tr>
<tr><td>Téléphone et internet</td><td>5 ans selon Service Public, 1 an au moins selon Bercy</td></tr>
<tr><td>Preuve de restitution d’une box</td><td>5 ans</td></tr>
<tr><td>Petits travaux</td><td>5 ans</td></tr>
<tr><td>Gros travaux</td><td>10 ans</td></tr>
<tr><td>Factures d’un véhicule</td><td>Tant que vous l’avez, puis 2 ans après la revente</td></tr>
<tr><td>Contrat d’assurance</td><td>2 ans après sa fin</td></tr>
</tbody></table></div>
<p>Pour un objet de valeur, gardez la facture tant que vous le possédez : votre assureur vous la demandera en cas de vol ou de dégât.</p>
<h2>Une photo suffit-elle ?</h2>
<p>Pour échanger avec un vendeur, une photo nette rend le plus souvent service, surtout quand le ticket d’origine est devenu illisible. En cas de litige, un original garde plus de poids. Le plus sûr est donc de faire les deux pour les achats importants : la photo le jour même, et le papier à l’abri de la chaleur et de la lumière.</p>
<h2>Vous avez perdu le ticket</h2>
<p>Cherchez d’abord l’e-mail de confirmation, votre espace client ou votre compte de fidélité. Le relevé bancaire aide à dater l’achat et à demander un duplicata au magasin.</p>`,
    sources: [
      ['Justice.fr, « Durée de conservation des papiers »', 'https://www.justice.fr/fiche/duree-conservation-papiers'],
      ['Ministère de l’Économie, délais de conservation des papiers personnels', 'https://www.economie.gouv.fr/particuliers/mes-droits-conso/bien-consommer/quels-sont-les-delais-de-conservation-de-vos-papiers'],
    ],
  },
];
