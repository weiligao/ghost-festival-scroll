import type { Hand } from "@/lib/types";

/** Whose writing it is can be told from the lettering. */
export const HAND_STYLE: Record<Hand, string> = {
  print: "",
  commissioner: "italic tracking-wide",
  copyist: "tracking-widest",
  father: "font-father",
};

export const HAND_NAME: Record<Hand, string> = {
  print: "",
  commissioner: "In a formal Song hand",
  copyist: "In a quick workshop hand",
  father: "In your father’s hand",
};
