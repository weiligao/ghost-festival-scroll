import { CINNABAR, INK, seeded, tonedGround as toned, type Tone } from "./tone";

/**
 * The landscape of the First Section: road and slough, bun stall, shrine, tally hut, sluice and
 * meadow along one dyke, seen from above the river. Drawn twice from the same plan; the horn's
 * version drains the color and swaps what the magistrate wanted hidden (reed for stone, mud for
 * road). Buildings are in ruled lines and parallel projection, as in court painting.
 */

const HEIGHT = 1000;
const WIDTH = 12000;
/** World x of a story position, counted from the east edge. */
const at = (units: number) => WIDTH - units * 120;

const CROWN = 430;
const FOOT = 756;

interface Piece {
  from: number;
  to: number;
  svg: string;
}

class Sheet {
  readonly pieces: Piece[] = [];
  constructor(readonly tone: Tone) {}

  get truth(): boolean {
    return this.tone === "ink";
  }
  add(from: number, to: number, svg: string) {
    this.pieces.push({ from, to, svg });
  }
  /** A filled shape with an ink outline, placed at (x, y). `reach` is how far it extends sideways. */
  shape(x: number, y: number, reach: number, d: string, color: string, line = 2, opacity = 1) {
    this.add(
      x - reach,
      x + reach,
      `<path transform="translate(${x} ${y})" d="${d}" fill="${toned(color, this.tone)}" fill-opacity="${opacity}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round"/>`,
    );
  }
  /** A wash that thins out downward, like mist at the foot of a hill. */
  fading(x: number, y: number, reach: number, d: string, hill: number, opacity: number) {
    this.add(
      x - reach,
      x + reach,
      `<path transform="translate(${x} ${y})" d="${d}" fill="url(#hill${hill})" opacity="${opacity}"/>`,
    );
  }
  wash(x: number, y: number, reach: number, d: string, color: string, opacity: number) {
    this.add(
      x - reach,
      x + reach,
      `<path transform="translate(${x} ${y})" d="${d}" fill="${toned(color, this.tone)}" opacity="${opacity}"/>`,
    );
  }
  line(x: number, y: number, reach: number, d: string, width = 2, color = INK, opacity = 1) {
    this.add(
      x - reach,
      x + reach,
      `<path transform="translate(${x} ${y})" d="${d}" fill="none" stroke="${color === INK ? INK : toned(color, this.tone)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`,
    );
  }
}

function hills(sheet: Sheet) {
  const random = seeded(11);
  const ranges: [number, number, number, number][] = [
    [380, 170, 0, 0.55],
    [440, 130, 1, 0.55],
    [500, 90, 2, 0.6],
  ];
  for (const [base, tall, hill, opacity] of ranges) {
    for (let x = -200; x < WIDTH + 300; x += 260 + random() * 420) {
      const w = 260 + random() * 380;
      const h = tall * (0.5 + random() * 0.8);
      const d = `M${-w} 0C${-w * 0.6} ${-h * 0.4} ${-w * 0.35} ${-h} ${-w * 0.05} ${-h}C${w * 0.2} ${-h} ${w * 0.3} ${-h * 0.5} ${w * 0.55} ${-h * 0.45}C${w * 0.75} ${-h * 0.4} ${w * 0.9} -10 ${w} 0Z`;
      sheet.fading(x, base, w, d, hill, opacity);
      sheet.line(x, base, w, d.replace(" 0Z", " 0"), 1.3, INK, 0.35);
      sheet.line(
        x,
        base,
        w,
        `M${-w * 0.05} ${-h}C${-w * 0.1} ${-h * 0.6} ${-w * 0.2} ${-h * 0.5} ${-w * 0.24} ${-h * 0.2}`,
        1.1,
        INK,
        0.25,
      );
    }
  }
  // Bands of mist between the hills.
  for (let i = 0; i < 26; i++) {
    const w = 200 + random() * 260;
    sheet.wash(
      random() * WIDTH,
      300 + random() * 130,
      w,
      `M${-w} 0C${-w * 0.5} -16 ${w * 0.5} -16 ${w} 0C${w * 0.5} 12 ${-w * 0.5} 12 ${-w} 0Z`,
      "#f1e6c8",
      0.55,
    );
  }
}

