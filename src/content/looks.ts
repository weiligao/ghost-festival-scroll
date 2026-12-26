import type { Look } from "@/art/figure";

const BLACK = "#2a2523";

/** One look per person, used for every figure of theirs. Headwear, dress and mark are clues: keep them distinct. */
export const LOOKS: Record<string, Look> = {
  P_mother: {
    head: "bun-pin",
    hair: "#b9b3a8",
    garment: "robe",
    color: "#3f5b86",
    legs: "#5a5a5a",
    width: 0.88,
    size: 0.86,
    patch: true,
  },
  P_zhong: {
    head: "headcloth",
    hair: BLACK,
    garment: "jacket",
    color: "#8a6242",
    legs: "#6d5a45",
    width: 1.18,
    size: 1.02,
    skin: "#cf9d6e",
  },
  P_lei: {
    head: "tassel-cap",
    hair: BLACK,
    garment: "jacket",
    color: "#37475a",
    legs: "#2f3a48",
    width: 1.34,
    size: 1.06,
    sword: true,
  },
  P_niu: {
    head: "garrison-cap",
    hair: BLACK,
    garment: "jacket",
    color: "#6f86a0",
    legs: "#5d6d80",
    width: 1.06,
    size: 0.95,
    sleeve: "rolled",
  },
  P_cao: {
    head: "topknot",
    hair: "#8d857b",
    garment: "vest",
    color: "#cbb78a",
    legs: "#a08e68",
    width: 0.94,
    size: 0.98,
    stubble: true,
    hammerInBelt: true,
  },
  P_geng: {
    head: "cropped",
    hair: BLACK,
    garment: "vest",
    color: "#b9a273",
    legs: "#7f7050",
    width: 1.36,
    size: 1.1,
    brand: true,
    skin: "#d9ad80",
  },
  P_fang: {
    head: "clerk-cap",
    hair: BLACK,
    garment: "robe",
    color: "#93979a",
    legs: "#777777",
    width: 0.84,
    size: 0.97,
    brushBehindEar: true,
  },
  P_ma: {
    head: "headscarf",
    hair: BLACK,
    garment: "robe",
    color: "#7f9a72",
    legs: "#666666",
    width: 1.36,
    size: 0.96,
    apron: true,
    sleeve: "tied",
  },
  P_hua: {
    head: "paper-flower",
    hair: "#5f5852",
    garment: "robe",
    color: "#c25a48",
    legs: "#666666",
    width: 0.84,
    size: 0.78,
  },
  P_monk: { head: "shaven", hair: BLACK, garment: "robe", color: "#a9a08e", legs: "#777777", width: 0.98, size: 1.1 },
  P_boy: { head: "tufts", hair: BLACK, garment: "bare", color: "#e6c39c", legs: "#6f86a0", width: 0.78, size: 0.68 },
  P_pu: {
    head: "rain-hat",
    hair: BLACK,
    garment: "straw-cape",
    color: "#c2a45e",
    legs: "#8b7a55",
    width: 0.95,
    size: 0.96,
    skin: "#d6a878",
  },
  P_painter: {
    head: "scholar-cap",
    hair: BLACK,
    garment: "robe",
    color: "#b8b2a2",
    legs: "#777777",
    width: 0.86,
    size: 1,
  },
};

/** Figures on the painted surface who are nobody in the town. */
export const OUTSIDER_LOOKS: Record<string, Look> = {
  S05: {
    head: "square-cap",
    hair: BLACK,
    garment: "robe",
    color: "#4f79ab",
    legs: "#777777",
    width: 1,
    size: 1.02,
    spectacles: true,
    collar: "#f2ede0",
  },
};

/** Someone who can't be made out: no headwear, no build, no dress to go by. */
export const SHAPE_LOOK: Look = {
  head: "cropped",
  hair: BLACK,
  garment: "jacket",
  color: "#241d18",
  legs: "#241d18",
  width: 1.05,
  size: 1,
};

/** What the painter left out of the festival: the painted convict has no brand. */
export const PAINTED_OVER: Record<string, Partial<Look>> = { P_geng: { brand: false } };

/** The figure nobody has finished painting. */
export const UNFINISHED_LOOK: Look = {
  head: "shaven",
  hair: BLACK,
  garment: "robe",
  color: "#ffffff",
  legs: "#ffffff",
  width: 1,
  size: 1.04,
};

/** Two people whose ink has worn to an outline. It looks like damage. */
export const WORN = new Set(["P_mother", "P_zhong"]);
