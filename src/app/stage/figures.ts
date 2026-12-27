import { FIGURE_BOX, figureSvg, type Finish, type Look } from "@/art/figure";
import type { Tone } from "@/art/tone";
import { LOOKS, OUTSIDER_LOOKS, PAINTED_OVER, SHAPE_LOOK, UNFINISHED_LOOK, WORN } from "@/content/looks";
import { SECTION_ONE } from "@/content/section1";
import { STAGING, UNFINISHED, type Staging } from "@/content/staging1";
import { storyToWorldX, type Point } from "@/lib/camera";

/** Turns story figures into drawings: who looks how, in which view. */

export const FIGURE_SCALE = 0.8;
/** From the ground a figure stands on to its middle, in world units. */
export const FIGURE_MIDDLE = 70;
export const UNFINISHED_ID = "unfinished";

const portraits = new Map(SECTION_ONE.portraits.map((portrait) => [portrait.id, portrait]));
const moments = new Map(SECTION_ONE.moments.map((moment) => [moment.id, moment]));

function stagingOf(id: string): Staging {
  const staging = id === UNFINISHED_ID ? UNFINISHED : STAGING[id];
  if (!staging) {
    throw new Error(`No staging for figure ${id}`);
  }
  return staging;
}

/** Where a figure's feet are, in world units. */
export function figurePoint(id: string): Point {
  const { x, y } = stagingOf(id);
  return { x: storyToWorldX(x), y };
}

const LOW_POSES = new Set<string>(["lounge", "meditate", "crouch", "kneel", "blow", "drown"]);

/** How wide and high a figure's target for pointers and focus is. */
export function figureReach(id: string): { left: number; width: number; height: number } {
  const { pose } = stagingOf(id);
  if (pose === "lie" || pose === "recline") {
    // Lying figures are drawn head first, further to one side of where they are anchored.
    return { left: -105, width: 170, height: 70 };
  }
  return LOW_POSES.has(pose) ? { left: -50, width: 100, height: 115 } : { left: -42, width: 84, height: 156 };
}

function lookOf(id: string, tone: Tone): { look: Look; finish: Finish } {
  if (id === UNFINISHED_ID) {
    return { look: UNFINISHED_LOOK, finish: "unfinished" };
  }
  const outsider = OUTSIDER_LOOKS[id];
  if (outsider) {
    return { look: outsider, finish: "full" };
  }
  const moment = moments.get(id);
  if (moment?.hidden) {
    return { look: SHAPE_LOOK, finish: "shape" };
  }
  const person = moment?.person ?? portraits.get(id)?.person ?? "";
  const look = LOOKS[person];
  if (!look) {
    throw new Error(`No look for figure ${id}`);
  }
  return {
    look: moment ? look : { ...look, ...PAINTED_OVER[person] },
    finish: tone === "ink" && WORN.has(person) ? "worn" : "full",
  };
}

/** An outsider looks the same in both views: always painted. Moments are always ink. */
function toneOf(id: string): Tone {
  return moments.has(id) ? "ink" : "paint";
}

export function drawFigure(id: string): string {
  const staging = stagingOf(id);
  const tone = toneOf(id);
  return figureSvg({
    ...lookOf(id, tone),
    tone,
    pose: staging.pose,
    props: staging.props ?? [],
    flip: staging.west === true,
  });
}

export function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The figure box relative to the feet, in world units. */
export const FIGURE_FRAME = {
  anchorX: FIGURE_BOX.middle / FIGURE_BOX.width,
  anchorY: FIGURE_BOX.ground / FIGURE_BOX.height,
  width: FIGURE_BOX.width,
  height: FIGURE_BOX.height,
} as const;
