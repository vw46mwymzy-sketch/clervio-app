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
    resume: 'Énergie, téléphone, travaux, achats : la durée pour chacune, et ce que vaut une photo.',
    description: 'Électroménager, énergie, téléphone, garage, travaux, ticket de caisse : combien de temps conserver chaque facture, et que faire si elle est perdue.',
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
<h2>Vous avez perdu la facture</h2>
<p>Cherchez d’abord l’e-mail de confirmation, votre espace client ou votre compte de fidélité. Le relevé bancaire aide à dater l’achat et à demander un duplicata au magasin.</p>`,
    sources: [
      ['Justice.fr, « Durée de conservation des papiers »', 'https://www.justice.fr/fiche/duree-conservation-papiers'],
      ['Ministère de l’Économie, délais de conservation des papiers personnels', 'https://www.economie.gouv.fr/particuliers/mes-droits-conso/bien-consommer/quels-sont-les-delais-de-conservation-de-vos-papiers'],
    ],
  },
  {
    slug: 'remboursement-en-retard',
    chiffre: ['50', '% en plus'],
    frise: [['Vous prévenez', 'Le vendeur a 14 jours pour rembourser.'], ['10 jours de retard', 'La somme due augmente de 5 %.'], ['30 jours de retard', 'La majoration passe à 20 %.'], ['60 jours de retard', 'Elle atteint 50 %.']],
    titre: 'Remboursement qui n’arrive pas : ce que le vendeur vous doit',
    resume: 'Le délai à respecter, les pénalités automatiques et la relance à envoyer.',
    description: 'Vous avez renvoyé un achat en ligne et l’argent ne revient pas ? Le vendeur a 14 jours, puis la somme augmente. Calcul des pénalités et lettre type.',
    reponse: 'Après une rétractation, le vendeur a 14 jours pour vous rembourser. S’il tarde, la somme due augmente automatiquement : 5 % après 10 jours de retard, jusqu’à 50 % et plus après 60 jours.',
    corps: `
<h2>Vérifiez d’abord que le retard a commencé</h2>
<p>Les 14 jours partent du jour où vous avez prévenu le vendeur que vous changiez d’avis. Mais il peut attendre d’avoir récupéré le produit, ou reçu la preuve que vous l’avez renvoyé. Retrouvez donc deux documents : votre message de rétractation et le reçu de dépôt du colis.</p>
<h2>De combien la somme augmente</h2>
<div class="defile"><table>
<thead><tr><th scope="col">Retard du vendeur</th><th scope="col">Majoration</th></tr></thead>
<tbody>
<tr><td>Jusqu’à 10 jours</td><td>Taux d’intérêt légal</td></tr>
<tr><td>De 10 à 20 jours</td><td>5 %</td></tr>
<tr><td>De 20 à 30 jours</td><td>10 %</td></tr>
<tr><td>De 30 à 60 jours</td><td>20 %</td></tr>
<tr><td>De 60 à 90 jours</td><td>50 %</td></tr>
<tr><td>Au-delà</td><td>5 points de plus par mois, jusqu’au prix du produit</td></tr>
</tbody></table></div>
<p>Exemple : pour 120 € remboursés avec 35 jours de retard, le vendeur doit 24 € de plus, soit 144 €.</p>
<p>Cette majoration est due sans que vous ayez à la demander. En pratique, les vendeurs ne l’appliquent pas toujours : réclamez-la par écrit.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}
<h2>Si rien ne bouge</h2>
<p>Signalez le vendeur sur <a href="https://signal.conso.gouv.fr/">SignalConso</a> et saisissez gratuitement son médiateur. Si vous aviez payé par carte, demandez aussi à votre banque si une rétrofacturation est possible.</p>
<h2>Ce tableau ne vaut pas pour tout</h2>
<p>Il concerne la rétractation après un achat à distance. Pour une commande annulée parce qu’elle n’a jamais été livrée, d’autres pénalités s’appliquent : voyez le guide <a href="/guides/colis-en-retard">Colis en retard</a>. Pour un retour accepté par un magasin alors que la loi ne l’imposait pas, ce sont les conditions du magasin qui comptent.</p>`,
    lettre: `Objet : commande n° [référence], mise en demeure de rembourser

Madame, Monsieur,

