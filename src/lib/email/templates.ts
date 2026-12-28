/** Gabarits d'emails (purs, testables). Tout texte variable est échappé. */
import { euros } from "@/lib/format";

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

type Base = { firstName: string; number: string; accommodation: string; startLabel: string; endLabel: string; link: string;
  /** Boutique Chez Léon : retrait au comptoir (adresse et horaires), pas de code d'accès. */
  counter?: { address?: string | null; hours?: string | null };
  /** Formule « hébergeur présent » : les vélos sont remis et repris en main propre par l'hébergeur, sans code d'accès. */
  hosted?: boolean };

const pickupHtml = (c: NonNullable<Base["counter"]>) =>
  `<p style="background:#F4EBDB;border-radius:3px;padding:12px 16px;margin:16px 0"><strong>Retrait et retour à la boutique</strong>${c.address ? `<br>${esc(c.address)}` : ""}${c.hours ? `<br>Horaires : ${esc(c.hours)}` : ""}<br>Présentez simplement votre numéro de réservation.</p>`;
const pickupText = (c: NonNullable<Base["counter"]>) =>
  `Retrait et retour à la boutique${c.address ? ` : ${c.address}` : ""}${c.hours ? ` (horaires : ${c.hours})` : ""}. Présentez votre numéro de réservation.`;
export type ConfirmationData = Base & { gift?: { recipient: string; link: string }; tip?: string; lines: { label: string; qty: number; totalCents: number }[]; totalCents: number; depositCents: number;
  /** Acompte payé en ligne (boutique) : le reste est à régler au retrait. */
  advanceCents?: number | null;
  /** Réservation par téléphone : rien n'est payé en ligne, tout se règle à la boutique au retrait. */
  atShop?: boolean };

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://bike.chezleonlocation.com";

/** Charte Chez Léon (site chezleonlocation.com) : fond clair, bandeau vert sauge, beige, vert foncé. */
const wrap = (title: string, body: string) =>
  `<!doctype html><html lang="fr"><body style="margin:0;background:#F9F9F9;font-family:Roboto,Arial,sans-serif;color:#2F3D19">
<div style="max-width:560px;margin:0 auto;padding:16px">
<div style="background:#809758;border-radius:3px 3px 0 0;padding:16px 24px;text-align:left">
<img src="${BASE_URL}/logo.png" alt="Chez Léon" width="64" height="64" style="display:block;border:0;width:64px;height:64px">
</div>
<div style="background:#ffffff;border:1px solid #D5DCC8;border-top:0;border-radius:0 0 3px 3px;padding:24px;line-height:1.5;font-size:15px">
<h1 style="margin:0 0 16px;color:#809758;font-size:24px;line-height:1.25;font-family:'Amatic SC','Trebuchet MS',Arial,sans-serif">${esc(title)}</h1>${body}
<p style="font-size:12px;color:#809758;margin:24px 0 0;border-top:1px solid #D5DCC8;padding-top:12px">Chez Léon, location de vélos en Touraine<br>chezleonlocationvelos@gmail.com · 06 44 80 71 89</p>
</div></div></body></html>`;

const button = (href: string, label: string) =>
  `<p style="margin:20px 0"><a href="${esc(href)}" style="display:inline-block;background:#EAD6B5;color:#3F4F25;border:1px solid #C9B58F;padding:14px 24px;border-radius:3px;text-decoration:none;font-weight:bold;font-family:Lato,Arial,sans-serif">${esc(label)}</a></p>`;

/** Lignes de total : « Total payé », ou total + acompte + reste à régler quand le client a choisi l'acompte. */
const totalRowsHtml = (total: number, advance: number | null | undefined, f: (c: number) => string, en = false) =>
  advance
    ? `<tr><td><strong>Total</strong></td><td style="text-align:right"><strong>${f(total)}</strong></td></tr><tr><td>${en ? "Deposit paid" : "Acompte payé"}</td><td style="text-align:right">${f(advance)}</td></tr><tr><td><strong>${en ? "Left to pay at the shop" : "Reste à régler à la boutique"}</strong></td><td style="text-align:right"><strong>${f(total - advance)}</strong></td></tr>`
    : `<tr><td><strong>${en ? "Total paid" : "Total payé"}</strong></td><td style="text-align:right"><strong>${f(total)}</strong></td></tr>`;