/** Fields, bamboo and far roofs between the hills and the road, where there is no dyke in front. */
function farFields(sheet: Sheet) {
  const random = seeded(53);
  for (let i = 0; i < 120; i++) {
    const x = i % 3 === 0 ? at(88 + random() * 12) : at(random() * 34);
    const w = 70 + random() * 150;
    sheet.line(x, 490 + random() * 110, w, `M${-w} 4C${-w * 0.4} -6 ${w * 0.4} -6 ${w} 2`, 1.2, INK, 0.28);
  }
  for (const [u, y] of [
    [1.4, 520],
    [2.3, 536],
    [13.6, 520],
    [14.6, 540],
    [18.6, 516],
    [21.2, 530],
    [91.8, 520],
    [94.6, 534],
  ] as const) {
    const x = at(u);
    sheet.shape(x, y, 90, "M-52 0V-34H52V0Z", "#e9dcb8", 1.4, 0.8);
    sheet.shape(x, y, 90, "M-68 -30C-56 -36 -48 -56 -40 -64H40C48 -56 56 -36 68 -30Z", "#8d9490", 1.4, 0.85);
  }
  for (const u of [0.6, 3.6, 12, 16.4, 20, 23, 32, 90.6, 93.4, 96, 99.4]) {
    const x = at(u);
    const stalks = [-34, -20, -6, 9, 22, 36]
      .map((dx, i) => `M${dx} 0C${dx + 2} -50 ${dx + 6} -96 ${dx + 16} ${-120 - (i % 3) * 18}`)
      .join("");
    sheet.line(x, 560, 80, stalks, 4, "#8aa06a", 0.8);
    const leaves = [-34, -20, -6, 9, 22, 36]
      .map((dx, i) => {
        const top = -118 - (i % 3) * 18;
        return `M${dx + 16} ${top}l-20 12M${dx + 15} ${top + 8}l20 10M${dx + 12} ${top + 26}l-22 8M${dx + 11} ${top + 36}l22 6M${dx + 8} ${top + 56}l-18 10`;
      })
      .join("");
    sheet.line(x, 560, 80, leaves, 4.5, "#6f8f5c", 0.75);
  }
}

function river(sheet: Sheet) {
  const random = seeded(23);
  const bank = (x: number) => 878 + Math.sin(x / 310) * 9 + Math.sin(x / 97) * 4;
  for (let x = 0; x < WIDTH; x += 400) {
    const top = Array.from({ length: 11 }, (_, i) => `${i * 40} ${bank(x + i * 40).toFixed(1)}`).join("L");
    sheet.add(
      x,
      x + 400,
      `<path transform="translate(${x} 0)" d="M0 ${HEIGHT}L${top}L401 ${HEIGHT}Z" fill="${toned("#9dbcb0", sheet.tone)}" opacity="0.75"/><path transform="translate(${x} 0)" d="M${top}" fill="none" stroke="${INK}" stroke-width="2.4"/>`,
    );
  }
  for (let i = 0; i < 260; i++) {
    const x = random() * WIDTH;
    const near = random();
    const w = 40 + near * 90;
    sheet.line(
      x,
      896 + near * 98,
      w,
      `M${-w} 0C${-w * 0.6} -5 ${-w * 0.3} -5 0 0S${w * 0.7} 4 ${w} -1`,
      1 + near * 0.6,
      INK,
      0.3,
    );
  }
}

function ground(sheet: Sheet) {
  const random = seeded(37);
  // The land behind and below the dyke, one long wash from the road to the water.
  for (let x = 0; x < WIDTH; x += 400) {
    sheet.add(x, x + 400, `<rect x="${x}" y="450" width="401" height="440" fill="url(#land)"/>`);
  }
  for (let i = 0; i < 620; i++) {
    const x = random() * WIDTH;
    const y = 770 + random() * 100;
    sheet.line(x, y, 14, "M-9 0L-12 -11M-3 0L-3 -14M3 0L8 -12", 1.2, sheet.truth ? INK : "#6f7f3e", 0.5);
  }
  for (let i = 0; i < 90; i++) {
    const inEast = random() < 0.6;
    const x = inEast ? at(random() * 30) : at(90 + random() * 10);
    sheet.line(
      x,
      590 + random() * 130,
      14,
      "M-9 0L-12 -11M-3 0L-3 -14M3 0L8 -12",
      1.2,
      sheet.truth ? INK : "#6f7f3e",
      0.45,
    );
  }
}

