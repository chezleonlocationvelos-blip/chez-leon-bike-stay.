import type { Locale } from "./index";
import { ACCESSORY_MOMENTS, BIKE_MOMENTS, SIZE_GUIDE } from "@/lib/booking/experience";

/** Noms anglais des vélos et accessoires (la base garde les noms français). */
const BIKE_LABELS_EN: Record<string, string> = {
  classic: "Classic bike", electric: "E-bike", tandem: "Tandem", kids: "Kids' bike",
};
const ACCESSORY_LABELS_EN: Record<string, string> = {
  baby_seat: "Baby seat", backpack_pannier: "Backpack pannier", child_trailer: "Child trailer",
  girafe: "Girafe (trailer bike)", helmet: "Helmet", lock: "Lock", pannier: "Pannier",
  pannier_pair: "Pair of panniers", phone_holder: "Phone holder", picnic_bag: "Insulated picnic bag",
};
const BIKE_MOMENTS_EN: Record<string, string> = {
  classic: "To potter along the Cher and stop wherever you like",
  electric: "To go further without wearing out your legs",
  tandem: "To pedal together and laugh all the way",
  kids: "So the children can ride right beside you",
};
const ACCESSORY_MOMENTS_EN: Record<string, string> = {
  pannier: "To carry the picnic and the snacks",
  pannier_pair: "One on each side of the rack, to travel light",
  phone_holder: "Your route in sight, on the handlebars",
  child_trailer: "So the little ones can come along",
  baby_seat: "Baby sits right behind you",
  girafe: "Your child pedals while attached to your bike, safely",
  backpack_pannier: "A pannier that doubles as a backpack",
  picnic_bag: "The picnic neatly packed, ready to unwrap",
};
const SIZE_GUIDE_EN: Record<string, string> = {
  XS: "under 1.50 m",
  S: "1.50 m to 1.66 m",
  M: "1.66 m to 1.78 m",
  L: "1.78 m to 1.90 m",
  "S/M": "1.50 m to 1.78 m",
  "L/XL": "1.78 m and over",
  "S à XL": "everyone from 1.50 m to 1.95 m · 100 km range",
  "20 pouces": "children aged about 6 to 9",
  "24 pouces": "children aged about 9 to 12",
};
const SIZE_NAMES_EN: Record<string, string> = { "S à XL": "S to XL", "20 pouces": "20 inch", "24 pouces": "24 inch" };

export const bikeLabel = (code: string, fr: string, l: Locale) => (l === "en" ? BIKE_LABELS_EN[code] ?? fr : fr);
export const accessoryLabel = (code: string, fr: string, l: Locale) => (l === "en" ? ACCESSORY_LABELS_EN[code] ?? fr : fr);
export const bikeMoment = (code: string, l: Locale) => (l === "en" ? BIKE_MOMENTS_EN[code] : BIKE_MOMENTS[code]);
export const accessoryMoment = (code: string, l: Locale) => (l === "en" ? ACCESSORY_MOMENTS_EN[code] : ACCESSORY_MOMENTS[code]);
export const sizeGuide = (size: string, l: Locale) => (l === "en" ? SIZE_GUIDE_EN[size] : SIZE_GUIDE[size]);
/** Nom affiché d'une taille : « 20 pouces » → « 20 inch » en anglais. */
export const sizeName = (size: string, l: Locale) => (l === "en" ? SIZE_NAMES_EN[size] ?? size : size);