const totalText = (total: number, advance: number | null | undefined, f: (c: number) => string, en = false) =>
  advance
    ? (en ? `Total: ${f(total)} · deposit paid: ${f(advance)} · left to pay at the shop on pick-up: ${f(total - advance)}` : `Total : ${f(total)} · acompte payé : ${f(advance)} · reste à régler à la boutique au retrait : ${f(total - advance)}`)
    : (en ? `Total paid: ${f(total)}` : `Total payé : ${f(total)}`);

export function confirmationEmail(d: ConfirmationData) {
  const rows = d.lines.map((l) => `<tr><td>${l.qty} × ${esc(l.label)}</td><td style="text-align:right">${euros(l.totalCents)}</td></tr>`).join("");
  const html = wrap(d.counter ? "C'est noté, la balade se prépare !" : `Réservation ${d.number} confirmée`,
    `<p>${d.counter
      ? `Bonjour ${esc(d.firstName)}, merci ! ${d.atShop ? "C'est noté" : "Votre paiement est bien reçu"} : vos vélos sont mis de côté et vous attendent à la boutique. Pensez à la gourde et à la crème solaire, on s'occupe du reste.`
      : `Bonjour ${esc(d.firstName)}, bienvenue chez Léon ! Votre paiement est bien reçu et votre séjour à <strong>${esc(d.accommodation)}</strong> se prépare.`}</p>
     ${d.gift ? `<p style="background:#F4EBDB;border-radius:3px;padding:12px 16px;margin:16px 0"><strong>C'est un cadeau !</strong><br>La carte cadeau pour ${esc(d.gift.recipient)} est prête à imprimer, à glisser sous le sapin.</p>${button(d.gift.link, "Imprimer la carte cadeau")}` : ""}
     ${d.tip ? `<p style="background:#F4EBDB;border-radius:3px;padding:12px 16px;margin:16px 0"><strong>Le conseil de Léon</strong><br>${esc(d.tip)}</p>` : ""}
     <p><strong>${esc(d.accommodation)}</strong><br>Du ${esc(d.startLabel)}<br>Au ${esc(d.endLabel)}</p>
     <table style="width:100%;border-collapse:collapse">${rows}${d.atShop ? `<tr><td><strong>À régler à la boutique au retrait</strong></td><td style="text-align:right"><strong>${euros(d.totalCents)}</strong></td></tr>` : totalRowsHtml(d.totalCents, d.advanceCents, euros)}</table>
     ${d.counter ? pickupHtml(d.counter) : ""}
     ${d.atShop ? "" : `<p><strong>Caution : ${euros(d.depositCents)}</strong> (empreinte bancaire, rien n'est débité). Vous l'autoriserez depuis votre page de réservation dans les 24 h précédant le retrait${d.counter ? " : le retrait à la boutique sera plus rapide." : " : "}${!d.counter ? (d.hosted ? "c'est la condition pour que votre hébergeur vous remette les vélos." : "c'est elle qui débloque votre code d'accès.") : ""}</p>`}
     ${button(d.link, "Ouvrir ma réservation")}`);
  const text = `${d.counter ? `C'est noté, la balade se prépare ! (réservation ${d.number})\nMerci ${d.firstName}, vos vélos sont mis de côté et vous attendent à la boutique.` : `Réservation ${d.number} confirmée.\nBienvenue chez Léon, ${d.firstName} !`}${d.tip ? `\nLe conseil de Léon : ${d.tip}` : ""}\n${d.accommodation}\nDu ${d.startLabel}\nAu ${d.endLabel}\n${d.atShop ? `À régler à la boutique au retrait : ${euros(d.totalCents)}` : totalText(d.totalCents, d.advanceCents, euros)}\n${d.gift ? `Carte cadeau pour ${d.gift.recipient}, à imprimer : ${d.gift.link}\n` : ""}${d.counter ? `${pickupText(d.counter)}\n` : ""}${d.atShop ? "" : `Caution : ${euros(d.depositCents)} (empreinte bancaire, rien n'est débité), à autoriser dans les 24 h avant le retrait.\n`}Ma réservation : ${d.link}`;
  return { subject: d.counter ? `C'est noté : votre balade Chez Léon est réservée (${d.number})` : `Votre réservation ${d.number} est confirmée`, html, text };
}

