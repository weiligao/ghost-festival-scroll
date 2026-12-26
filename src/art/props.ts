import type { Joint, Skeleton } from "./poses";
import { CINNABAR, INK, toned, type Tone } from "./tone";

const KINDS = {
  basket: "handA",
  rod: "handB",
  rodShoulder: "handA",
  rodKnees: "handA",
  spear: "handB",
  sickle: "handA",
  tally: "handB",
  writingBrush: "handB",
  smallBrush: "handA",
  umbrella: "handB",
  umbrellaClosed: "handA",
  packet: "handB",
  bowl: "handA",
  alms: "ground",
  quilt: "back",
  quiltHands: "handA",
  quiltCover: "ground",
  flute: "handB",
  pole: "handB",
  poleOut: "handB",
  box: "back",
  table: "ground",
  desk: "ground",
  reedHand: "handB",
  reedBundle: "back",
  reedsDropped: "ground",
  cash: "handB",
  cashGround: "ground",
  bun: "handB",
  buns: "handA",
  bunCloth: "handB",
  coin: "handB",
  teapot: "handB",
  steamers: "ground",
  oneSteamer: "ground",
  steam: "ground",
  spindle: "handB",
  hammerGround: "ground",
  foodBasket: "ground",
  gourd: "handB",
  shoes: "handA",
  buffalo: "ground",
  buffaloLed: "ground",
  raft: "ground",
  cormorants: "ground",
  cormorantOff: "ground",
  bench: "ground",
  beam: "ground",
} as const satisfies Record<string, keyof Skeleton | "ground" | "back">;

type PropKind = keyof typeof KINDS;

export interface Prop {
  kind: PropKind;
  layer: "behind" | "front";
}

export function isOnGround(prop: Prop): boolean {
  return KINDS[prop.kind] === "ground";
}

function anchor(kind: PropKind, joints: Skeleton): Joint {
  const at = KINDS[kind];
  if (at === "ground") {
    return [210, 310];
  }
  if (at === "back") {
    return [(joints.head[0] + joints.hip[0]) / 2 - 22, (joints.head[1] + joints.hip[1]) / 2];
  }
  return joints[at];
}

