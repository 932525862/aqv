export type Lang = "uz" | "ru" | "en";
export type CatId = "steak" | "roast" | "stew" | "mince" | "fillet" | "leg" | "wing" | "mix" | "duck";
export type AnimalId = "beef" | "chicken" | "duck";

export const CONTACT = {
  instagram: { handle: "@aqvo_jiz", url: "https://www.instagram.com/aqvo_jiz/" },
  // Add phone numbers / Telegram here when the client provides them — every block that uses them hides itself while empty.
  phones: [] as string[],
  telegram: null as null | { handle: string; url: string },
};

/**
 * The 14 cuts from the client's butchery chart. Numbers and names match the chart.
 * `poly` / `pin` are in the coordinates of /public/cow.webp (1021×679).
 */
export type Cut = { id: string; cat: CatId; w: number; h: number; poly?: string; pin?: [number, number]; price?: number };
export type Region = { id: string; poly: string; pin: [number, number] };

export const CUTS: Cut[] = [
  { id: "41", cat: "roast", w: 871, h: 590, poly: "-20,30 200,40 205,190 -20,200", pin: [95, 120] },
  { id: "45", cat: "roast", w: 900, h: 406, poly: "200,40 340,40 340,175 205,190", pin: [270, 110] },
  { id: "44", cat: "stew", w: 900, h: 457, poly: "-20,200 205,190 200,335 -20,345", pin: [95, 265] },
  { id: "42", cat: "roast", w: 758, h: 526, poly: "205,190 285,185 290,330 200,335", pin: [245, 260] },
  { id: "60", cat: "stew", w: 827, h: 527, poly: "-20,345 200,335 245,470 250,575 -20,575", pin: [120, 455] },
  { id: "46", cat: "steak", w: 900, h: 353, poly: "340,0 565,0 565,130 340,140", pin: [450, 85] },
  { id: "31", cat: "steak", w: 900, h: 369, poly: "340,140 565,130 565,195 340,205", pin: [450, 168] },
  { id: "67", cat: "steak", w: 884, h: 505, poly: "565,0 735,0 735,170 565,190", pin: [650, 95] },
  { id: "62", cat: "steak", w: 900, h: 356, poly: "285,205 340,205 460,198 462,460 285,460 290,330 285,185", pin: [380, 320] },
  { id: "11", cat: "mince", w: 381, h: 276, poly: "460,198 565,195 600,190 610,440 462,460", pin: [530, 320] },
  { id: "63", cat: "stew", w: 900, h: 578, poly: "735,0 860,0 865,330 770,335 760,170 735,170", pin: [820, 250] },
  { id: "64", cat: "stew", w: 807, h: 419, poly: "735,40 805,40 815,175 740,175", pin: [775, 110] },
  { id: "65", cat: "stew", w: 900, h: 385, poly: "600,190 735,170 760,170 770,335 612,350", pin: [690, 265] },
  { id: "61", cat: "stew", w: 900, h: 504, poly: "612,350 770,335 830,420 750,490 610,480", pin: [700, 415] },
];
// the fore shank uses the same cut (60) — drawn as a second region on the cow
export const EXTRA_REGIONS: Region[] = [{ id: "60", poly: "555,480 750,480 730,580 555,580", pin: [640, 530] }];

export const CATS: CatId[] = ["steak", "roast", "stew", "mince"];

/* ---------------- poultry (prices in so'm per kg, from the client's price list) ----------------
 * Photos supplied by the client, cut out from black backgrounds (see /home/claude/poultry/cut.py).
 */
export const CHICKEN_CUTS: Cut[] = [
  { id: "T1", cat: "fillet", w: 609, h: 718, price: 32000 },
  { id: "T2", cat: "leg", w: 900, h: 508, price: 30000 },
  { id: "T3", cat: "leg", w: 642, h: 743, price: 34000 },
  { id: "T4", cat: "mix", w: 900, h: 632, price: 22500 },
  { id: "T5", cat: "wing", w: 900, h: 316, price: 30000 },
  { id: "T6", cat: "wing", w: 900, h: 369, price: 29500 },
  { id: "T7", cat: "leg", w: 900, h: 392, price: 42000 },
];
export const DUCK_CUTS: Cut[] = [
  { id: "O1", cat: "duck", w: 818, h: 683, price: 30500 },
  { id: "O2", cat: "duck", w: 900, h: 596, price: 33500 },
];

/* ---------------- extra catalogue products (packaged photos) ----------------
 * They only appear in the catalogue rows / order form — not in the animal's butchery-chart animation.
 * Prices are left empty until the client provides them ("agreed with the manager" is shown meanwhile).
 */