export function depositReminderEmail(d: Base & { depositCents: number }) {
  const html = wrap(d.counter ? "Bientôt la balade !" : "Autorisez votre caution pour retirer votre vélo",
    `<p>${d.counter
      ? `Bonjour ${esc(d.firstName)}, on a hâte de vous accueillir (${esc(d.startLabel)}) ! Une idée pour la journée : un pique-nique au bord du Cher, puis les jardins de Villandry à quelques kilomètres par la Loire à Vélo.`
      : `Bonjour ${esc(d.firstName)}, votre location ${esc(d.number)} commence bientôt (${esc(d.startLabel)}, ${esc(d.accommodation)}).`}</p>
     <p>${d.counter ? "Pour un retrait rapide à la boutique" : d.hosted ? "Pour que votre hébergeur vous remette les vélos" : "Pour recevoir votre code d'accès"}, autorisez la caution de <strong>${euros(d.depositCents)}</strong> : c'est une empreinte bancaire, rien n'est débité, et elle est libérée à la restitution du matériel en bon état.</p>
     ${d.counter ? pickupHtml(d.counter) : ""}
     ${button(d.link, "Autoriser la caution")}`);
  const text = `Votre location ${d.number} commence bientôt (${d.startLabel}, ${d.accommodation}).\nAutorisez la caution de ${euros(d.depositCents)} (empreinte bancaire, rien n'est débité) ${d.counter ? "pour un retrait rapide à la boutique" : d.hosted ? "pour que votre hébergeur vous remette les vélos" : "pour recevoir votre code d'accès"} :\n${d.link}${d.counter ? `\n${pickupText(d.counter)}` : ""}`;
  return { subject: d.counter ? `Bientôt la balade ! Un dernier détail avant de partir (${d.number})` : `Demain : autorisez votre caution (${d.number})`, html, text };
}

export type OwnerNewReservationData = Base & {
  customerName: string; customerEmail: string; customerPhone: string;
  lines: { label: string; qty: number; totalCents: number }[]; totalCents: number; depositCents: number; adminLink: string; advanceCents?: number | null;
};

/** Alerte envoyée au gérant à chaque nouvelle réservation payée. */
export function ownerNewReservationEmail(d: OwnerNewReservationData) {
  const rows = d.lines.map((l) => `<tr><td>${l.qty} × ${esc(l.label)}</td><td style="text-align:right">${euros(l.totalCents)}</td></tr>`).join("");
  const html = wrap(`Nouvelle réservation ${d.number}`,
    `<p><strong>${esc(d.customerName)}</strong><br>${esc(d.customerEmail)}<br>${esc(d.customerPhone)}</p>
     <p><strong>${esc(d.accommodation)}</strong><br>Du ${esc(d.startLabel)}<br>Au ${esc(d.endLabel)}</p>
     <table style="width:100%;border-collapse:collapse">${rows}${totalRowsHtml(d.totalCents, d.advanceCents, euros)}</table>
     <p>Caution à autoriser par le client : ${euros(d.depositCents)}</p>
     ${button(d.adminLink, "Voir dans l'administration")}`);
  const text = `Nouvelle réservation ${d.number}.\n${d.customerName} · ${d.customerEmail} · ${d.customerPhone}\n${d.accommodation}\nDu ${d.startLabel}\nAu ${d.endLabel}\n${totalText(d.totalCents, d.advanceCents, euros)}\nCaution : ${euros(d.depositCents)}\nAdministration : ${d.adminLink}`;
  return { subject: `Nouvelle réservation ${d.number} : ${d.accommodation}`, html, text };
}