function road(sheet: Sheet) {
  const color = sheet.truth ? "#8d7a58" : "#e3cf9d";
  sheet.shape(
    at(16),
    740,
    2050,
    "M-2030 -24C-1200 -34 -700 -12 0 -20C700 -30 1300 -14 2040 -26L2040 62C1300 74 700 54 0 66C-700 74 -1200 54 -2030 66Z",
    color,
    1.6,
    0.8,
  );
  if (sheet.truth) {
    // The slough west of the cottage.
    sheet.shape(
      at(13.4),
      790,
      470,
      "M-440 -20C-380 -60 -200 -66 -40 -52C120 -74 340 -60 440 -18C450 30 260 56 40 48C-160 66 -420 40 -440 -20Z",
      "#5d5138",
      2.4,
      0.9,
    );
    for (let i = -3; i <= 3; i++) {
      sheet.line(at(13.4) + i * 110, 786 + (i % 2) * 18, 60, "M-44 0C-20 -8 0 -8 14 0S40 5 52 0", 1.6, INK, 0.7);
    }
  }
  for (const [u, y] of [
    [10.2, 760],
    [10.8, 836],
    [16.6, 758],
    [17.2, 842],
    [15.2, 846],
    [17.8, 800],
  ] as const) {
    reeds(sheet, at(u), y, sheet.truth ? 1 : 0.7);
  }
}

function reeds(sheet: Sheet, x: number, y: number, size: number) {
  const blade = (dx: number, tall: number) =>
    `M${dx * 0.4} 0C${dx * 0.5} ${-tall * 0.5} ${dx} ${-tall * 0.8} ${dx * 1.5} ${-tall}`;
  const d = [-26, -16, -7, 2, 11, 20, 29].map((dx, i) => blade(dx * size, (74 + (i % 3) * 22) * size)).join("");
  sheet.line(x, y, 60, d, 3, "#7f8a45");
  sheet.line(x, y, 60, d, 1.1, INK, 0.8);
}

function tree(sheet: Sheet, x: number, y: number, size: number, kind: "pine" | "willow") {
  const s = (n: number) => (n * size).toFixed(1);
  sheet.shape(
    x,
    y,
    90 * size,
    `M${s(-10)} 0C${s(-14)} ${s(-70)} ${s(12)} ${s(-110)} ${s(-6)} ${s(-190)}L${s(6)} ${s(-192)}C${s(26)} ${s(-110)} ${s(4)} ${s(-70)} ${s(14)} 0Z`,
    "#7a5f45",
  );
  if (kind === "pine") {
    for (const [dx, dy, w] of [
      [-46, -150, 62],
      [44, -176, 66],
      [-20, -214, 70],
      [30, -246, 48],
      [-60, -196, 40],
    ] as const) {
      sheet.shape(
        x + dx * size,
        y + dy * size,
        w * size,
        `M${s(-w)} ${s(6)}C${s(-w * 0.8)} ${s(-22)} ${s(-w * 0.3)} ${s(-26)} 0 ${s(-22)}C${s(w * 0.4)} ${s(-28)} ${s(w * 0.9)} ${s(-16)} ${s(w)} ${s(6)}C${s(w * 0.4)} ${s(16)} ${s(-w * 0.4)} ${s(16)} ${s(-w)} ${s(6)}Z`,
        "#4f7560",
        1.6,
      );
      for (let i = -2; i <= 2; i++) {
        sheet.line(
          x + (dx + i * w * 0.3) * size,
          y + dy * size,
          20 * size,
          `M0 ${s(6)}L${s(-9)} ${s(-12)}M0 ${s(6)}L0 ${s(-15)}M0 ${s(6)}L${s(9)} ${s(-12)}`,
          1.1,
          INK,
          0.6,
        );
      }
    }
    return;
  }
  for (let i = -6; i <= 6; i++) {
    const reach = i * 15;
    const drop = 120 - Math.abs(i) * 5 + (i % 2) * 16;
    const d = `M0 ${s(-190)}C${s(reach * 0.6)} ${s(-236)} ${s(reach * 1.1)} ${s(-220)} ${s(reach * 1.25)} ${s(-190 + drop)}`;
    sheet.line(x, y, 130 * size, d, 6 * size, "#7f9c56", 0.75);
    sheet.line(x, y, 130 * size, d, 1.1, INK, 0.5);
  }
}