Le [date], je vous ai informé de ma rétractation pour l’achat de [produit], d’un montant de [prix] €. J’ai renvoyé le produit le [date], comme le montre le justificatif joint.

Selon l’article L221-24 du Code de la consommation, vous deviez me rembourser au plus tard dans les 14 jours. À ce jour, je n’ai rien reçu.

Je vous mets en demeure de me verser cette somme sous 8 jours, augmentée de la majoration de [pourcentage] % prévue par l’article L242-4 du même code.

À défaut, je saisirai le médiateur dont vous relevez, puis le tribunal si nécessaire.

[Nom, adresse, date]`,
    sources: [
      ['Institut national de la consommation, « Vous n’avez pas été remboursé(e) »', 'https://www.inc-conso.fr/node/8158'],
      ['Ministère de l’Économie, « Vente à distance : le droit de rétractation »', 'https://www.economie.gouv.fr/particuliers/vente-distance-droit-retractation'],
    ],
  },
  {
    slug: 'vice-cache',
    chiffre: ['20', 'ans'],
    frise: [['Achat', 'Le défaut existe déjà, mais ne se voit pas.'], ['Découverte', 'Un délai de 2 ans commence.'], ['2 ans après', 'Dernier moment pour agir.'], ['20 ans après l’achat', 'Limite absolue, quelle que soit la découverte.']],
    titre: 'Vice caché : agir même après la garantie',
    resume: 'Les trois conditions, la preuve à réunir et ce que vous pouvez obtenir.',
    description: 'Un défaut grave apparaît après la fin de la garantie ? La garantie des vices cachés permet d’agir 2 ans après la découverte. Conditions, preuves et lettre.',
    reponse: 'Quand un défaut grave existait déjà à l’achat sans être visible, vous avez 2 ans à partir de sa découverte pour agir, dans la limite de 20 ans après la vente. Cela vaut aussi contre un vendeur particulier.',
    corps: `
<h2>Les trois conditions</h2>
<ul>
<li>Le défaut était <strong>caché</strong> : vous ne pouviez pas le voir en achetant.</li>
<li>Il est <strong>grave</strong> : le bien est inutilisable, ou son usage est très réduit.</li>
<li>Il <strong>existait déjà</strong> au moment de l’achat.</li>
</ul>
<p>Une usure normale ou une rayure visible n’entrent donc pas dans ce cadre. Les ventes aux enchères non plus.</p>
<h2>Commencez par la garantie la plus simple</h2>
<p>Si vous avez acheté à un professionnel il y a moins de 2 ans, utilisez plutôt la <a href="/guides/garantie-legale">garantie légale de conformité</a>. Pour un produit neuf, vous n’avez alors rien à prouver. Avec le vice caché, la preuve est à votre charge.</p>
<h2>Réunir des preuves</h2>
<p>Un devis de réparation qui décrit l’origine de la panne, des attestations ou une expertise peuvent convenir. Faites constater le défaut <strong>avant</strong> de réparer : ensuite, la preuve disparaît souvent. Comparez aussi le coût d’une expertise à la valeur du bien.</p>
<h2>Ce que vous pouvez obtenir</h2>
<ul>
<li>rendre le bien et récupérer son prix, ainsi que les frais liés à la vente ;</li>
<li>ou le garder et obtenir une baisse du prix.</li>
</ul>
<p>Si le vendeur professionnel connaissait le défaut, vous pouvez demander en plus une indemnisation du préjudice.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}
<h2>En cas de refus</h2>
<p>Essayez une conciliation de justice, gratuite. Si elle échoue, c’est au tribunal de trancher. N’attendez pas : un simple courrier n’arrête pas forcément le délai de 2 ans. Pour un bien de valeur, comme une voiture, demandez conseil à un avocat ou à une association.</p>`,
    lettre: `Objet : garantie des vices cachés

Madame, Monsieur,

Le [date], je vous ai acheté [produit] pour [prix] €.

Le [date], j’ai découvert le défaut suivant : [description]. Il n’était pas visible lors de l’achat, existait avant la vente et rend le bien [inutilisable / presque inutilisable]. Le document joint le confirme : [devis, attestation ou rapport].

En application des articles 1641 et suivants du Code civil, je vous demande [le remboursement du prix contre restitution du bien / une réduction du prix de (montant) €].