export function reviewRequestEmail(d: { firstName: string; accommodation: string; number: string; link: string; googleUrl?: string }) {
  if (d.googleUrl) {
    // Boutique Chez Léon : on invite directement à laisser un avis sur la fiche Google.
    const html = wrap("Alors, cette balade ?",
      `<p>Bonjour ${esc(d.firstName)}, merci d'avoir partagé cette journée avec Chez Léon !</p>
       <p>Un fou rire en tandem, un arrêt pique-nique, une arrivée à Villandry ? Racontez-la en quelques mots sur Google : c'est ce qui aide le plus notre boutique familiale, et les prochains à se lancer. Cela prend une minute.</p>
       ${button(d.googleUrl, "Raconter ma balade sur Google")}
       <p style="font-size:13px;color:#809758">Un souci pendant votre location ? Répondez simplement à ce mail ou appelez le 06 44 80 71 89 : on veut le savoir.</p>`);
    const text = `Bonjour ${d.firstName}, merci d'avoir partagé cette journée avec Chez Léon !\nRacontez votre balade en quelques mots sur Google, c'est ce qui aide le plus notre boutique familiale (une minute) : ${d.googleUrl}\nUn souci ? Répondez à ce mail ou appelez le 06 44 80 71 89.`;
    return { subject: `Alors, cette balade ? (${d.number})`, html, text };
  }
  const html = wrap("Comment s'est passée votre sortie ?",
    `<p>Bonjour ${esc(d.firstName)}, merci d'avoir roulé avec Chez Léon depuis ${esc(d.accommodation)} !</p>
     <p>Votre avis nous aide à nous améliorer et guide les prochains voyageurs. Une note et, si vous le souhaitez, quelques mots : cela prend une minute.</p>
     ${button(d.link, "Donner mon avis")}
     <p style="font-size:13px;color:#809758">Tous les avis sont publiés, bons ou moins bons, sauf s'ils sont hors sujet ou injurieux.</p>`);
  const text = `Bonjour ${d.firstName}, merci d'avoir roulé avec Chez Léon depuis ${d.accommodation} !\nDonnez votre avis (une minute) : ${d.link}`;
  return { subject: `Votre avis sur votre sortie à vélo (${d.number})`, html, text };
}

export function ownerReturnEmail(d: { number: string; accommodation: string; customerName: string; customerPhone: string; bikePhotos: number; attestedLabel: string; adminLink: string }) {
  const html = wrap(`Retour déclaré : ${d.number}`,
    `<p><strong>${esc(d.customerName)}</strong> (${esc(d.customerPhone)}) a déclaré avoir rendu ses vélos à <strong>${esc(d.accommodation)}</strong>.</p>
     <p>${d.bikePhotos} photo(s) de vélo + 1 photo de la boîte à clés, prises en direct. Attestation cochée le ${esc(d.attestedLabel)} : « J'ai cadenassé le vélo et remis la clé dans la boîte ».</p>
     <p>À faire : contrôler les photos, vérifier les vélos sur place, puis clôturer la location (libération de la caution).</p>
     ${button(d.adminLink, "Voir les photos et clôturer")}`);
  const text = `Retour déclaré : ${d.number}\n${d.customerName} (${d.customerPhone}) · ${d.accommodation}\n${d.bikePhotos} photo(s) de vélo + boîte à clés. Attestation cochée le ${d.attestedLabel}.\nContrôler et clôturer : ${d.adminLink}`;
  return { subject: `Retour déclaré ${d.number} : ${d.accommodation}`, html, text };
}

