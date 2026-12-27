export type Joint = [x: number, y: number];

/** Joints in the figure box, facing right. A is the near side, B the far side. */
export interface Skeleton {
  head: Joint;
  hip: Joint;
  kneeA: Joint;
  footA: Joint;
  kneeB: Joint;
  footB: Joint;
  elbowA: Joint;
  handA: Joint;
  elbowB: Joint;
  handB: Joint;
}

interface Pose {
  joints: Skeleton;
  /** Turns the whole body, in degrees. */
  turn?: number;
  /** Moves a turned body down to the ground. */
  drop?: number;
  /** Seen from behind: no face. */
  back?: boolean;
  /** Everything below this line is under water. */
  waterline?: number;
}

const STAND: Skeleton = {
  head: [210, 138],
  hip: [209, 222],
  kneeA: [203, 264],
  footA: [200, 308],
  kneeB: [219, 264],
  footB: [220, 308],
  elbowA: [192, 196],
  handA: [200, 226],
  elbowB: [230, 196],
  handB: [230, 224],
};

const WALK: Partial<Skeleton> = {
  head: [214, 138],
  kneeA: [196, 262],
  footA: [180, 306],
  kneeB: [230, 262],
  footB: [240, 308],
};
const SIT: Partial<Skeleton> = {
  head: [204, 176],
  hip: [200, 256],
  kneeA: [234, 258],
  footA: [236, 308],
  kneeB: [244, 256],
  footB: [250, 308],
};

const pose = (changes: Partial<Skeleton>, rest: Omit<Pose, "joints"> = {}): Pose => ({
  joints: { ...STAND, ...changes },
  ...rest,
});