Je vous remercie de me répondre sous 15 jours. Sans solution amiable, je me réserve le droit de saisir la justice.

[Nom, adresse, date]`,
    sources: [
      ['Service Public, « Achat d’un produit : garantie légale des vices cachés »', SP + 'F11007'],
      ['Ministère de l’Économie, « La garantie légale des vices cachés »', 'https://www.economie.gouv.fr/particuliers/garantie-legale-vices-caches'],
    ],
  },
  {
    slug: 'achat-entre-particuliers',
    chiffre: ['0', 'jour'],
    frise: [['Avant de payer', 'Vérifiez l’annonce, demandez des photos, gardez tout.'], ['À la réception', 'Ouvrez, testez et photographiez aussitôt.'], ['Un défaut caché ?', 'Vous avez 2 ans à partir de sa découverte.']],
    titre: 'Achat entre particuliers : vos recours en cas de problème',
    resume: 'Pas de délai pour changer d’avis, mais des droits en cas de défaut ou de tromperie.',
    description: 'Objet défectueux ou différent de l’annonce, acheté à un particulier en ligne : pas de rétractation, mais d’autres recours. Démarches et message type.',
    reponse: 'Face à un vendeur particulier, vous n’avez ni les 14 jours pour changer d’avis ni la garantie de 2 ans. Il doit pourtant vous remettre l’objet décrit dans l’annonce et répond des défauts cachés.',
    corps: `
<h2>Ce qui change par rapport à un magasin</h2>
<div class="defile"><table>
<thead><tr><th scope="col">Votre droit</th><th scope="col">Professionnel</th><th scope="col">Particulier</th></tr></thead>
<tbody>
<tr><td>Changer d’avis après un achat en ligne</td><td>14 jours</td><td>Non</td></tr>
<tr><td>Garantie légale de conformité</td><td>2 ans</td><td>Non</td></tr>
<tr><td>Garantie des vices cachés</td><td>Oui</td><td>Oui, sauf clause contraire</td></tr>
</tbody></table></div>
<p>Un particulier peut écrire qu’il vend sans garantie des vices cachés. Cette clause ne le protège pas s’il connaissait le défaut et vous l’a tu.</p>
<h2>L’objet ne correspond pas à l’annonce</h2>
<ol>
<li><strong>Ne validez pas la réception</strong> sur la plateforme avant d’avoir tout testé. Si vous avez payé par son système sécurisé, ouvrez un litige sans tarder : le délai peut se compter en jours.</li>
<li><strong>Enregistrez l’annonce,</strong> les photos et les messages, avant que le vendeur les supprime.</li>
<li><strong>Écrivez au vendeur</strong> en décrivant l’écart et en proposant une solution.</li>
</ol>
<p>Si vous avez payé par carte, demandez à votre banque si une rétrofacturation est possible pour un objet non livré ou non conforme.</p>
<h2>Le vendeur est-il vraiment un particulier ?</h2>
<p>Des dizaines d’annonces d’objets neufs, un stock, une boutique : il s’agit peut-être d’un professionnel. Dans ce cas, vous retrouvez les 14 jours et la garantie de 2 ans. Vous pouvez aussi le signaler sur <a href="https://signal.conso.gouv.fr/">SignalConso</a>.</p>
<h2>Le message à envoyer</h2>
{{LETTRE}}
<h2>Et si c’est une arnaque ?</h2>
<p>Objet jamais envoyé, faux site de paiement, vendeur qui disparaît : prévenez votre banque tout de suite, gardez les preuves et déposez plainte. Ne payez jamais en dehors de la plateforme à la demande du vendeur.</p>`,
    lettre: `Objet : [objet acheté], annonce du [date]

Bonjour,

J’ai reçu le [date] [objet], acheté [prix] €. Il ne correspond pas à votre annonce : [différence ou défaut constaté]. Vous trouverez les photos jointes.

Vous deviez me remettre un objet conforme à ce que vous aviez décrit. Je vous propose [une annulation de la vente avec remboursement contre retour de l’objet / une baisse du prix de (montant) €].

Merci de me répondre avant le [date]. Sans accord, je ferai appel à un conciliateur de justice.

