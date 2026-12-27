import { CINNABAR, INK, toned, type Tone } from "./tone";
import { drawProp, isOnGround, type Prop } from "./props";
import { POSES, type Joint, type PoseName, type Skeleton } from "./poses";

/** Every figure is drawn in a box of this size, standing on GROUND at the middle. */
export const FIGURE_BOX = { width: 420, height: 360, ground: 310, middle: 210 } as const;

export type Head =
  | "bun-pin"
  | "headcloth"
  | "garrison-cap"
  | "tassel-cap"
  | "topknot"
  | "cropped"
  | "clerk-cap"
  | "headscarf"
  | "paper-flower"
  | "shaven"
  | "tufts"
  | "rain-hat"
  | "scholar-cap"
  | "square-cap";

/** What a person looks like, the same in every pose. These are the clues to who is who. */
export interface Look {
  head: Head;
  hair: string;
  garment: "robe" | "jacket" | "vest" | "bare" | "straw-cape";
  color: string;
  legs: string;
  /** Body width: 1 is average. */
  width: number;
  /** Body size: 1 is a grown adult. */
  size: number;
  skin?: string;
  sleeve?: "long" | "rolled" | "tied";
  apron?: boolean;
  patch?: boolean;
  stubble?: boolean;
  brand?: boolean;
  spectacles?: boolean;
  brushBehindEar?: boolean;
  hammerInBelt?: boolean;
  sword?: boolean;
  collar?: string;
}

/** `worn`: outline only, nobody inside. `shape`: a dark shape. `unfinished`: a few first strokes. */
export type Finish = "full" | "worn" | "shape" | "unfinished";

export interface FigureDrawing {
  look: Look;
  pose: PoseName;
  tone: Tone;
  finish: Finish;
  props: Prop[];
  /** Faces left instead of right. */
  flip: boolean;
}

const SKIN = "#e6c39c";