function dyke(sheet: Sheet) {
  const east = at(33);
  const west = at(88);
  const face = sheet.truth ? "#b3a277" : "#c3bfae";
  // The face in strips, so that each stretch of the scroll only carries its own.
  for (let x = west; x < east; x += 330) {
    const w = Math.min(330, east - x);
    sheet.add(
      x,
      x + w,
      `<rect x="${x}" y="${CROWN}" width="${w + 1}" height="${FOOT - CROWN}" fill="${toned(face, sheet.tone)}"/>`,
    );
    const rows: string[] = [];
    const random = seeded(Math.round(x) + 5);
    // Stones of different age, or patches of wetter sand.
    for (let i = 0; i < 15; i++) {
      const row = Math.floor(random() * 11);
      const bx = Math.floor(random() * 5) * 66 + (row % 2) * 33;
      if (bx + 66 <= w) {
        const tint = ["#a9ab9c", "#d3ccb4", "#b4b79f", "#b7ab93"][i % 4] ?? "#d3ccb4";
        sheet.add(
          x,
          x + w,
          `<rect x="${x + bx}" y="${CROWN + row * 28}" width="66" height="28" fill="${toned(tint, sheet.tone)}" opacity="${sheet.truth ? 0.35 : 0.6}"/>`,
        );
      }
    }
    for (let row = 0; row < 11; row++) {
      const y = CROWN + 28 + row * 28;
      if (!sheet.truth) {
        rows.push(`M${x} ${y}h${w}`);
        for (let bx = (row % 2) * 33; bx < w; bx += 66) {
          rows.push(`M${x + bx} ${y - 28}v28`);
        }
      } else {
        // Reed showing through sand, and a few real stones that were left over.
        for (let i = 0; i < 7; i++) {
          const rx = x + random() * w;
          const long = 12 + random() * 34;
          rows.push(
            `M${rx.toFixed(0)} ${(y - random() * 20).toFixed(0)}l${long.toFixed(0)} ${(random() * 10 - 5).toFixed(0)}`,
          );
        }
        if (random() < 0.3) {
          rows.push(`M${(x + random() * (w - 60)).toFixed(0)} ${y}h52v-24h-52Z`);
        }
      }
    }
    sheet.add(
      x,
      x + w,
      `<path d="${rows.join("")}" fill="none" stroke="${INK}" stroke-width="1.3" opacity="${sheet.truth ? 0.5 : 0.28}"/>`,
    );
  }
  sheet.add(
    west,
    east,
    `<rect x="${west}" y="${CROWN + 150}" width="${east - west}" height="${FOOT - CROWN - 150}" fill="url(#damp)"/>`,
  );
  const ends = toned(face, sheet.tone);
  sheet.add(
    east,
    east + 330,
    `<path d="M${east} ${CROWN}C${east + 120} ${CROWN + 30} ${east + 210} 610 ${east + 320} 716L${east} ${FOOT}Z" fill="${ends}" stroke="${INK}" stroke-width="2"/>`,
  );
  sheet.add(
    west - 330,
    west,
    `<path d="M${west} ${CROWN}C${west - 120} ${CROWN + 30} ${west - 210} 610 ${west - 320} 726L${west} ${FOOT}Z" fill="${ends}" stroke="${INK}" stroke-width="2"/>`,
  );
  // The crown: a trodden path along the top.
  sheet.add(
    west,
    east,
    `<path d="M${west - 30} ${CROWN + 22}L${west + 20} ${CROWN - 28}H${east - 20}L${east + 30} ${CROWN + 22}Z" fill="${toned(sheet.truth ? "#a18f66" : "#dccb9a", sheet.tone)}" stroke="${INK}" stroke-width="2"/>`,
  );
  // The stone footing.
  sheet.add(
    west,
    east,
    `<path d="M${west} ${FOOT - 8}H${east}V${FOOT + 16}H${west}Z" fill="${toned("#9b9a90", sheet.tone)}" stroke="${INK}" stroke-width="2"/>`,
  );
  for (let x = west; x < east; x += 120) {
    sheet.line(x, FOOT - 8, 4, "M0 0V24", 1.4);
  }
  // The path that climbs from the gate to the crown.
  sheet.shape(
    at(79.6),
    FOOT,
    330,
    `M190 -30L210 -4C120 -60 -40 -200 -250 ${CROWN - FOOT + 14}L-300 ${CROWN - FOOT + 14}C-120 -210 60 -90 190 -30Z`,
    "#cbb987",
    1.8,
  );
}

