/**
 * The two ways everything on the scroll is drawn: `paint` is the festival the magistrate ordered,
 * `ink` is what the horn shows. Ink drains every color but cinnabar.
 */
export type Tone = "paint" | "ink";

export const CINNABAR = "#b3271e";
export const INK = "#2b231d";

function channel(hex: string, at: number): number {
  return parseInt(hex.slice(at, at + 2), 16);
}

function twoDigits(value: number): string {
  return Math.round(value).toString(16).padStart(2, "0");
}

/** A color as the given tone shows it. */
export function toned(hex: string, tone: Tone): string {
  if (tone === "paint" || hex === CINNABAR) {
    return hex;
  }
  const light = (channel(hex, 1) * 0.3 + channel(hex, 3) * 0.59 + channel(hex, 5) * 0.11) / 255;
  // Washes of diluted ink on old silk: never pure white, never pure black.
  const wash = 0.2 + light * 0.72;
  return `#${twoDigits(wash * 238)}${twoDigits(wash * 226)}${twoDigits(wash * 204)}`;
}

/** The same for the landscape, which stays pale under the horn so the figures stand out. */
export function tonedGround(hex: string, tone: Tone): string {
  if (tone === "paint" || hex === CINNABAR) {
    return hex;
  }
  const light = (channel(hex, 1) * 0.3 + channel(hex, 3) * 0.59 + channel(hex, 5) * 0.11) / 255;
  const wash = 0.42 + light * 0.56;
  return `#${twoDigits(wash * 236)}${twoDigits(wash * 223)}${twoDigits(wash * 198)}`;
}

/** Repeatable random numbers, so the same scroll is drawn on every visit. */
export function seeded(seed: number): () => number {
  let state = seed % 2147483647 || 1;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}
