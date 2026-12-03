/** Textes « balade à partager » affichés pendant la réservation (boutique Chez Léon). */

/** Une phrase par type de vélo : le moment qu'il permet de vivre. */
export const BIKE_MOMENTS: Record<string, string> = {
  classic: "Pour flâner au bord du Cher et s'arrêter où l'on veut",
  electric: "Pour aller plus loin sans y laisser les jambes",
  tandem: "Pour pédaler à deux et rire tout le long",
  kids: "Pour que les enfants roulent à côté de vous",
};

/** Accessoires : à quoi ils servent pendant la balade. */
export const ACCESSORY_MOMENTS: Record<string, string> = {
  pannier: "Pour emporter le pique-nique et le goûter",
  pannier_pair: "Une de chaque côté du porte-bagages, pour voyager léger",
  phone_holder: "L'itinéraire sous les yeux, au guidon",
  child_trailer: "Pour que les plus petits soient du voyage",
  baby_seat: "Bébé installé juste derrière vous",
  girafe: "L'enfant pédale accroché à votre vélo, en sécurité",
  backpack_pannier: "Une sacoche qui se porte aussi en sac à dos",
  picnic_bag: "Le pique-nique bien rangé, prêt à déballer",
};

/** Guide des tailles (indicatif) : taille du cadre → taille de la personne. */
export const SIZE_GUIDE: Record<string, string> = {
  XS: "moins de 1,50 m",
  S: "de 1,50 m à 1,66 m",
  M: "de 1,66 m à 1,78 m",
  L: "de 1,78 m à 1,90 m",
  "S/M": "de 1,50 m à 1,78 m",
  "L/XL": "1,78 m et plus",
  "S à XL": "tout le monde, de 1,50 m à 1,95 m · 100 km d'autonomie",
  "20 pouces": "les enfants d'environ 6 à 9 ans",
  "24 pouces": "les enfants d'environ 9 à 12 ans",
};