function tileRoof(sheet: Sheet, x: number, y: number, half: number, tall: number, color: string) {
  const d = `M${-half - 26} 8C${-half} 0 ${-half + 20} ${-tall * 0.6} ${-half * 0.62} ${-tall}H${half * 0.62}C${half - 20} ${-tall * 0.6} ${half} 0 ${half + 26} 8C${half * 0.4} -4 ${-half * 0.4} -4 ${-half - 26} 8Z`;
  sheet.shape(x, y, half + 30, d, color);
  const ribs: string[] = [];
  for (let i = -5; i <= 5; i++) {
    ribs.push(`M${i * half * 0.115} ${-tall}L${i * half * 0.18} 0`);
  }
  sheet.line(x, y, half, ribs.join(""), 1.1, INK, 0.7);
  sheet.line(x, y, half, `M${-half * 0.66} ${-tall}H${half * 0.66}`, 6);
}

function cottage(sheet: Sheet) {
  const x = at(7.2);
  const y = 676;
  sheet.shape(x, y, 230, "M-190 0V-120H190V0Z", "#e9dcb8");
  sheet.line(x, y, 230, "M-190 -120V0M-110 -120V0M-20 -120V0M90 -120V0M190 -120V0M-190 -60H-110", 3);
  sheet.shape(x, y, 230, "M10 0V-92H78V0Z", "#5b4a38");
  const thatch =
    "M-236 -104C-210 -150 -160 -210 -120 -226H124C166 -206 214 -150 238 -104C120 -122 -120 -122 -236 -104Z";
  sheet.shape(x, y, 240, thatch, sheet.truth ? "#9a8a62" : "#d2b56c");
  sheet.line(
    x,
    y,
    240,
    "M-190 -126L-130 -212M-130 -122L-90 -218M-70 -120L-46 -220M0 -118V-222M70 -120L46 -220M130 -122L92 -218M190 -126L132 -212",
    1.2,
    INK,
    0.7,
  );
  if (sheet.truth) {
    sheet.shape(x, y, 240, "M-120 -196L-40 -204L-34 -146L-126 -140Z", "#7d6f4d");
    sheet.line(x, y, 240, "M-118 -180L-38 -186M-122 -160L-36 -166M-100 -200L-106 -142M-70 -202L-72 -144", 1.2);
  } else {
    for (const dx of [-330, -290, 250]) {
      sheet.shape(
        x + dx,
        y + 30,
        26,
        "M-14 0C-22 -14 -8 -24 2 -18C6 -28 16 -26 16 -18L22 -14L15 -12C16 0 2 6 -6 2Z",
        "#f3ead6",
        1.6,
      );
    }
  }
  tree(sheet, at(9.9), 690, 1.15, "willow");
}