export const EXTRA_BEEF: Cut[] = [
  { id: "M1", cat: "mince", w: 900, h: 644 },
  { id: "M2", cat: "stew", w: 600, h: 900 },
  { id: "M3", cat: "roast", w: 750, h: 900 },
  { id: "M4", cat: "roast", w: 870, h: 900 },
  { id: "M5", cat: "roast", w: 807, h: 900 },
  { id: "M6", cat: "stew", w: 716, h: 900 },
];
export const EXTRA_DUCK: Cut[] = [
  { id: "O3", cat: "duck", w: 737, h: 900 },
  { id: "O4", cat: "duck", w: 734, h: 900 },
];

export type Animal = {
  id: AnimalId;
  emoji: string;
  img: string; w: number; h: number;
  place: { x: number; y: number; s: number }; // where the animal sits in the 1000×760 story viewBox
  cuts: Cut[];
  extra: Cut[];                           // catalogue-only products (no place on the butchery chart)
  regions: Region[];                      // butcher map on the animal image (its own pixel coords)
  cats: CatId[];
  rows: string[][];                       // drifting rows in the catalogue
};

export const ANIMALS: Record<AnimalId, Animal> = {
  beef: {
    id: "beef", emoji: "🐄", img: "/cow.webp", w: 1021, h: 679, place: { x: 110, y: 150, s: 0.76 },
    cuts: CUTS, extra: EXTRA_BEEF, regions: [...CUTS.map((c) => ({ id: c.id, poly: c.poly!, pin: c.pin! })), ...EXTRA_REGIONS],
    cats: CATS, rows: [["31", "46", "67", "62", "41", "45", "42", "M3", "M4", "M5"], ["44", "60", "61", "63", "64", "65", "11", "M2", "M1", "M6"]],
  },
  chicken: {
    id: "chicken", emoji: "🐔", img: "/chicken.webp", w: 656, h: 737, place: { x: 272, y: 150, s: 0.7 },
    cuts: CHICKEN_CUTS, extra: [],
    regions: [
      { id: "T4", poly: "30,0 330,0 330,240 230,262 150,205 0,235", pin: [150, 160] },
      { id: "T1", poly: "0,235 150,205 230,262 215,470 120,560 0,500", pin: [105, 380] },
      { id: "T5", poly: "230,262 500,330 480,405 215,405", pin: [340, 340] },
      { id: "T6", poly: "215,405 480,405 660,420 660,545 430,505 215,470", pin: [440, 460] },
      { id: "T2", poly: "0,500 120,560 215,470 430,505 440,560 330,737 40,737", pin: [255, 580] },
    ],
    cats: ["fillet", "leg", "wing", "mix"], rows: [["T1", "T2", "T3", "T4"], ["T5", "T6", "T7"]],
  },
  duck: {
    id: "duck", emoji: "🦆", img: "/duck.webp", w: 730, h: 690, place: { x: 240, y: 183, s: 0.7 },
    cuts: DUCK_CUTS, extra: EXTRA_DUCK,
    regions: [
      { id: "O1", poly: "0,230 410,230 395,690 0,690", pin: [220, 420] },
      { id: "O2", poly: "410,0 730,0 730,690 395,690 410,230", pin: [530, 380] },
    ],
    cats: ["duck"], rows: [["O1", "O3", "O2", "O4"], ["O4", "O2", "O1", "O3"]],
  },
};
export const ANIMAL_IDS: AnimalId[] = ["beef", "chicken", "duck"];
export const ALL_CUTS: Cut[] = [...CUTS, ...EXTRA_BEEF, ...CHICKEN_CUTS, ...DUCK_CUTS, ...EXTRA_DUCK];
export const cutById = (id: string) => ALL_CUTS.find((c) => c.id === id)!;
export const animalOf = (id: string): AnimalId => (id.startsWith("T") ? "chicken" : id.startsWith("O") ? "duck" : "beef");

/* Cities for the delivery map (latitude, longitude). */
export const CITIES = [
  { key: "tashkent", lat: 41.31, lon: 69.28 }, { key: "samarkand", lat: 39.65, lon: 66.96 },
  { key: "bukhara", lat: 39.77, lon: 64.42 }, { key: "andijan", lat: 40.78, lon: 72.34 },
  { key: "namangan", lat: 41.0, lon: 71.67 }, { key: "fergana", lat: 40.38, lon: 71.79 },
  { key: "nukus", lat: 42.46, lon: 59.6 }, { key: "urgench", lat: 41.55, lon: 60.63 },
  { key: "qarshi", lat: 38.86, lon: 65.79 }, { key: "termez", lat: 37.22, lon: 67.28 },
  { key: "jizzakh", lat: 40.12, lon: 67.84 }, { key: "navoi", lat: 40.1, lon: 65.37 },
  { key: "guliston", lat: 40.49, lon: 68.78 },
] as const;