export type GiftCardEmailData = { buyerFirstName: string; recipient: string; amountCents: number; code: string; expiresLabel: string; link: string };

/** Carte cadeau (montant) : envoyée à l'acheteur, avec le lien de la carte à imprimer. */
export function giftCardEmail(d: GiftCardEmailData) {
  const html = wrap("Votre carte cadeau est prête !",
    `<p>Bonjour ${esc(d.buyerFirstName)}, merci ! Snookie a (presque) fini l'emballage : la carte cadeau pour <strong>${esc(d.recipient)}</strong> vous attend.</p>
     <p style="background:#F4EBDB;border-radius:3px;padding:16px;margin:16px 0;text-align:center"><span style="font-size:13px;text-transform:uppercase;letter-spacing:1px">Carte cadeau de ${euros(d.amountCents)}</span><br><strong style="font-size:24px;letter-spacing:2px">${esc(d.code)}</strong><br><span style="font-size:13px">Valable jusqu'au ${esc(d.expiresLabel)}</span></p>
     <p>Imprimez-la et glissez-la sous le sapin. ${esc(d.recipient)} n'aura qu'à réserver ses vélos sur notre site et saisir ce code au moment de réserver. Si la balade coûte moins cher, le reste est gardé pour la prochaine fois.</p>
     ${button(d.link, "Voir et imprimer la carte")}`);
  const text = `Votre carte cadeau est prête !\nBonjour ${d.buyerFirstName}, la carte cadeau de ${euros(d.amountCents)} pour ${d.recipient} vous attend.\nCode : ${d.code} (valable jusqu'au ${d.expiresLabel})\nÀ imprimer ici : ${d.link}\nIl suffit de saisir ce code au moment de réserver. Si la balade coûte moins cher, le reste est gardé.`;
  return { subject: `Votre carte cadeau Chez Léon pour ${d.recipient}`, html, text };
}

export function ownerGiftCardEmail(d: GiftCardEmailData & { buyerName: string; buyerEmail: string; priceCents: number; promo: string | null }) {
  const html = wrap(`Carte cadeau vendue : ${euros(d.amountCents)}`,
    `<p><strong>${esc(d.buyerName)}</strong> (${esc(d.buyerEmail)}) offre ${euros(d.amountCents)} à ${esc(d.recipient)}.</p>
     <p>Payé : ${euros(d.priceCents)}${d.promo ? ` (code ${esc(d.promo)})` : ""}<br>Code : <strong>${esc(d.code)}</strong><br>Valable jusqu'au ${esc(d.expiresLabel)}</p>`);
  const text = `Carte cadeau vendue : ${euros(d.amountCents)} pour ${d.recipient}, par ${d.buyerName} (${d.buyerEmail}). Payé ${euros(d.priceCents)}${d.promo ? ` (code ${d.promo})` : ""}. Code ${d.code}, valable jusqu'au ${d.expiresLabel}.`;
  return { subject: `Carte cadeau vendue : ${euros(d.amountCents)} pour ${d.recipient}`, html, text };
}

/* ---------- Version anglaise (boutique Chez Léon, client ayant réservé en anglais) ---------- */

const eurosEn = (cents: number) =>
  (cents / 100).toLocaleString("en-GB", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 === 0 ? 0 : 2 });

const wrapEn = (title: string, body: string) =>
  wrap(title, body).replace('<html lang="fr">', '<html lang="en">').replace("Chez Léon, location de vélos en Touraine", "Chez Léon, bike rental in the Loire Valley").replace("06 44 80 71 89", "+33 6 44 80 71 89");

const pickupHtmlEn = (c: NonNullable<Base["counter"]>) =>
  `<p style="background:#F4EBDB;border-radius:3px;padding:12px 16px;margin:16px 0"><strong>Pick-up and return at the shop</strong>${c.address ? `<br>${esc(c.address)}` : ""}<br>Just give your booking number.</p>`;