function stall(sheet: Sheet) {
  const x = at(26);
  const y = 672;
  sheet.line(x, y, 330, "M-300 30V-190M300 30V-190M-300 -60H300", 6, "#7a5a38");
  sheet.line(x, y, 330, "M-303 30V-190M-297 30V-190M297 30V-190M303 30V-190", 1.2);
  const stripes = Array.from({ length: 10 }, (_, i) => i);
  for (const i of stripes) {
    const left = -330 + i * 66;
    const color = i % 2 === 0 ? "#c96a4f" : "#efe3c4";
    sheet.shape(
      x,
      y,
      340,
      `M${left * 0.86} -250H${(left + 66) * 0.86}L${left + 66} -172C${left + 50} -156 ${left + 16} -156 ${left} -172Z`,
      color,
      1.6,
    );
  }
  sheet.shape(x, y, 330, "M-280 -58H280V-46H-280Z", "#8a5a2c");
  // The slate of debts hangs from the pole.
  sheet.line(x + 300, y, 40, "M0 -160L-26 -140L26 -140Z", 1.6);
  sheet.shape(x + 300, y, 40, "M-28 -140H28V-66H-28Z", "#454a4a");
  sheet.line(x + 300, y, 40, "M-18 -124H16M-18 -110H8M-18 -96H18M-18 -82H4", 2, "#e8e2d0");
  if (!sheet.truth) {
    for (const dx of [-210, -160, -110]) {
      sheet.shape(x + dx, y - 58, 20, "M-15 -14H15C14 -2 6 0 0 0C-6 0 -14 -2 -15 -14Z", "#e8e2d0", 1.6);
    }
  }
  tree(sheet, at(30.6), 690, 1, "willow");
}

function shrine(sheet: Sheet) {
  const x = at(36.6);
  const y = CROWN - 14;
  const wall = sheet.truth ? "#a98a72" : "#c0503c";
  sheet.shape(x, y, 200, "M-150 0V-116H150V0Z", wall);
  sheet.shape(x, y, 200, "M-52 0V-96H52V0Z", "#3b2f28");
  sheet.line(x, y, 200, "M-150 -116V0M-96 -116V0M96 -116V0M150 -116V0", 5, "#6d3326");
  sheet.line(x, y, 200, "M-150 -116V0M-96 -116V0M96 -116V0M150 -116V0", 1.4);
  tileRoof(sheet, x, y - 112, 176, 78, sheet.truth ? "#77766c" : "#4f7f74");
  sheet.shape(x, y - 190, 40, "M-34 0C-20 -22 -6 -4 0 -24C6 -4 20 -22 34 0Z", "#c9a34a", 1.6);
  if (sheet.truth) {
    sheet.line(x, y, 160, "M-140 -100l14 22l-8 16M116 -96l10 30l-12 14M70 -40l12 22M-86 -30l-12 20", 1.6);
  } else {
    for (const dx of [-84, 74]) {
      sheet.shape(
        x + dx,
        y + 16,
        24,
        "M-20 0H20V-8H-20ZM-14 -8a6 6 0 1 1 12 0M2 -8a6 6 0 1 1 12 0M-6 -14a6 6 0 1 1 12 0",
        "#e59a55",
        1.5,
      );
    }
  }
  tree(sheet, at(43.6), CROWN + 2, 1.1, "pine");
  if (sheet.truth) {
    // The patch pulled open by hand: reed and wet sand where stone was paid for.
    const px = at(39.5);
    sheet.shape(px, 690, 110, "M-86 40C-100 -10 -70 -70 -10 -74C50 -82 92 -30 80 44Z", "#4c4030");
    sheet.line(px, 690, 110, "M-60 -20L40 -34M-66 0L60 -12M-62 20L66 8M-40 34L58 28M-30 -48L30 -52", 6, "#a59c55");
    sheet.line(px, 690, 110, "M-60 -20L40 -34M-66 0L60 -12M-62 20L66 8M-40 34L58 28M-30 -48L30 -52", 1.4);
  }
}