/** Drawn around 0,0; the anchor puts it in a hand, on the back or on the ground. */
function parts(kind: PropKind, fill: (hex: string) => string): string {
  const s = (d: string, color: string, width = 2.2) =>
    `<path d="${d}" fill="${fill(color)}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const l = (d: string, width: number, color?: string) =>
    `<path d="${d}" fill="none" stroke="${color ? fill(color) : INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const stick = (d: string, width: number, color: string) => l(d, width + 3) + l(d, width, color);
  const bird = (x: number, y: number) =>
    s(
      `M${x} ${y}c-12 -2 -16 -14 -8 -24c5 -6 4 -14 6 -20c1 -5 8 -6 10 -2l9 3l-8 3c2 8 6 14 4 24c-1 8 -5 14 -13 16Z`,
      "#2f3438",
    );
  const buffalo =
    s(
      "M-92 -30C-98 -88 -60 -106 -10 -104C36 -106 62 -96 70 -84C86 -92 104 -84 112 -66C122 -58 124 -44 112 -40C100 -34 88 -38 82 -48C80 -30 74 -26 70 -22L-88 -22Z",
      "#6b6560",
    ) +
    s("M-84 -34L-88 0L-70 0L-64 -30Z", "#5b5550") +
    s("M-50 -28L-50 0L-33 0L-32 -28Z", "#5b5550") +
    s("M36 -28L34 0L51 0L55 -28Z", "#5b5550") +
    s("M58 -30L62 0L78 0L74 -34Z", "#5b5550") +
    s("M80 -82C70 -104 90 -122 112 -116C98 -110 92 -98 94 -84Z", "#d8ccb0") +
    l("M104 -62l.1 0", 5) +
    l("M-92 -76C-108 -60 -104 -44 -110 -26", 4);

  switch (kind) {
    case "basket":
      return (
        l("M-15 6C-14 -14 14 -14 15 6", 3) +
        s("M-20 6L20 6L15 30L-15 30Z", "#b98d4f") +
        s("M-22 6C-10 -5 10 -5 22 6Z", "#e8dcc0") +
        l("M-17 14L17 14M-16 22L16 22", 1.2)
      );
    case "rod":
      return stick("M0 72L0 -82", 4, "#c9a66b") + l("M-4 -62L4 -62M-4 -42L4 -42M-4 -22L4 -22M-4 20L4 20M-4 42L4 42", 2);
    case "rodShoulder":
      return stick("M34 36L-62 -58", 4, "#c9a66b") + l("M-44 -44l6 -6M-28 -28l6 -6M10 9l6 -6", 2);
    case "rodKnees":
      return stick("M-58 8L74 -2", 4, "#c9a66b") + l("M-40 3l1 8M-16 1l1 8M34 -3l1 8M56 -5l1 8", 2);
    case "spear":
      return (
        stick("M0 88L0 -118", 4, "#8a5a2c") +
        s("M0 -160L9 -130L0 -116L-9 -130Z", "#b9c0c4") +
        s("M-8 -114L8 -114L5 -98L-5 -98Z", "#7d4a3a")
      );
    case "sickle":
      return stick("M0 0L10 24", 5, "#8a5a2c") + s("M9 24C40 34 52 10 40 -8C42 12 30 22 12 16Z", "#a9afb2");
    case "tally":
      return s("M-20 -14L22 -20L26 8L-16 14Z", "#d8bb84") + l("M-13 -8L18 -12M-12 -1L19 -5M-11 6L12 3", 1.6);
    case "writingBrush":
      return stick("M0 -20L0 8", 3, "#a5773c") + s("M-3 8L3 8L0 20Z", "#26211f");
    case "smallBrush":
      return stick("M-4 -16L6 6", 2, "#a5773c") + l("M6 6L10 14", 3);
    case "umbrella":
      return (
        stick("M0 26L0 -62", 3, "#8a5a2c") +
        s("M-66 -50C-40 -92 40 -92 66 -50C44 -58 22 -58 0 -51C-22 -58 -44 -58 -66 -50Z", "#c98f3f") +
        l("M0 -80L0 -51M0 -80L-34 -55M0 -80L34 -55", 1.2)
      );
    case "umbrellaClosed":
      return stick("M-26 -20L36 22", 3, "#8a5a2c") + s("M-22 -20C-6 -18 14 -2 24 16C10 14 -14 2 -22 -20Z", "#c98f3f");
    case "packet":
      return s("M-9 -13L9 -13L9 13L-9 13Z", CINNABAR) + l("M-9 -5L9 -5", 1.4);
    case "bowl":
      return s("M-11 -6L11 -6C10 4 5 8 0 8C-5 8 -10 4 -11 -6Z", "#e8e2d0");
    case "alms":
      return s("M50 -18L82 -18C81 -4 74 0 66 0C58 0 51 -4 50 -18Z", "#5e4a3a");
    case "quilt":
      return (
        s("M-22 -26C-8 -34 14 -30 16 -20L18 18C8 26 -14 26 -22 18Z", "#8f9aa0") + l("M-22 -12L17 -12M-22 8L18 8", 2.4)
      );
    case "quiltHands":
      return (
        s("M-16 -12L30 -16C38 -12 38 10 30 14L-16 14C-24 8 -24 -8 -16 -12Z", "#8f9aa0") +
        l("M-2 -14L-2 14M16 -15L16 14", 2)
      );
    case "quiltCover":
      return (
        s("M-26 -26C10 -44 60 -34 92 -8L92 4L-34 4C-38 -8 -34 -20 -26 -26Z", "#8f9aa0") +
        l("M-10 -30L-8 3M24 -36L26 3M58 -26L60 3M-34 -12L88 -10", 1.4)
      );
    case "flute":
      return stick("M-34 -4L30 6", 4, "#a9b063") + l("M-10 0l.1 0M0 1l.1 0M10 3l.1 0", 3);
    case "pole":
      return stick("M-10 118L8 -132", 4, "#a9b063");
    case "poleOut":
      return stick("M-110 14L124 -8", 4, "#a9b063");
    case "box":
      return (
        s("M-18 -4L12 -8L14 22L-16 26Z", "#7a4a2a") +
        l("M-17 6L13 2", 1.6) +
        l("M-10 -5L22 -36", 3) +
        s("M-24 -26L-16 -30L-4 14L-12 18Z", "#d9c79c")
      );
    case "table":
      return (
        s("M46 -66L170 -66L170 -58L46 -58Z", "#8a5a2c") +
        l("M56 -58L54 0M160 -58L162 0", 5) +
        s("M62 -78L140 -78L140 -67L62 -67Z", "#efe4c6") +
        s("M56 -80C50 -80 50 -66 56 -66L64 -66L64 -80Z", "#c9a66b") +
        s("M138 -82C132 -82 132 -66 138 -66L150 -66C156 -66 156 -82 150 -82Z", "#efe4c6")
      );
    case "desk":
      return (
        s("M26 -82L146 -82L146 -73L26 -73Z", "#8a5a2c") +
        l("M36 -73L34 0M136 -73L138 0", 5) +
        s("M48 -89L84 -89L84 -83L48 -83Z", "#efe4c6") +
        s("M106 -96L124 -96L124 -83L106 -83Z", "#4c4540")
      );
    case "reedHand":
      return l("M-4 14L-14 -26M0 14L-2 -32M4 14L10 -28M7 12L20 -20", 3, "#8d8a4a") + l("M0 14L2 34M6 14L10 28", 2);
    case "reedBundle":
      return (
        s("M-20 -34L6 -38L22 32L-4 36Z", "#a59c55") +
        l("M-16 -14L12 -18M-10 14L18 10", 3) +
        l("M-12 -34L4 34M0 -36L14 32", 1.2)
      );
    case "reedsDropped":
      return s("M-96 -16L-34 -22L-32 -4L-94 0Z", "#a59c55") + l("M-76 -18L-74 -2M-52 -20L-50 -4M-94 -8L-34 -13", 1.6);
    case "cash":
      return l("M0 0C4 12 -2 20 4 32", 2) + s("M-6 8h11v5h-11ZM-6 16h11v5h-11ZM-3 24h11v5h-11Z", "#b98f3a", 1.4);
    case "cashGround":
      return s("M62 -8h11v5h-11ZM74 -7h11v5h-11ZM86 -9h11v5h-11Z", "#b98f3a", 1.4) + l("M56 -4L102 -5", 1.6);
    case "bun":
    case "buns":
      return s("M-11 5C-12 -9 12 -9 11 5Z", "#f2ead6") + l("M0 -6L-2 -1M0 -6L3 -1", 1.2);
    case "bunCloth":
      return s("M-20 -4C-12 -20 12 -20 20 -4L14 12L-14 12Z", "#e8dcc0") + l("M-6 -14L0 -22L6 -14", 3);
    case "coin":
      return s("M-6 -8a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z", "#c9a34a", 1.8);
    case "teapot":
      return (
        s("M-14 2C-16 -14 16 -14 14 2C14 14 -14 14 -14 2Z", "#7a5640") +
        l("M13 -2L26 -10", 5) +
        l("M-8 -10C-6 -22 8 -22 9 -10", 2.6)
      );
    case "steamers":
      return (
        [0, 1, 2, 3]
          .map((i) => s(`M50 ${-20 - i * 18}h60v18h-60Z`, "#c9a66b") + l(`M54 ${-11 - i * 18}h52`, 1.2))
          .join("") + s("M54 -2h52v-18h-52Z", "#6a5648")
      );
    case "oneSteamer":
      return (
        s("M50 -40h60v20h-60Z", "#c9a66b") +
        l("M54 -30h52", 1.2) +
        s("M54 0h52v-20h-52Z", "#6a5648") +
        l("M66 -4c4 -8 8 -8 8 -14M82 -4c4 -8 8 -6 8 -12", 3, CINNABAR)
      );
    case "steam":
      return l("M62 -56c-10 -16 10 -24 0 -42M80 -58c-10 -20 12 -30 0 -54M98 -56c-10 -16 10 -24 0 -42", 4, "#d9d0bd");
    case "spindle":
      return l("M0 0L4 52", 1.4) + s("M-4 50L12 50L8 66L0 66Z", "#e8dcc0") + stick("M4 44L4 76", 2, "#8a5a2c");
    case "hammerGround":
      return stick("M96 -4L128 -10", 4, "#8a5a2c") + s("M122 -20L134 -22L138 -2L126 0Z", "#767b80");
    case "foodBasket":
      return s("M-86 -22L-46 -22L-51 0L-81 0Z", "#b98d4f") + s("M-88 -22C-76 -33 -56 -33 -44 -22Z", "#e8dcc0");
    case "gourd":
      return s("M-5 -16C-12 -16 -10 -6 -6 -4C-16 0 -12 18 0 18C12 18 16 0 6 -4C10 -6 12 -16 5 -16Z", "#c98f3f");
    case "shoes":
      return s("M-4 -8L14 -10L18 -4L-4 0ZM-2 2L16 0L20 6L-2 10Z", "#a8483c", 1.6);
    case "buffalo":
      return `<g transform="translate(-6 0)">${buffalo}</g>`;
    case "buffaloLed":
      return `<g transform="translate(-112 0) scale(0.92)">${buffalo}</g>${l("M-2 -58L-44 -110", 2)}`;
    case "raft":
      return (
        [0, 1, 2, 3]
          .map((i) =>
            s(
              `M${-118 + i * 5} ${-22 + i * 7}L${112 + i * 5} ${-22 + i * 7}C${118 + i * 5} ${-22 + i * 7} ${118 + i * 5} ${-15 + i * 7} ${112 + i * 5} ${-15 + i * 7}L${-118 + i * 5} ${-15 + i * 7}Z`,
              "#a9b063",
              1.8,
            ),
          )
          .join("") + l("M-84 -22L-68 6M66 -22L82 6", 4)
      );
    case "cormorants":
      return bird(-74, -18) + bird(86, -18);
    case "cormorantOff":
      return `${bird(-74, -18)}<g transform="translate(96 -34) rotate(50)">${bird(0, 0)}</g>${l(
        "M126 8q8 -10 16 0M112 14q14 -8 26 0",
        2,
      )}`;
    case "bench":
      return s("M-52 -50L64 -50L64 -42L-52 -42Z", "#8a5a2c") + l("M-42 -42L-44 0M54 -42L56 0", 5);
    case "beam":
      return s("M-100 -46L130 -46L130 -26L-100 -26Z", "#7d5a38") + l("M-80 -36L-20 -37M10 -36L90 -35", 1.2);
  }
}

export function drawProp(prop: Prop, joints: Skeleton, tone: Tone): string {
  const [x, y] = anchor(prop.kind, joints);
  return `<g transform="translate(${x} ${y})">${parts(prop.kind, (hex) => toned(hex, tone))}</g>`;
}
