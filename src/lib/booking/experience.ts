/** Textes « balade à partager » affichés pendant la réservation (boutique Chez Léon). */

/** Une phrase par type de vélo : le moment qu'il permet de vivre. */
export const BIKE_MOMENTS: Record<string, string> = {
  classic: "Pour flâner au bord du Cher et s'arrêter où l'on veut",
  electric: "Pour aller plus loin sans y laisser les jambes",
  tandem: "Pour pédaler à deux et rire tout le long",
};

/** Accessoires : à quoi ils servent pendant la balade. */
export const ACCESSORY_MOMENTS: Record<string, string> = {
  pannier: "Pour emporter le pique-nique et le goûter",
  phone_holder: "L'itinéraire sous les yeux, au guidon",
  child_trailer: "Pour que les plus petits soient du voyage",
  baby_seat: "Bébé installé juste derrière vous",
  girafe: "L'enfant pédale accroché à votre vélo, en sécurité",
};

/** Guide des tailles (indicatif) : taille du cadre → taille de la personne. */
export const SIZE_GUIDE: Record<string, string> = {
  S: "de 1,55 m à 1,68 m",
  M: "de 1,68 m à 1,80 m",
  L: "de 1,80 m à 1,95 m",
  "S/M": "de 1,55 m à 1,75 m",
  "L/XL": "de 1,75 m à 1,95 m",
};
