import type { CatId } from "./data";

export const CAT_COLOR: Record<CatId, string> = {
  steak: "#e31e24", roast: "#ff7a2f", stew: "#d39a52", mince: "#ff5fa2",
  fillet: "#f2b134", leg: "#e8603c", wing: "#c9473a", mix: "#d98a5f", duck: "#b8324f",
};
/** Slightly lighter tone for text/glows on dark backgrounds. */
export const tone = (c: CatId) => (c === "stew" ? "#e0a961" : CAT_COLOR[c]);
/** 32000 → "32 000" */
export const money = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