[Nom, date]`,
    sources: [
      ['UFC-Que Choisir, « Vente de produits d’occasion ou reconditionnés »', 'https://www.quechoisir.org/conseils-vente-de-produits-d-occasion-ou-reconditionnes-vos-questions-nos-reponses-n105039/'],
      ['Service Public, « Achat d’un produit : garantie légale des vices cachés »', SP + 'F11007'],
      ['Ministère de l’Économie, « Achats en ligne : 6 conseils en cas de litige »', 'https://www.economie.gouv.fr/particuliers/achats-internet-litiges'],
    ],
  },
  {
    slug: 'produit-reconditionne',
    chiffre: ['12', 'mois'],
    frise: [['Réception', 'En ligne, vous avez 14 jours pour changer d’avis.'], ['12 mois', 'Jusque-là, vous n’avez pas à prouver l’origine du défaut.'], ['2 ans', 'Fin de la garantie légale.']],
    titre: 'Produit reconditionné : quelle garantie en cas de panne',
    resume: 'Ce que le mot « reconditionné » impose au vendeur, et quoi vérifier avant l’achat.',
    description: 'Un téléphone ou un ordinateur reconditionné a la même garantie légale de 2 ans qu’un neuf, avec une différence après 12 mois. Vos droits et une lettre type.',
    reponse: 'Un produit reconditionné vendu par un professionnel est garanti 2 ans, comme un neuf. Pendant les 12 premiers mois, vous n’avez pas à prouver que le défaut existait déjà. Ensuite, c’est à vous de le montrer.',
    corps: `
<h2>Un mot réglementé</h2>
<p>Un vendeur ne peut écrire « reconditionné » que si toutes les fonctions du produit ont été testées, et réparées si besoin. Les données de l’ancien utilisateur doivent avoir été effacées.</p>
<p>Il n’a pas le droit de le présenter comme « neuf », « à neuf » ou « comme neuf ». Et « reconditionné en France » suppose que toute l’opération y ait eu lieu.</p>
<h2>Garantie légale ou garantie du vendeur</h2>
<p>Certains sites mettent en avant une « garantie de 12 mois ». C’est souvent leur garantie commerciale, avec leurs conditions. Elle s’ajoute à la garantie légale de 2 ans et ne la remplace pas.</p>
<p>Vous lirez aussi parfois que la garantie légale d’un bien d’occasion dure 12 mois. C’est une confusion fréquente avec la période où vous n’avez rien à prouver.</p>
<h2>À vérifier avant d’acheter</h2>
<ul>
<li>qui vend : le site lui-même, ou un vendeur dont il héberge l’offre ;</li>
<li>l’état annoncé et la capacité de la batterie ;</li>
<li>les accessoires fournis ;</li>
<li>l’adresse de retour et le prix du renvoi ;</li>
<li>la durée pendant laquelle l’appareil recevra encore des mises à jour.</li>
</ul>
<h2>Si l’appareil tombe en panne</h2>
<p>Écrivez au vendeur, pas à la marque. Il doit réparer ou remplacer l’appareil sans frais. Pour une batterie, attendez-vous à une discussion : une baisse de capacité normale n’est pas un défaut, une batterie qui lâche au bout de quelques semaines peut en être un.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}`,
    lettre: `Objet : garantie légale de conformité, [appareil] reconditionné

Madame, Monsieur,

J’ai reçu le [date] un [appareil] reconditionné, acheté chez vous [prix] € (commande n° [référence]).

Depuis le [date], il présente le défaut suivant : [description].

La garantie légale de conformité s’applique pendant 2 ans aux biens d’occasion et reconditionnés. Le défaut étant apparu moins de 12 mois après la livraison, il est présumé avoir existé dès l’origine (article L217-7 du Code de la consommation).

Je vous demande donc [la réparation / le remplacement] de l’appareil, sans frais et sous 30 jours.

