import type { PoseName } from "@/art/poses";
import type { Prop } from "@/art/props";

/**
 * Where and how each figure of the First Section stands. The story data says what happens;
 * this file only puts it on the silk. `x` is in story units from the east edge and may differ
 * a little from the story's own position so that figures don't cover each other.
 */
export interface Staging {
  x: number;
  /** World height of the ground the figure stands on. */
  y: number;
  pose: PoseName;
  /** Faces west (left). */
  west?: boolean;
  props?: Prop[];
}

const front = (...kinds: Prop["kind"][]): Prop[] => kinds.map((kind) => ({ kind, layer: "front" }));
const behind = (...kinds: Prop["kind"][]): Prop[] => kinds.map((kind) => ({ kind, layer: "behind" }));

/** Ground heights: the road, the crown of the dyke, the stone footing, the grass below, the river. */
const ROAD = 700;
const CROWN = 432;
const FOOTING = 752;
const GRASS = 838;

export const STAGING: Record<string, Staging> = {
  // The painted surface
  S01: { x: 4, y: 694, pose: "sit", west: true, props: [...behind("bench"), ...front("spindle")] },
  S02: { x: 12, y: ROAD + 24, pose: "walk", west: true, props: front("umbrellaClosed", "packet") },
  S03: { x: 24, y: ROAD + 10, pose: "lift", props: front("steamers", "steam") },
  S04: { x: 38.6, y: CROWN + 8, pose: "meditate", props: front("alms") },
  S05: { x: 42.4, y: CROWN + 6, pose: "stand" },
  S06: { x: 50.8, y: CROWN + 8, pose: "write", west: true, props: [...front("desk", "writingBrush")] },
  S07: { x: 56, y: CROWN + 6, pose: "attention" },
  S08: { x: 66, y: CROWN + 4, pose: "attention", props: front("spear") },
  S09: { x: 69, y: GRASS, pose: "lounge", west: true, props: front("gourd") },
  S10: { x: 71, y: GRASS + 8, pose: "lounge", props: front("sickle") },
  S11: { x: 74, y: FOOTING + 14, pose: "stand", west: true, props: front("rod") },
  S12: { x: 81, y: 930, pose: "poleStand", props: [...behind("cormorants"), ...front("raft", "pole")] },
  S13: { x: 93, y: 716, pose: "ride", props: [...behind("buffalo"), ...front("flute")] },

  // The cottage and the road
  T01: { x: 4.6, y: 706, pose: "offer", west: true },
  M1: { x: 6, y: 706, pose: "paint", props: [...behind("table"), ...front("smallBrush")] },
  T11: { x: 2, y: 812, pose: "walk", west: true, props: front("umbrellaClosed", "packet") },
  T43: { x: 9, y: 806, pose: "walk", props: behind("quilt") },
  T02: { x: 15.6, y: 772, pose: "cut", props: front("sickle", "reedHand") },
  T24: { x: 12.6, y: 800, pose: "carry", west: true, props: [] },
  T25: { x: 12.42, y: 726, pose: "ridePiggyback", west: true, props: front("umbrella", "shoes") },

  // The bun stall
  T14: { x: 20.6, y: 806, pose: "walk", west: true, props: front("basket") },
  T03: { x: 22.4, y: ROAD + 14, pose: "blow", props: front("oneSteamer") },
  T23: { x: 24.2, y: ROAD + 10, pose: "lift", props: front("oneSteamer", "steam") },
  T42: { x: 25.6, y: ROAD + 84, pose: "stand", west: true, props: front("teapot") },
  T22: { x: 27, y: ROAD + 10, pose: "sit", props: [...behind("bench"), ...front("buns", "bun")] },
  T41: { x: 28.6, y: ROAD + 88, pose: "sitTalk", props: [...behind("bench"), ...front("bowl")] },

  // The shrine
  T47: { x: 33.8, y: 800, pose: "bow", west: true, props: front("basket") },
  T09: { x: 35.6, y: CROWN + 30, pose: "recline", props: front("quiltCover") },
  T26: { x: 38.2, y: CROWN + 10, pose: "stand", west: true, props: front("quiltHands") },
  T16: { x: 38, y: 806, pose: "walk", props: front("spear", "coin") },
  T08: { x: 40.6, y: FOOTING + 6, pose: "offer", west: true, props: front("reedHand") },
  M2: { x: 41.8, y: FOOTING + 6, pose: "paint", props: [...behind("box"), ...front("smallBrush")] },

  // The crown and the tally hut
  T10: { x: 47.6, y: CROWN + 6, pose: "brace", props: front("writingBrush") },
  T46: { x: 49.4, y: CROWN + 8, pose: "brace", props: front("desk") },
  T04: { x: 51.2, y: CROWN + 8, pose: "write", west: true, props: front("desk", "writingBrush") },
  T12: { x: 53.1, y: CROWN + 6, pose: "whisper", west: true, props: [] },
  T13: { x: 54.1, y: CROWN + 6, pose: "listen", west: true },
  M5: { x: 57, y: CROWN + 6, pose: "stand", props: behind("box") },
  T15: { x: 60, y: CROWN + 6, pose: "walk", west: true },
  T30: { x: 62, y: CROWN + 6, pose: "shade", west: true, props: front("basket") },
  T34: { x: 63.6, y: CROWN + 6, pose: "listen", west: true, props: front("bunCloth") },

  // The sluice and the dyke foot
  M3: { x: 67.1, y: CROWN + 4, pose: "shock", west: true, props: [...behind("box"), ...front("smallBrush")] },
  T18: { x: 68.3, y: CROWN + 4, pose: "push", west: true },
  T17: { x: 69.4, y: CROWN + 20, pose: "fall" },
  T27: { x: 70.1, y: FOOTING + 14, pose: "lie", west: true, props: front("hammerGround") },
  T28: { x: 71.7, y: FOOTING + 6, pose: "crouch", props: [...behind("reedsDropped"), ...front("cash")] },
  T33: { x: 67.4, y: GRASS + 14, pose: "kneel", props: front("cashGround") },
  T31: { x: 66, y: GRASS + 12, pose: "offer", west: true },
  T32: { x: 64.8, y: GRASS + 12, pose: "write", west: true, props: front("tally", "writingBrush") },
  T05: { x: 73.2, y: FOOTING - 4, pose: "dig", west: true },
  T19: { x: 74.4, y: FOOTING + 6, pose: "lookUp", props: front("rod") },
  T39: { x: 74, y: GRASS + 18, pose: "sit", props: [...behind("beam", "foodBasket"), ...front("rodKnees")] },
  T40: { x: 75.2, y: GRASS + 18, pose: "bendDown", props: front("bun") },
  T29: { x: 78.5, y: 642, pose: "walkAway", west: true, props: front("rodShoulder") },
  T37: { x: 77.6, y: GRASS + 4, pose: "foldedArms", west: true },
  T36: { x: 79, y: GRASS + 6, pose: "attention", west: true, props: front("spear") },
  T20: { x: 79.4, y: 972, pose: "poleStand", props: [...behind("cormorants"), ...front("raft", "pole")] },
  T06: { x: 82, y: 976, pose: "release", west: true, props: [...behind("cormorantOff"), ...front("raft")] },
  T35: { x: 84, y: 880, pose: "drown" },
  T38: { x: 86.4, y: 950, pose: "poleReach", props: front("raft", "poleOut") },

  // The meadow
  T21: { x: 90, y: 690, pose: "standOnBuffalo", props: behind("buffalo") },
  T07: { x: 94.4, y: 800, pose: "lead", west: false, props: behind("buffaloLed") },
  T44: { x: 90.8, y: 840, pose: "bendDown", west: true, props: front("coin") },
  T45: { x: 92, y: 840, pose: "openHand", props: front("coin") },
  M4: { x: 98.4, y: 690, pose: "walk", west: true, props: behind("box") },
};

/** Where the unfinished figure appears once the deaths are accounted for. */
export const UNFINISHED: Staging = { x: 96.4, y: 700, pose: "stand" };