function hull(points: Joint[]): Joint[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Joint[]) => {
    const out: Joint[] = [];
    for (const point of list) {
      for (;;) {
        const b = out.at(-1);
        const a = out.at(-2);
        if (!a || !b || (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) {
          break;
        }
        out.pop();
      }
      out.push(point);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

function pathOf(points: Joint[], closed = true): string {
  return `M${points.map((point) => `${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join("L")}${closed ? "Z" : ""}`;
}

interface Brush {
  fill: (hex: string) => string;
  line: string;
  weight: number;
  details: boolean;
}

function brushFor(tone: Tone, finish: Finish): Brush {
  if (finish === "shape") {
    return { fill: () => "#241d18", line: "#241d18", weight: 3, details: false };
  }
  if (finish === "worn") {
    return { fill: () => "#efe5cd", line: "#857867", weight: 1.8, details: true };
  }
  if (finish === "unfinished") {
    return { fill: () => "none", line: "#6d6052", weight: 2, details: false };
  }
  return { fill: (hex) => toned(hex, tone), line: INK, weight: tone === "ink" ? 2.8 : 2, details: true };
}

function shape(d: string, color: string, brush: Brush): string {
  return `<path d="${d}" fill="${brush.fill(color)}" stroke="${brush.line}" stroke-width="${brush.weight}" stroke-linejoin="round"/>`;
}

function limb(points: Joint[], width: number, color: string, brush: Brush): string {
  const d = pathOf(points, false);
  const line = `fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const inside = brush.fill(color);
  if (inside === "none") {
    return `<path d="${d}" ${line} stroke="${brush.line}" stroke-width="${brush.weight}"/>`;
  }
  return (
    `<path d="${d}" ${line} stroke="${brush.line}" stroke-width="${width + brush.weight * 2}"/>` +
    `<path d="${d}" ${line} stroke="${inside}" stroke-width="${width}"/>`
  );
}

function dot([x, y]: Joint, r: number, color: string, brush: Brush): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${brush.fill(color)}" stroke="${brush.line}" stroke-width="${brush.weight * 0.8}"/>`;
}

function stroke(d: string, brush: Brush, width = 1.6, color = brush.line): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function drawHead([x, y]: Joint, look: Look, brush: Brush, back: boolean): string {
  const skin = look.skin ?? SKIN;
  const out: string[] = [];
  const at = (d: string, color: string) =>
    out.push(`<g transform="translate(${x} ${y})">${shape(d, color, brush)}</g>`);
  const lines = (d: string, width?: number, color?: string) =>
    out.push(`<g transform="translate(${x} ${y})">${stroke(d, brush, width, color)}</g>`);

  if (look.head === "bun-pin") {
    at("M-20 -18a10 9 0 1 0 14 -8a10 9 0 0 0 -14 8Z", look.hair);
  }
  if (look.head === "paper-flower") {
    at("M-19 -12a9 9 0 1 0 12 -10a9 9 0 0 0 -12 10Z", look.hair);
  }
  at("M-15 -4C-15 -20 15 -20 16 -3C17 10 8 19 1 19C-8 19 -15 10 -15 -4Z", skin);

  const hairCap = "M-16 3C-20 -16 -8 -22 2 -21C12 -21 18 -14 16 -5C8 -12 0 -13 -6 -11C-11 -8 -12 -2 -12 4Z";
  switch (look.head) {
    case "bun-pin":
      at(hairCap, look.hair);
      lines("M-32 -31L-2 -20", 3);
      break;
    case "paper-flower":
      at(hairCap, look.hair);
      at("M4 -22c-9 -9 -6 -18 2 -15c0 -10 13 -9 11 0c9 -3 12 8 3 11c6 7 -4 14 -9 7c-3 5 -8 3 -7 -3Z", "#e2748b");
      if (brush.details) {
        lines("M9 -28a3 3 0 1 0 4 1", 2);
      }
      break;
    case "headcloth":
      at("M-17 1C-20 -18 -8 -24 2 -23C14 -22 19 -14 17 -5L-15 -1Z", "#c9b48a");
      at("M-15 -4L-31 -12L-27 0L-33 9L-14 4Z", "#c9b48a");
      break;
    case "garrison-cap":
    case "tassel-cap":
      at("M-19 -4L-14 -26L11 -27L18 -6C8 -10 -8 -9 -19 -4Z", "#3d4a5a");
      at("M-20 -3C-8 -11 10 -11 21 -5L19 0C8 -6 -8 -5 -19 2Z", "#2c3643");
      if (look.head === "tassel-cap" && brush.details) {
        at("M-3 -27C-4 -38 -20 -38 -24 -27C-29 -18 -28 -7 -31 2C-24 3 -20 -6 -17 -15C-14 -25 -8 -28 -1 -26Z", CINNABAR);
      }
      break;
    case "topknot":
      at(hairCap, look.hair);
      at("M-6 -20C-10 -33 8 -34 5 -20Z", look.hair);
      lines("M-8 -21L7 -20M-7 -24L6 -23", 2.4, brush.details ? brush.fill("#d9b867") : brush.line);
      break;
    case "cropped":
      at("M-16 0C-18 -14 -9 -20 1 -20C11 -20 17 -14 16 -6C8 -10 -4 -10 -9 -7C-12 -5 -13 -1 -13 3Z", "#6f655b");
      break;
    case "clerk-cap":
      at("M-17 -2C-19 -22 -8 -30 3 -28C15 -27 18 -14 17 -6C6 -11 -6 -10 -17 -2Z", "#26211f");
      at("M-15 -8L-28 -2L-26 8L-14 1Z", "#26211f");
      break;
    case "scholar-cap":
      at("M-17 -3L-15 -32L9 -36L17 -7C6 -12 -6 -11 -17 -3Z", "#3a3532");
      at("M-15 -6L-24 14L-17 17L-11 0Z", "#3a3532");
      lines("M-15 -14L15 -18", 1.6, brush.details ? "#8b8073" : brush.line);
      break;
    case "square-cap":
      at("M-21 -5L-21 -34L20 -37L20 -9C8 -14 -8 -13 -21 -5Z", "#17181d");
      lines("M-21 -20L20 -23M-1 -36L-1 -12", 1.6, brush.details ? "#5a5d68" : brush.line);
      break;
    case "headscarf":
      at(
        "M-18 6C-22 -20 -6 -25 3 -24C15 -23 20 -12 17 -3C9 -11 -2 -12 -8 -8C-12 -3 -11 8 -8 17C-14 16 -17 12 -18 6Z",
        "#b9774d",
      );
      break;
    case "shaven":
      break;
    case "tufts":
      at("M-14 -13a7 7 0 1 0 -9 -9a7 7 0 0 0 9 9Z", look.hair);
      at("M8 -17a7 7 0 1 0 8 -11a7 7 0 0 0 -8 11Z", look.hair);
      break;
    case "rain-hat":
      at("M-42 -3L-2 -31L40 -4C24 6 -24 7 -42 -3Z", "#c8a45c");
      if (brush.details) {
        lines("M-30 -5L-2 -29M-14 -1L-1 -29M14 -1L-1 -29M29 -5L0 -29", 1);
      }
      break;
  }

  if (brush.details && !back) {
    lines("M3 0l.1 0M11 -1l.1 0", 3);
    lines("M0 -6L5 -6.500M9 -7L14 -6", 1.4);
    lines("M8 2L10 6L7 7M4 12L10 11.500", 1.3);
    if (look.stubble) {
      lines("M-3 13l0 3M1 15l0 3M5 15l0 3M9 14l0 3M-7 9l0 3", 1.2, "#7d756c");
    }
    if (look.spectacles) {
      at("M-3 0a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0 -11 0Z", "#f4f1e4");
      at("M9 -1a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z", "#f4f1e4");
      lines("M-3 0L-15 -2", 1.6);
    }
    if (look.brand) {
      lines("M-9 3L-1 9M-1 3L-9 9M-5 2L-5 11", 2.4, CINNABAR);
    }
    if (look.brushBehindEar) {
      lines("M-22 -10L6 2", 2.6, brush.fill("#a5773c"));
      lines("M-28 -13L-21 -10", 3.4);
    }
  }
  return out.join("");
}

function drawBody(joints: Skeleton, look: Look, brush: Brush): { back: string; front: string } {
  const [hx, hy] = joints.head;
  const [px, py] = joints.hip;
  const along = Math.hypot(px - hx, py - hy) || 1;
  const down: Joint = [(px - hx) / along, (py - hy) / along];
  const across: Joint = [-down[1], down[0]];
  const from = (base: Joint, d: number, a: number): Joint => [
    base[0] + down[0] * d + across[0] * a,
    base[1] + down[1] * d + across[1] * a,
  ];
  const w = look.width;
  const shoulderA = from(joints.head, 28, 19 * w);
  const shoulderB = from(joints.head, 28, -19 * w);
  const neck = from(joints.head, 20, 0);
  const waistA = from(joints.hip, 0, 17 * w);
  const waistB = from(joints.hip, 0, -17 * w);
  const bareArms = look.garment === "vest" || look.garment === "bare";
  const skin = look.skin ?? SKIN;
  const armWidth = bareArms ? 11 : 16;

  const arm = (shoulder: Joint, elbow: Joint, hand: Joint) => {
    const forearmBare = bareArms || look.sleeve === "rolled" || look.sleeve === "tied";
    const sleeve = bareArms ? skin : look.color;
    return (
      limb([elbow, hand], forearmBare ? 10 : armWidth - 1, forearmBare ? skin : sleeve, brush) +
      limb([shoulder, elbow], armWidth, sleeve, brush) +
      dot(hand, 6, skin, brush)
    );
  };

  const legs = (knee: Joint, foot: Joint) => {
    const bareLeg = look.garment === "straw-cape" || look.garment === "bare";
    return (
      limb([knee, foot], bareLeg ? 10 : 13, bareLeg ? skin : look.legs, brush) +
      limb([joints.hip, knee], 18 * w, look.legs, brush) +
      limb(
        [
          [foot[0], foot[1] - 1],
          [foot[0] + 9, foot[1]],
        ],
        6,
        bareLeg ? skin : "#4a3f36",
        brush,
      )
    );
  };

  const back: string[] = [];
  const front: string[] = [];
  back.push(arm(shoulderB, joints.elbowB, joints.handB));

  if (look.garment === "robe") {
    const wide = (point: Joint, by: number): Joint[] => [
      [point[0] - by, point[1]],
      [point[0] + by, point[1]],
    ];
    const hem: Joint[] = [
      waistA,
      waistB,
      ...wide(joints.kneeA, 14 * w),
      ...wide(joints.kneeB, 14 * w),
      ...wide([joints.footA[0], joints.footA[1] - 4], 13 * w),
      ...wide([joints.footB[0], joints.footB[1] - 4], 13 * w),
    ];
    back.push(limb([joints.footA, [joints.footA[0] + 9, joints.footA[1]]], 6, "#4a3f36", brush));
    back.push(limb([joints.footB, [joints.footB[0] + 9, joints.footB[1]]], 6, "#4a3f36", brush));
    back.push(shape(pathOf(hull(hem)), look.color, brush));
    if (brush.details) {
      const fold = (knee: Joint, foot: Joint) =>
        stroke(`M${px} ${py + 8}Q${knee[0]} ${knee[1]} ${foot[0]} ${foot[1] - 10}`, brush, 1.2);
      back.push(fold(joints.kneeA, joints.footA), fold(joints.kneeB, joints.footB));
    }
  } else {
    back.push(legs(joints.kneeB, joints.footB), legs(joints.kneeA, joints.footA));
  }

  const torso = pathOf(hull([shoulderA, shoulderB, waistA, waistB, neck]));
  const skirt = pathOf([waistA, waistB, from(joints.hip, 20, -20 * w), from(joints.hip, 20, 20 * w)]);
  if (look.garment === "jacket") {
    back.push(shape(skirt, look.color, brush));
  }
  back.push(shape(torso, look.garment === "bare" ? skin : look.color, brush));
  if (look.garment === "straw-cape") {
    back.push(
      shape(
        pathOf(
          hull([
            from(joints.head, 20, 14),
            from(joints.head, 20, -14),
            from(joints.hip, 18, 34),
            from(joints.hip, 18, -34),
          ]),
        ),
        look.color,
        brush,
      ),
    );
  }
  if (brush.details) {
    const line = (a: Joint, b: Joint, width: number, color?: string) =>
      back.push(stroke(pathOf([a, b], false), brush, width, color));
    if (look.garment === "straw-cape") {
      for (const at of [-24, -14, -5, 5, 14, 24]) {
        line(from(joints.head, 26, at * 0.4), from(joints.hip, 16, at), 1.1);
      }
    } else if (look.garment !== "bare") {
      line(from(joints.head, 23, -9), from(joints.hip, -14, 9 * w), look.collar ? 5 : 1.6, look.collar);
      line(from(joints.head, 23, 9), from(joints.head, 40, 0), look.collar ? 5 : 1.6, look.collar);
      line(
        from(joints.hip, -3, 17 * w),
        from(joints.hip, -3, -17 * w),
        look.garment === "jacket" ? 6 : 3,
        brush.fill("#5b4630"),
      );
    }
    if (look.apron) {
      back.push(
        shape(
          pathOf([
            from(joints.head, 48, 11),
            from(joints.head, 48, -11),
            from(joints.hip, 34, -17),
            from(joints.hip, 34, 17),
          ]),
          "#efe6d2",
          brush,
        ),
      );
    }
    if (look.hammerInBelt) {
      const top = from(joints.hip, -10, 15 * w);
      const end = from(joints.hip, 26, 17 * w);
      line(top, end, 5, brush.fill("#8a5a2c"));
      back.push(
        shape(
          pathOf([
            [top[0] - 11, top[1] - 7],
            [top[0] + 11, top[1] - 7],
            [top[0] + 11, top[1] + 4],
            [top[0] - 11, top[1] + 4],
          ]),
          "#767b80",
          brush,
        ),
      );
    }
    if (look.sword) {
      line(from(joints.hip, -8, 15 * w), from(joints.hip, 34, 36), 7);
      line(from(joints.hip, -8, 15 * w), from(joints.hip, 34, 36), 4, brush.fill("#7a3f25"));
      line(from(joints.hip, -20, 7 * w), from(joints.hip, -8, 15 * w), 5, brush.fill("#c9a34a"));
    }
  }
  front.push(arm(shoulderA, joints.elbowA, joints.handA));
  if (look.patch && brush.details) {
    const mid: Joint = [(shoulderA[0] + joints.elbowA[0]) / 2, (shoulderA[1] + joints.elbowA[1]) / 2];
    front.push(
      `<rect x="${mid[0] - 7}" y="${mid[1] - 7}" width="14" height="14" fill="${CINNABAR}" stroke="${INK}" stroke-width="1.4"/>`,
    );
  }
  return { back: back.join(""), front: front.join("") };
}

/** One figure as a complete SVG document. */
export function figureSvg(drawing: FigureDrawing): string {
  const { look, tone, finish } = drawing;
  const pose = POSES[drawing.pose];
  const brush = brushFor(tone, finish);
  const { width, height, ground, middle } = FIGURE_BOX;
  const body = drawBody(pose.joints, look, brush);
  const visible = finish === "shape" || finish === "unfinished" ? [] : drawing.props;
  const sized = `translate(${middle} ${ground}) scale(${look.size}) translate(${-middle} ${-ground})`;
  // What is held or worn grows with its owner; what stands on the ground does not.
  const props = (layer: "behind" | "front") =>
    visible
      .filter((prop) => prop.layer === layer)
      .map((prop) => {
        const drawn = drawProp(prop, pose.joints, finish === "worn" ? "ink" : tone);
        return isOnGround(prop) ? drawn : `<g transform="${sized}">${drawn}</g>`;
      })
      .join("");
  const person = body.back + drawHead(pose.joints.head, look, brush, pose.back === true) + body.front;
  const turn = pose.turn ? ` translate(0 ${pose.drop ?? 0}) rotate(${pose.turn} ${middle} ${ground - 70})` : "";
  const water = pose.waterline
    ? `<clipPath id="water"><rect x="0" y="0" width="${width}" height="${pose.waterline}"/></clipPath>`
    : "";
  const ripples = pose.waterline
    ? `<path d="M120 ${pose.waterline}q15 -8 30 0t30 0t30 0t30 0t30 0t30 0M140 ${pose.waterline + 12}q15 -7 30 0t30 0t30 0t30 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`
    : "";
  // A dark shape has no lower body to go by either: it fades into the ground.
  const fade =
    finish === "shape"
      ? `<linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop offset="0.58" stop-color="#fff"/><stop offset="0.8" stop-color="#000"/></linearGradient><mask id="fade"><rect width="${width}" height="${height}" fill="url(#down)"/></mask>`
      : "";
  const mirrored = drawing.flip ? ` transform="translate(${width} 0) scale(-1 1)"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    `<defs><filter id="hand" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${tone === "ink" ? 6 : 3}"/></filter>${water}${fade}</defs>` +
    `<g${fade ? ' mask="url(#fade)"' : ""}><g filter="url(#hand)"${finish === "worn" ? ' opacity="0.8"' : ""}><g${mirrored}>${props(
      "behind",
    )}<g${water ? ' clip-path="url(#water)"' : ""}><g transform="${sized}${turn}">${person}</g></g>${props("front")}${
      ripples
    }</g></g></g></svg>`
  );
}
