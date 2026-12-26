import { LegalPage, H2 } from "@/components/LegalPage";

export const metadata = { title: "Conditions de location – Chez Léon" };

export default function Conditions() {
  return (
    <LegalPage title="Conditions de location">
      <H2>1. Objet</H2>
      <p>
        Les présentes conditions encadrent la location de vélos par Chez Léon (entreprise individuelle d&apos;Antoine Breton, SIRET 939 732 301 00014,
        38 rue Principale, 37510 Savonnières), vélos mis à disposition dans les hébergements partenaires. Toute réservation vaut acceptation pleine
        et entière des présentes conditions, que le locataire reconnaît avoir lues avant de payer.
      </p>

      <H2>2. Réservation et paiement</H2>
      <p>
        La réservation est confirmée après paiement en ligne, par carte bancaire, via notre prestataire de paiement Stripe. Pour une location à la boutique,
        le locataire choisit de régler en ligne soit la totalité du prix, soit un acompte de 30 % du prix (arrondi à l&apos;euro supérieur) ; dans ce cas, le solde
        est réglé à la boutique au retrait des vélos, par carte ou en espèces, et les vélos sont remis une fois le solde réglé.
        Les prix sont en euros, TVA non applicable (article 293 B du CGI). Casque et antivol sont inclus ; les sacoches sont facturées en supplément.
        Le locataire garantit l&apos;exactitude des informations fournies à la réservation.
      </p>

      <H2>3. Conditions pour louer</H2>
      <p>
        Le locataire qui réserve doit avoir 18 ans révolus, être apte à la pratique du vélo et n&apos;avoir aucune contre-indication médicale. L&apos;utilisateur
        du vélo doit avoir au moins 6 ans le jour du retrait ; un mineur utilise le matériel sous la seule responsabilité de l&apos;adulte qui a réservé et qui
        répond de lui. Le matériel est utilisé uniquement par les personnes déclarées : le prêt, la sous-location et la cession à un tiers sont interdits. Le locataire déclare être couvert par une assurance de responsabilité civile (par exemple celle de son
        contrat d&apos;assurance habitation) pour les dommages qu&apos;il pourrait causer à autrui.
      </p>

      <H2>4. Caution</H2>
      <p>
        Une caution est demandée par vélo, au montant affiché lors de la réservation. Il s&apos;agit d&apos;une empreinte bancaire (autorisation) et non d&apos;un
        débit. Elle est à autoriser dans les 24 heures précédant le retrait ; le code d&apos;accès aux vélos n&apos;est communiqué qu&apos;une fois la caution
        autorisée. Le locataire autorise Chez Léon à prélever sur la caution les sommes dues au titre de la location (dommages, perte, vol, retard,
        accessoires manquants). Elle est libérée à la restitution du matériel en bon état. Les délais de libération des fonds dépendent de la banque du
        locataire.
      </p>

      <H2>5. Retrait, durée et retour</H2>
      <p>
        Une journée de location court de 9 h 00 à 18 h 30 ; une demi-journée correspond à un créneau de 4 heures. Les vélos doivent être restitués dans
        l&apos;hébergement avant la fin de la période réservée, cadenassés, avec leurs accessoires. En cas de retour tardif, chaque journée entamée au-delà de
        la période réservée est facturée au tarif de la location en vigueur, prélevée sur la caution. Une prolongation n&apos;est possible qu&apos;avec l&apos;accord de Chez Léon, demandé avant la fin
        de la location en cours ; Chez Léon peut la refuser. Un vélo non restitué plus de 24 heures après la fin de la période réservée, sans accord de
        Chez Léon, est considéré comme perdu ou volé (article 6).
      </p>

      <H2>6. Responsabilité du locataire, dommages, perte et vol</H2>
      <p>
        Le locataire prend en charge le matériel en bon état de fonctionnement et le restitue dans le même état, hors usure normale. Toute réclamation sur
        l&apos;état du matériel doit être faite au retrait : Chez Léon ne peut être tenue responsable d&apos;une défaillance ultérieure. Le locataire l&apos;utilise avec
        soin, respecte le code de la route et reste responsable des dommages corporels et matériels qu&apos;il cause à l&apos;occasion de l&apos;utilisation du matériel
        (article 1242 du Code civil). Chez Léon ne peut être tenue responsable des dommages causés ou subis par le locataire pendant la location. L&apos;utilisation
        en compétition, ou pour une conduite analogue, est interdite. Un casque homologué est mis à disposition gratuitement : en cas de chute, le locataire
        doit le signaler à Chez Léon.
        Il s&apos;engage à attacher le vélo à un point fixe avec l&apos;antivol fourni dès qu&apos;il le laisse sans surveillance, y compris pendant une courte pause.
        Il signale sans délai toute panne ou tout incident.
      </p>
      <p>
        En cas de dommage, de perte ou de vol, Chez Léon retient sur la caution le coût de la remise en état sur facture, ou à défaut selon le barème
        forfaitaire suivant : chambre à air ou crevaison 15 € ; pneu 40 € ; antivol, casque ou accessoire perdu ou cassé 40 € ; sacoche perdue ou cassée
        selon sa valeur d&apos;achat ; vélo volé, perdu ou irréparable : valeur de remplacement du vélo. Si le préjudice dépasse la caution, Chez Léon peut
        réclamer le complément sur justificatifs. En cas de vol, le locataire prévient Chez Léon dans les 24 heures et dépose plainte sous 72 heures ; le
        vol d&apos;un vélo qui n&apos;était pas attaché à un point fixe avec l&apos;antivol fourni reste à la charge du locataire. Un constat de l&apos;état du matériel
        est établi à la restitution.
      </p>

      <H2>7. Annulation, modification et météo</H2>
      <p>
        Conformément à l&apos;article L221-28 du Code de la consommation, le droit de rétractation de 14 jours ne s&apos;applique pas aux prestations de loisirs
        fournies à une date déterminée. Chez Léon accorde cependant les facilités suivantes : annulation gratuite et remboursement intégral jusqu&apos;à 7 jours
        avant le début de la location ; entre 7 jours et 48 heures avant, remboursement de 50 % ; moins de 48 heures avant ou en cas de non-présentation,
        aucun remboursement. Une modification de dates est possible sans frais jusqu&apos;à 48 heures avant, dans la limite des disponibilités. Toute réservation est annulée,
        sans remboursement, si le locataire ne se présente pas dans les deux heures suivant l&apos;heure prévue sans avoir prévenu de son retard.
      </p>
      <p>
        Lorsque le locataire a choisi de payer un acompte, cet acompte n&apos;est pas remboursable en cas d&apos;annulation par le locataire, quelle qu&apos;en soit
        la date ; le solde n&apos;est alors pas dû. Une modification de dates reste possible dans les conditions ci-dessus, l&apos;acompte étant reporté sur la nouvelle date.
        L&apos;acompte est remboursé si Chez Léon annule la location ou en cas d&apos;alerte météo orange ou rouge, comme indiqué ci-dessous.
      </p>
      <p>
        La pluie ne donne pas droit à remboursement. En cas d&apos;alerte météo orange ou rouge de Météo-France sur le Cher ou l&apos;Indre-et-Loire le jour de la
        location, le locataire peut obtenir le report de sa réservation ou un remboursement, sur demande avant le retrait. Si Chez Léon doit annuler pour une
        raison qui lui est propre (vélo indisponible, panne, sécurité), le locataire est intégralement remboursé.
      </p>

      <H2>8. Assurance</H2>
      <p>
        Chez Léon [À COMPLÉTER : indiquer l&apos;assurance de responsabilité civile professionnelle souscrite et son assureur]. Le prix de la location
        n&apos;inclut pas d&apos;assurance contre le vol ou la casse du vélo : la caution et le barème de l&apos;article 6 s&apos;appliquent. Le locataire reste libre de
        souscrire une assurance complémentaire.
      </p>

      <H2>9. Données personnelles</H2>
      <p>Voir notre <a className="underline" href="/confidentialite">politique de confidentialité</a>.</p>

      <H2>10. Droit applicable et litiges</H2>
      <p>
        Droit français. En cas de litige, le locataire contacte d&apos;abord Chez Léon par écrit à chezleonlocationvelos@gmail.com. À défaut de solution amiable,
        les parties s&apos;engagent d&apos;abord à rechercher une solution amiable, notamment par conciliation, avant toute action en justice. Le locataire consommateur peut
        aussi recourir gratuitement au médiateur de la consommation : [À COMPLÉTER : nom et coordonnées du médiateur].
      </p>
    </LegalPage>
  );
}