const TABLE = {
  stand: pose({}),
  walk: pose({ ...WALK, elbowA: [190, 192], handA: [206, 218], elbowB: [236, 194], handB: [252, 212] }),
  walkAway: pose(
    { ...WALK, elbowA: [188, 186], handA: [192, 156], elbowB: [236, 196], handB: [240, 222] },
    { back: true },
  ),
  attention: pose({ elbowA: [190, 194], handA: [194, 224], elbowB: [238, 194], handB: [250, 196] }),
  offer: pose({ head: [216, 142], elbowA: [226, 196], handA: [258, 190], elbowB: [238, 192], handB: [262, 184] }),
  whisper: pose({ head: [220, 144], elbowA: [226, 196], handA: [238, 158], elbowB: [236, 200], handB: [220, 222] }),
  listen: pose({ elbowA: [186, 196], handA: [196, 218], elbowB: [236, 196], handB: [226, 216] }),
  foldedArms: pose({ elbowA: [188, 200], handA: [230, 194], elbowB: [234, 202], handB: [194, 192] }),
  lookUp: pose({ head: [204, 138], elbowA: [188, 196], handA: [190, 226], elbowB: [228, 198], handB: [246, 216] }),
  shade: pose({ ...WALK, elbowA: [186, 200], handA: [196, 226], elbowB: [242, 172], handB: [226, 134] }),
  shock: pose({ head: [206, 140], elbowA: [188, 198], handA: [190, 228], elbowB: [236, 196], handB: [216, 168] }),
  push: pose(
    {
      head: [218, 142],
      kneeA: [194, 260],
      footA: [172, 306],
      kneeB: [234, 262],
      footB: [236, 308],
      elbowA: [196, 200],
      handA: [188, 224],
      elbowB: [254, 182],
      handB: [288, 180],
    },
    { back: true },
  ),
  fall: pose(
    {
      kneeA: [198, 268],
      footA: [186, 304],
      kneeB: [222, 264],
      footB: [224, 306],
      elbowA: [168, 162],
      handA: [138, 146],
      elbowB: [250, 164],
      handB: [282, 146],
    },
    { turn: 38 },
  ),
  lie: pose(
    { elbowA: [184, 150], handA: [180, 116], elbowB: [232, 182], handB: [236, 160], kneeB: [222, 268] },
    { turn: 92, drop: 52, back: true },
  ),
  crouch: pose({
    head: [230, 196],
    hip: [194, 258],
    kneeA: [232, 254],
    footA: [212, 306],
    kneeB: [240, 262],
    footB: [228, 308],
    elbowA: [236, 242],
    handA: [264, 270],
    elbowB: [246, 236],
    handB: [272, 258],
  }),
  dig: pose({
    head: [222, 180],
    hip: [196, 246],
    kneeA: [226, 266],
    footA: [206, 306],
    kneeB: [236, 268],
    footB: [230, 308],
    elbowA: [220, 222],
    handA: [228, 246],
    elbowB: [262, 212],
    handB: [296, 214],
  }),
  kneel: pose({
    head: [212, 180],
    hip: [206, 262],
    kneeA: [230, 300],
    footA: [186, 304],
    kneeB: [240, 300],
    footB: [196, 306],
    elbowA: [180, 212],
    handA: [172, 176],
    elbowB: [246, 210],
    handB: [258, 174],
  }),
  bendDown: pose({
    head: [238, 172],
    hip: [202, 232],
    elbowA: [236, 216],
    handA: [262, 226],
    elbowB: [246, 210],
    handB: [268, 218],
  }),
  bow: pose({
    head: [230, 160],
    hip: [206, 226],
    elbowA: [222, 206],
    handA: [240, 218],
    elbowB: [236, 202],
    handB: [246, 214],
  }),
  sit: pose({ ...SIT, elbowA: [188, 230], handA: [226, 236], elbowB: [226, 230], handB: [238, 226] }),
  sitTalk: pose({ ...SIT, elbowA: [190, 230], handA: [222, 238], elbowB: [230, 222], handB: [248, 196] }),
  meditate: pose({
    head: [210, 194],
    hip: [210, 276],
    kneeA: [246, 298],
    footA: [184, 302],
    kneeB: [174, 298],
    footB: [236, 302],
    elbowA: [184, 252],
    handA: [206, 274],
    elbowB: [236, 252],
    handB: [214, 274],
  }),
  recline: pose({
    head: [170, 246],
    hip: [216, 288],
    kneeA: [250, 276],
    footA: [278, 302],
    kneeB: [252, 284],
    footB: [286, 304],
    elbowA: [176, 288],
    handA: [196, 296],
    elbowB: [200, 262],
    handB: [222, 250],
  }),
  lounge: pose({
    head: [192, 206],
    hip: [196, 286],
    kneeA: [236, 268],
    footA: [256, 304],
    kneeB: [228, 282],
    footB: [270, 304],
    elbowA: [172, 256],
    handA: [164, 292],
    elbowB: [222, 246],
    handB: [240, 224],
  }),
  write: pose({
    head: [218, 154],
    hip: [204, 232],
    elbowA: [208, 214],
    handA: [240, 218],
    elbowB: [236, 208],
    handB: [262, 214],
  }),
  brace: pose({
    head: [216, 146],
    hip: [204, 226],
    elbowA: [222, 200],
    handA: [250, 220],
    elbowB: [240, 196],
    handB: [270, 218],
  }),
  lift: pose({ elbowA: [226, 184], handA: [254, 178], elbowB: [238, 178], handB: [262, 164] }),
  blow: pose({
    head: [232, 206],
    hip: [194, 264],
    kneeA: [224, 296],
    footA: [186, 306],
    kneeB: [234, 296],
    footB: [196, 308],
    elbowA: [222, 250],
    handA: [250, 266],
    elbowB: [240, 246],
    handB: [258, 258],
  }),
  paint: pose({ head: [214, 142], elbowA: [222, 192], handA: [250, 178], elbowB: [238, 200], handB: [258, 204] }),
  cut: pose({
    head: [236, 180],
    hip: [200, 234],
    elbowA: [234, 226],
    handA: [254, 256],
    elbowB: [250, 220],
    handB: [276, 246],
  }),
  carry: pose(
    { head: [226, 158], hip: [206, 230], elbowA: [196, 206], handA: [184, 228], elbowB: [228, 206], handB: [206, 226] },
    { waterline: 284 },
  ),
  ridePiggyback: pose({
    head: [204, 156],
    hip: [196, 230],
    kneeA: [226, 244],
    footA: [238, 274],
    kneeB: [230, 240],
    footB: [244, 266],
    elbowA: [214, 198],
    handA: [240, 196],
    elbowB: [222, 188],
    handB: [238, 166],
  }),
  ride: pose({
    head: [204, 108],
    hip: [200, 188],
    kneeA: [226, 206],
    footA: [222, 246],
    kneeB: [230, 200],
    footB: [230, 238],
    elbowA: [214, 164],
    handA: [238, 136],
    elbowB: [232, 160],
    handB: [254, 134],
  }),
  standOnBuffalo: pose({
    head: [206, 14],
    hip: [204, 96],
    kneeA: [198, 130],
    footA: [194, 160],
    kneeB: [214, 128],
    footB: [216, 160],
    elbowA: [186, 72],
    handA: [174, 44],
    elbowB: [236, 46],
    handB: [270, 34],
  }),
  lead: pose({ ...WALK, elbowA: [188, 192], handA: [164, 200], elbowB: [236, 196], handB: [248, 214] }),
  openHand: pose({ elbowA: [186, 194], handA: [192, 222], elbowB: [236, 200], handB: [258, 194] }),
  poleStand: pose({
    head: [210, 132],
    hip: [208, 214],
    kneeA: [198, 252],
    footA: [190, 290],
    kneeB: [222, 252],
    footB: [228, 290],
    elbowA: [194, 186],
    handA: [222, 200],
    elbowB: [232, 180],
    handB: [244, 168],
  }),
  poleReach: pose({
    head: [232, 146],
    hip: [204, 218],
    kneeA: [190, 254],
    footA: [174, 290],
    kneeB: [232, 252],
    footB: [240, 290],
    elbowA: [232, 196],
    handA: [262, 192],
    elbowB: [252, 184],
    handB: [286, 186],
  }),
  release: pose({
    head: [214, 134],
    hip: [208, 214],
    kneeA: [200, 252],
    footA: [194, 290],
    kneeB: [222, 252],
    footB: [226, 290],
    elbowA: [226, 186],
    handA: [256, 196],
    elbowB: [238, 182],
    handB: [266, 188],
  }),
  drown: pose(
    { head: [204, 268], hip: [210, 340], elbowA: [180, 296], handA: [160, 280], elbowB: [240, 250], handB: [256, 204] },
    { waterline: 290 },
  ),
} satisfies Record<string, Pose>;

export type PoseName = keyof typeof TABLE;

export const POSES: Record<PoseName, Pose> = TABLE;