[Nom, adresse, date]`,
    sources: [
      ['Justice.fr, « Vente de produits reconditionnés »', 'https://www.justice.fr/fiche/vente-produits-reconditionnes'],
      ['Ministère de l’Économie, « Objets d’occasion, reconditionnés : quelles garanties ? »', 'https://www.economie.gouv.fr/particuliers/objet-occasion-reconditionne-garantie'],
      ['DGCCRF, « Produits reconditionnés : à quoi faut-il prêter attention ? »', 'https://www.economie.gouv.fr/dgccrf/produits-reconditionnes-quoi-faut-il-preter-attention-avant-dacheter'],
    ],
  },
  {
    slug: 'essai-gratuit-payant',
    chiffre: ['8', 'semaines'],
    frise: [['Inscription', 'Notez tout de suite la date de fin de l’essai.'], ['2 jours avant la fin', 'Résiliez et gardez la confirmation.'], ['8 semaines', 'Pour contester un prélèvement que vous aviez autorisé.'], ['13 mois', 'Pour un prélèvement que vous n’aviez jamais autorisé.']],
    titre: 'Essai gratuit devenu payant : arrêter et se faire rembourser',
    resume: 'Couper l’abonnement, contester les prélèvements et prévenir la banque.',
    description: 'Un essai gratuit ou à 1 € s’est transformé en abonnement ? Résiliez, réclamez le remboursement et contestez les prélèvements. Délais et lettre type.',
    reponse: 'Résiliez d’abord l’abonnement par écrit, puis réclamez les sommes prélevées. Votre banque peut vous rembourser un prélèvement contesté dans les 8 semaines, ou dans les 13 mois si vous ne l’aviez jamais autorisé.',
    corps: `
<h2>Trois gestes, dans l’ordre</h2>
<ol>
<li><strong>Résiliez</strong> en ligne ou par lettre recommandée, et gardez la confirmation. Bloquer le paiement ne met pas fin au contrat.</li>
<li><strong>Réclamez au vendeur</strong> l’arrêt des prélèvements et le remboursement.</li>
<li><strong>Prévenez votre banque</strong> pour bloquer les prochains prélèvements de cette société.</li>
</ol>
<h2>Prélèvement ou carte : ce n’est pas pareil</h2>
<p>Pour un <strong>prélèvement sur votre compte</strong>, vous pouvez demander le remboursement dans les 8 semaines, même si vous aviez signé une autorisation. Sans aucune autorisation de votre part, vous avez 13 mois.</p>
<p>Pour un paiement répété <strong>par carte</strong>, demandez à la banque la procédure de rétrofacturation. Le résultat dépend de votre dossier : joignez les captures de l’offre et votre résiliation.</p>
<h2>L’offre était-elle claire ?</h2>
<p>Avant de vous engager, le site devait afficher le coût total et signaler nettement que la commande vous obligeait à payer. Si le prix après l’essai était caché ou perdu dans les conditions, dites-le dans votre lettre et faites un signalement sur <a href="https://signal.conso.gouv.fr/">SignalConso</a>.</p>
<p>Un essai suivi d’un abonnement n’est pas interdit quand tout est annoncé clairement. Dans ce cas, vous pouvez résilier, mais le remboursement des mois déjà payés n’est pas garanti.</p>
<h2>Vous venez de vous inscrire ?</h2>
<p>Un contrat conclu en ligne ouvre en principe 14 jours pour changer d’avis. Il existe des exceptions, notamment pour un contenu numérique dont vous avez accepté l’accès immédiat.</p>
<h2>La lettre à envoyer</h2>
{{LETTRE}}
<h2>Pour la prochaine fois</h2>
<p>Lisez l’écran de paiement jusqu’au bout, faites une capture de l’offre et mettez un rappel deux jours avant la fin de l’essai.</p>`,
    lettre: `Objet : résiliation et demande de remboursement, compte [identifiant]

Madame, Monsieur,

Le [date], j’ai accepté une offre d’essai présentée comme [gratuite / à (montant) €]. Depuis, vous avez prélevé [montant] € le [dates].

[Je n’ai pas été clairement informé(e) que cet essai deviendrait un abonnement payant.]

Je résilie cet abonnement avec effet immédiat et vous demande de cesser tout prélèvement. Je vous demande aussi de me rembourser [montant] € sous 15 jours et de m’adresser la preuve de mon accord pour ces paiements.

Sans réponse, je saisirai votre médiateur et je contesterai ces opérations auprès de ma banque.

[Nom, adresse, date]`,
    sources: [
      ['DGCCRF, « Abonnements cachés ou assurances liées »', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/abonnements-caches-ou-assurances-liees-comment-les-eviter-et-sen'],
      ['DGCCRF, « Prélèvements bancaires : comment vous opposer à des prélèvements indus »', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/prelevements-bancaires-comment-vous-opposer-des-prelevements-indus'],
    ],
  },
];