function tallyHut(sheet: Sheet) {
  const x = at(49.6);
  const y = CROWN - 14;
  sheet.shape(x, y, 300, "M-250 0V-130H270V0Z", "#ddcda2");
  sheet.shape(x, y, 300, "M-226 -14V-112H-60V-14ZM130 -14V-108H246V-14Z", "#8f846c");
  sheet.shape(x, y, 300, "M-36 0V-112H100V0Z", "#6d6048");
  sheet.line(x, y, 300, "M-250 -130V0M-48 -130V0M112 -130V0M270 -130V0", 4);
  tileRoof(sheet, x + 10, y - 126, 290, 70, "#7d8a8c");
  // What is stacked beside the hut: stone in the painting, reed and sand in truth.
  for (let i = 0; i < 9; i++) {
    const bx = at(46) + (i % 3) * 62 - 62;
    const by = CROWN + 6 - Math.floor(i / 3) * 32;
    if (sheet.truth) {
      if (i % 2 === 0) {
        sheet.shape(bx, by, 40, "M-30 -28C-20 -34 20 -34 30 -28L28 -2C16 2 -16 2 -28 -2Z", "#a59c55", 1.8);
        sheet.line(bx, by, 40, "M-14 -31L-14 0M12 -31L12 0M-28 -14H28", 1.6);
      } else {
        sheet.shape(bx, by, 40, "M-27 -22H27L20 0H-20Z", "#b98d4f", 1.8);
        sheet.shape(bx, by, 40, "M-27 -22C-10 -36 10 -36 27 -22Z", "#d6c79a", 1.4);
      }
    } else {
      sheet.shape(bx, by, 40, "M-30 -30H30V0H-30Z", "#b9b8ae", 1.8);
      sheet.line(bx, by, 40, "M-20 -20L-10 -24M8 -8L18 -12", 1.1, INK, 0.6);
    }
  }
  // The garrison banner.
  const pole = at(57.3);
  sheet.line(pole, CROWN, 90, "M0 0V-250", 6, "#7a5a38");
  sheet.line(pole, CROWN, 90, "M-3 0V-250M3 0V-250", 1.2);
  sheet.shape(
    pole,
    CROWN,
    90,
    "M0 -244C-30 -256 -50 -232 -86 -242L-70 -206L-88 -170C-54 -160 -30 -184 0 -172Z",
    "#37475a",
  );
  sheet.line(pole, CROWN, 90, "M-14 -210C-26 -220 -38 -204 -56 -210", 4, CINNABAR);
}

function sluice(sheet: Sheet) {
  const x = at(76.3);
  // The race runs from the gate down to the river.
  sheet.shape(
    x,
    FOOT,
    1080,
    "M-96 -6H92C40 30 -300 70 -560 120L-1010 124C-640 80 -260 50 -96 -6Z",
    sheet.truth ? "#6d6248" : "#a9c6ba",
    2.2,
  );
  sheet.line(
    x,
    FOOT,
    1080,
    sheet.truth
      ? "M-60 14C-240 50 -420 70 -700 108M10 10C-160 50 -340 80 -560 112M-300 62C-420 84 -560 92 -820 118"
      : "M-60 20C-240 56 -420 76 -640 104",
    2,
    INK,
    0.7,
  );
  sheet.shape(x, FOOT, 130, "M-90 0V-190H90V0Z", "#3b3329");
  sheet.shape(x, FOOT, 130, "M-74 -40V-186H74V-40Z", "#8a6a43");
  sheet.line(x, FOOT, 130, "M-44 -40V-186M-14 -40V-186M16 -40V-186M46 -40V-186M-74 -110H74", 1.6);
  sheet.shape(x, FOOT, 130, "M-112 0V-226H-88V0ZM88 0V-226H112V0ZM-128 -226H128V-204H-128Z", "#7d5a38");
  // The beam across the mouth of the race.
  const beam = at(82.6);
  sheet.shape(beam, 846, 300, "M-270 -8L250 -22V-2L-270 12Z", "#7d5a38");
  if (sheet.truth) {
    sheet.line(beam, 846, 300, "M-178 -4C-150 -10 -120 -8 -84 -16M-172 1C-140 -5 -118 -3 -90 -10", 3.4, "#efe4c6");
  }
  // The sentry post on the crown.
  sheet.line(at(65.2), CROWN, 70, "M-44 0V-150M44 0V-150", 5, "#7a5a38");
  tileRoof(sheet, at(65.2), CROWN - 146, 56, 34, "#7d8a8c");
}

function meadow(sheet: Sheet) {
  if (sheet.truth) {
    for (let i = 0; i < 26; i++) {
      sheet.line(
        at(89 + (i * 11) / 26),
        740 + ((i * 37) % 110),
        16,
        "M-8 0a8 5 0 1 0 16 0a8 5 0 1 0 -16 0",
        1.6,
        INK,
        0.5,
      );
    }
  } else {
    for (let i = 0; i < 30; i++) {
      sheet.shape(
        at(89 + (i * 11) / 30),
        736 + ((i * 53) % 120),
        8,
        "M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
        i % 2 ? "#e2b0b0" : "#f3ead6",
        1,
      );
    }
  }
  tree(sheet, at(97.6), 640, 1.2, "willow");
  tree(sheet, at(89.4), 650, 0.8, "pine");
}

