// What a player can conclude from each clue of the First Section, for scripts/playtest.mjs.
//
// Written by hand: it is the author's judgment of what a clue says, not something the script
// can find out. When a clue changes in src/content/section1.json, change it here too.
//
// `from` lists the clues needed together; empty means the name itself or the painting says
// so. The painted figures (S01…) are always in front of the player when they write a name,
// so they are not counted as clues. That a figure under the horn is the same person as a
// painted one is taken as recognized, which on screen is the player's work too.

const MEN = ["S04", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13"];

/** A name belongs to one of these figures, or to nobody on the scroll. */
export const NAMES = [
  // What the name alone suggests, with the heading it is listed under.
  { name: "widow-shen", figures: ["S01", "S02", "S03"], from: [] },
  { name: "ma", figures: ["S01", "S02", "S03"], from: [] },
  { name: "hua", figures: ["S01", "S02"], from: [] },
  { name: "fang", figures: ["S06"], from: [] },
  { name: "wuchen", figures: ["S04"], from: [] },
  { name: "pu", figures: ["S09", "S12"], from: [] },
  { name: "ruan", figures: ["S09", "S10", "S11"], from: [] },
  { name: "shuisheng", figures: MEN, from: [] },
  { name: "shen-zhong", figures: ["S06", "S09", "S10", "S11"], from: [] },
  { name: "cao-si", figures: ["S06", "S09", "S10", "S11"], from: [] },
  { name: "geng-ba", figures: ["S06", "S09", "S10", "S11"], from: [] },
  { name: "dou-wu", figures: ["S06", "S09", "S10", "S11"], from: [] },
  { name: "lei-meng", figures: ["S07", "S08"], from: [] },
  { name: "niu-er", figures: ["S07", "S08"], from: [] },
  { name: "hu-da", figures: ["S07", "S08"], from: [] },
  { name: "shen-mo", figures: MEN, from: [] },
  { name: "wei-yan", figures: MEN, from: [] },
  { name: "gu-shan", figures: MEN, from: [] },

  // The dyke foot.
  { name: "shen-zhong", figures: ["S11"], from: ["D2.men"] },
  { name: "shen-zhong", figures: ["S11"], from: ["D5.a"] },
  { name: "shen-zhong", figures: ["S11"], from: ["D4.shen"] },
  { name: "shen-zhong", figures: ["S11"], from: ["T14", "T40"] },
  { name: "cao-si", figures: ["S09"], from: ["D2.men"] },
  { name: "geng-ba", figures: ["S10"], from: ["D2.men", "T28"] },
  { name: "geng-ba", figures: ["S10"], from: ["D2.men", "T02"] },
  { name: "geng-ba", figures: ["S10"], from: ["T42", "T35"] },

  // The road and the bun stall.
  { name: "widow-shen", figures: ["S01"], from: ["D5.a"] },
  { name: "ma", figures: ["S03"], from: ["D5.a"] },
  { name: "ma", figures: ["S03"], from: ["T41"] },
  { name: "hua", figures: ["S02"], from: ["T14"] },

  // The shrine and the tally hut.
  { name: "lei-meng", figures: ["S07"], from: ["D3.men"] },

  // The sluice and the meadow.
  { name: "niu-er", figures: ["S08"], from: ["D3.men"] },
  { name: "pu", figures: ["S12"], from: ["D4.pu"] },
  { name: "pu", figures: ["S12"], from: ["T21"] },
  { name: "shuisheng", figures: ["S13"], from: ["D4.boy"] },

  // People who are named but not on the scroll.
  { name: "dou-wu", figures: [], from: ["D2.sick"] },
  { name: "hu-da", figures: [], from: ["D3.leave"] },
  { name: "ruan", figures: [], from: ["D4.ruan"] },
  { name: "shen-mo", figures: [], from: ["D1.a"] },
  { name: "wei-yan", figures: [], from: ["D7.a"] },
  { name: "gu-shan", figures: [], from: ["D8.a"] },
];

/**
 * Who pushed the mason. A suspect is ruled out by any one line of `cleared`. The ones marked
 * `atDrum` hold only for a player who knows that he fell while the drum was sounding.
 */
export const CULPRIT = {
  death: "X1",
  /** Clues that show it was no accident. */
  deliberate: [["T18"], ["T21"]],
  fellAtDrum: [["T20"], ["D9.e"]],
  /** Everyone it could be, with the clues that give them a reason to want him dead. */
  suspects: {
    P_lei: [["T12"], ["T10", "T13"]],
    P_fang: [["T12"], ["T10", "D6.a"]],
    P_geng: [["D2.cao"], ["T28"], ["D7.b"]],
    P_zhong: [["T05", "T19"]],
    P_niu: [["D3.post"]],
    P_monk: [["T43", "T09"]],
    P_pu: [],
    P_boy: [],
    P_mother: [],
    P_hua: [],
    P_ma: [],
    P_painter: [["T08", "M3"]],
    "hu-da": [],
    "dou-wu": [],
  },
  cleared: [
    { who: ["P_fang", "P_painter"], from: ["T46"], atDrum: true },
    { who: ["P_fang", "P_painter"], from: ["M5"], atDrum: true },
    { who: ["P_niu"], from: ["T22", "T23"], atDrum: true },
    { who: ["P_niu"], from: ["T22", "D4.lei"], atDrum: true },
    // The bun seller tells "soldier" to sit at the drum; the slate says which soldier comes.
    { who: ["P_niu"], from: ["T23", "D4.lei"], atDrum: true },
    // The buns he carries back "had only just come up", and none do before the drum.
    { who: ["P_niu"], from: ["T34", "T03"], atDrum: true },
    { who: ["P_niu"], from: ["T34", "T23"], atDrum: true },
    { who: ["P_ma"], from: ["T23"], atDrum: true },
    { who: ["P_geng", "P_hua"], from: ["T25"], atDrum: true },
    { who: ["P_geng", "P_hua"], from: ["T41"], atDrum: true },
    { who: ["P_monk"], from: ["T26"], atDrum: true },
    { who: ["P_mother", "P_monk"], from: ["T47"], atDrum: true },
    { who: ["P_zhong"], from: ["T19"] },
    { who: ["P_pu"], from: ["T20"] },
    { who: ["P_pu"], from: ["T21"] },
    { who: ["P_boy"], from: ["T21"] },
    // "The other man's chest": whoever pushes is a grown man.
    { who: ["P_ma", "P_hua", "P_mother", "P_boy"], from: ["T18"] },
    { who: ["hu-da"], from: ["D3.leave"] },
    { who: ["dou-wu"], from: ["D2.sick"] },
  ],
};

/** The other answers: any one of these sets of clues is enough. */
export const PROOFS = [
  { answer: "X1 led by", sets: [["T12"], ["T10", "T13"], ["T10", "D6.a"], ["T08", "T18"]] },
  { answer: "X2 nobody", sets: [["T36"], ["T35", "T37"], ["T35", "T38"]] },
  { answer: "X2 led by", sets: [["T31"], ["T33"]] },
];