const pickupTextEn = (c: NonNullable<Base["counter"]>) =>
  `Pick-up and return at the shop${c.address ? `: ${c.address}` : ""}. Just give your booking number.`;

export function confirmationEmailEn(d: ConfirmationData) {
  const rows = d.lines.map((l) => `<tr><td>${l.qty} × ${esc(l.label)}</td><td style="text-align:right">${eurosEn(l.totalCents)}</td></tr>`).join("");
  const html = wrapEn("All booked, your ride is on its way!",
    `<p>Hello ${esc(d.firstName)}, thank you! We've received your payment: your bikes are set aside and waiting for you at the shop. Bring a water bottle and some sun cream, we'll take care of the rest.</p>
     ${d.gift ? `<p style="background:#F4EBDB;border-radius:3px;padding:12px 16px;margin:16px 0"><strong>It's a gift!</strong><br>The gift card for ${esc(d.gift.recipient)} is ready to print and pop under the tree.</p>${button(d.gift.link, "Print the gift card")}` : ""}
     <p><strong>${esc(d.accommodation)}</strong><br>From ${esc(d.startLabel)}<br>To ${esc(d.endLabel)}</p>
     <table style="width:100%;border-collapse:collapse">${rows}${totalRowsHtml(d.totalCents, d.advanceCents, eurosEn, true)}</table>
     ${d.counter ? pickupHtmlEn(d.counter) : ""}
     <p><strong>Deposit: ${eurosEn(d.depositCents)}</strong> (a card pre-authorisation, nothing is charged). You can authorise it from your booking page in the 24 hours before pick-up: it makes pick-up at the shop quicker.</p>
     ${button(d.link, "Open my booking")}`);
  const text = `All booked, your ride is on its way! (booking ${d.number})\nThank you ${d.firstName}, your bikes are set aside and waiting for you at the shop.\n${d.accommodation}\nFrom ${d.startLabel}\nTo ${d.endLabel}\n${totalText(d.totalCents, d.advanceCents, eurosEn, true)}\n${d.gift ? `Gift card for ${d.gift.recipient}, to print: ${d.gift.link}\n` : ""}${d.counter ? `${pickupTextEn(d.counter)}\n` : ""}Deposit: ${eurosEn(d.depositCents)} (card pre-authorisation, nothing is charged), to authorise in the 24 hours before pick-up.\nMy booking: ${d.link}`;
  return { subject: `All booked: your Chez Léon bike ride is confirmed (${d.number})`, html, text };
}

export function depositReminderEmailEn(d: Base & { depositCents: number }) {
  const html = wrapEn("Your ride is coming up!",
    `<p>Hello ${esc(d.firstName)}, we can't wait to welcome you (${esc(d.startLabel)})! An idea for the day: a picnic by the Cher, then the gardens of Villandry, just a few kilometres away on the Loire à Vélo trail.</p>
     <p>For a quick pick-up at the shop, please authorise the <strong>${eurosEn(d.depositCents)}</strong> deposit: it's a card pre-authorisation, nothing is charged, and it's released when the equipment comes back in good condition.</p>
     ${d.counter ? pickupHtmlEn(d.counter) : ""}
     ${button(d.link, "Authorise the deposit")}`);
  const text = `Your booking ${d.number} starts soon (${d.startLabel}).\nFor a quick pick-up at the shop, authorise the ${eurosEn(d.depositCents)} deposit (card pre-authorisation, nothing is charged):\n${d.link}${d.counter ? `\n${pickupTextEn(d.counter)}` : ""}`;
  return { subject: `Your ride is coming up! One last thing before you go (${d.number})`, html, text };
}

export function reviewRequestEmailEn(d: { firstName: string; number: string; googleUrl: string }) {
  const html = wrapEn("So, how was the ride?",
    `<p>Hello ${esc(d.firstName)}, thank you for spending the day with Chez Léon!</p>
     <p>A giggle on the tandem, a picnic stop, arriving at Villandry? Tell us about it in a few words on Google: it's what helps our family shop the most, and the next riders too. It takes a minute.</p>
     ${button(d.googleUrl, "Review my ride on Google")}
     <p style="font-size:13px;color:#809758">Something wrong during your rental? Just reply to this email or call +33 6 44 80 71 89: we want to know.</p>`);
  const text = `Hello ${d.firstName}, thank you for spending the day with Chez Léon!\nTell us about your ride in a few words on Google, it's what helps our family shop the most (one minute): ${d.googleUrl}\nAny problem? Reply to this email or call +33 6 44 80 71 89.`;
  return { subject: `So, how was the ride? (${d.number})`, html, text };
}

export function giftCardEmailEn(d: GiftCardEmailData) {
  const html = wrapEn("Your gift card is ready!",
    `<p>Hello ${esc(d.buyerFirstName)}, thank you! Snookie has (almost) finished the wrapping: the gift card for <strong>${esc(d.recipient)}</strong> is waiting for you.</p>
     <p style="background:#F4EBDB;border-radius:3px;padding:16px;margin:16px 0;text-align:center"><span style="font-size:13px;text-transform:uppercase;letter-spacing:1px">${eurosEn(d.amountCents)} gift card</span><br><strong style="font-size:24px;letter-spacing:2px">${esc(d.code)}</strong><br><span style="font-size:13px">Valid until ${esc(d.expiresLabel)}</span></p>
     <p>Print it and pop it under the tree. ${esc(d.recipient)} just needs to book their bikes on our website and enter this code when booking. If the ride costs less, the balance is kept for next time.</p>
     ${button(d.link, "View and print the card")}`);
  const text = `Your gift card is ready!\nHello ${d.buyerFirstName}, the ${eurosEn(d.amountCents)} gift card for ${d.recipient} is waiting for you.\nCode: ${d.code} (valid until ${d.expiresLabel})\nPrint it here: ${d.link}\nJust enter this code when booking. If the ride costs less, the balance is kept.`;
  return { subject: `Your Chez Léon gift card for ${d.recipient}`, html, text };
}

/** Réservation prise par téléphone : le client reçoit le lien pour payer (acompte ou totalité). */
export function paymentLinkEmail(d: Base & { totalCents: number; advanceCents: number | null; untilLabel: string }) {
  const html = wrap("Vos vélos vous attendent !",
    `<p>Bonjour ${esc(d.firstName)}, merci pour votre appel ! Vos vélos sont mis de côté jusqu'au <strong>${esc(d.untilLabel)}</strong>.</p>
     <p><strong>${esc(d.accommodation)}</strong><br>Du ${esc(d.startLabel)}<br>Au ${esc(d.endLabel)}</p>
     <p>Pour confirmer, ${d.advanceCents ? `réglez <strong>${euros(d.advanceCents)} seulement</strong> aujourd'hui (acompte de 30 %, le reste à la boutique), ou la totalité, ${euros(d.totalCents)}` : `réglez ${euros(d.totalCents)}`}, en quelques clics par carte.</p>
     ${d.counter ? pickupHtml(d.counter) : ""}
     ${button(d.link, "Confirmer ma réservation")}`);
  const text = `Vos vélos vous attendent ! (réservation ${d.number})\nBonjour ${d.firstName}, vos vélos sont mis de côté jusqu'au ${d.untilLabel}.\n${d.accommodation}\nDu ${d.startLabel}\nAu ${d.endLabel}\n${d.advanceCents ? `Confirmez dès ${euros(d.advanceCents)} aujourd'hui (acompte de 30 %), ou réglez la totalité (${euros(d.totalCents)}) :` : `Confirmez en réglant ${euros(d.totalCents)} :`}\n${d.link}`;
  return { subject: `Vos vélos vous attendent : confirmez votre balade (${d.number})`, html, text };
}