function boat(sheet: Sheet, x: number, y: number, size: number) {
  const s = (n: number) => (n * size).toFixed(1);
  sheet.shape(
    x,
    y,
    200 * size,
    `M${s(-150)} ${s(-22)}C${s(-120)} ${s(10)} ${s(110)} ${s(12)} ${s(160)} ${s(-26)}L${s(120)} ${s(-14)}H${s(-110)}Z`,
    "#8a6a43",
  );
  sheet.shape(
    x,
    y,
    200 * size,
    `M${s(-60)} ${s(-14)}C${s(-56)} ${s(-60)} ${s(66)} ${s(-60)} ${s(70)} ${s(-14)}Z`,
    "#c8a45c",
  );
  sheet.line(
    x,
    y,
    200 * size,
    `M${s(-28)} ${s(-14)}C${s(-26)} ${s(-48)} ${s(-26)} ${s(-48)} ${s(-24)} ${s(-48)}M${s(6)} ${s(-14)}V${s(-49)}M${s(38)} ${s(-14)}V${s(-45)}`,
    1.2,
  );
}

const drawn = new Map<Tone, Piece[]>();

function pieces(tone: Tone): Piece[] {
  const known = drawn.get(tone);
  if (known) {
    return known;
  }
  const sheet = new Sheet(tone);
  hills(sheet);
  ground(sheet);
  farFields(sheet);
  river(sheet);
  for (const u of [35, 47.5, 59.5, 63, 71, 86] as const) {
    tree(sheet, at(u), CROWN - 6, 0.62, u % 2 === 1 ? "willow" : "pine");
  }
  road(sheet);
  dyke(sheet);
  cottage(sheet);
  stall(sheet);
  shrine(sheet);
  tallyHut(sheet);
  sluice(sheet);
  meadow(sheet);
  if (!sheet.truth) {
    for (const [u, y] of [
      [19, 940],
      [47, 936],
      [61, 962],
    ] as const) {
      boat(sheet, at(u), y, 1);
    }
  }
  // Trees that grew up in front of the dyke, where nobody stands.
  for (const [u, size, kind] of [
    [46.4, 1, "willow"],
    [55.4, 1.15, "willow"],
    [60.6, 0.95, "pine"],
    [87.2, 0.9, "willow"],
  ] as const) {
    tree(sheet, at(u), FOOT + 66, size, kind);
  }
  for (const u of [21.5, 33, 45, 52, 58, 64.6, 88.4, 99] as const) {
    reeds(sheet, at(u), 884, 0.9);
  }
  drawn.set(tone, sheet.pieces);
  return sheet.pieces;
}

/** One upright strip of the landscape, from world x `left` and `width` wide, as an SVG document. */
export function backdropSvg(tone: Tone, left: number, width: number): string {
  const margin = 20;
  const inside = pieces(tone)
    .filter((piece) => piece.to >= left - margin && piece.from <= left + width + margin)
    .map((piece) => piece.svg)
    .join("");
  const stop = (color: string, from: number, to: number) =>
    `<stop offset="0" stop-color="${toned(color, tone)}" stop-opacity="${from}"/><stop offset="1" stop-color="${toned(color, tone)}" stop-opacity="${to}"/>`;
  const down = 'x1="0" y1="0" x2="0" y2="1"';
  const defs =
    `${["#5f8f98", "#4f8878", "#7f9f6c"]
      .map((color, i) => `<linearGradient id="hill${i}" ${down}>${stop(color, 0.75, 0)}</linearGradient>`)
      .join("")}<linearGradient id="land" ${down}>${stop("#c3ba7c", 0, 0.7)}</linearGradient>` +
    `<linearGradient id="damp" ${down}>${stop("#6f7a5a", 0, 0.42)}</linearGradient>`;
  const silk = tone === "paint" ? "#e9d9b2" : "#ded2b8";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="${left} 0 ${width} ${HEIGHT}"><defs>${defs}</defs>` +
    `<rect x="${left}" y="0" width="${width}" height="${HEIGHT}" fill="${silk}"/>${inside}</svg>`
  );
}
