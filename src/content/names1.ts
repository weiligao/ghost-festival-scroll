import type { NameEntry } from "@/lib/types";

/** The names the player can read or hear in the First Section, including people who are not on the scroll. */
export const NAMES: NameEntry[] = [
  { id: "shen-zhong", text: "Shen Zhong", person: "P_zhong", sources: ["D2", "D5"], group: "Labor tally" },
  { id: "cao-si", text: "Cao Si", person: "P_cao", sources: ["D2"], group: "Labor tally" },
  { id: "geng-ba", text: "Geng Ba", person: "P_geng", sources: ["D2"], group: "Labor tally" },
  { id: "dou-wu", text: "Dou Wu", person: null, sources: ["D2"], group: "Labor tally" },
  { id: "lei-meng", text: "Lei Meng", person: "P_lei", sources: ["D3"], group: "Garrison roll" },
  { id: "niu-er", text: "Niu Er", person: "P_niu", sources: ["D3"], group: "Garrison roll" },
  { id: "hu-da", text: "Hu Da", person: null, sources: ["D3"], group: "Garrison roll" },
  { id: "fang", text: "Clerk Fang", person: "P_fang", sources: ["D2", "D4", "D6"], group: "Bun seller’s slate" },
  { id: "wuchen", text: "Brother Wuchen", person: "P_monk", sources: ["D4"], group: "Bun seller’s slate" },
  { id: "shuisheng", text: "Shuisheng", person: "P_boy", sources: ["D4"], group: "Bun seller’s slate" },
  { id: "pu", text: "Old Pu", person: "P_pu", sources: ["D4", "T21"], group: "Bun seller’s slate" },
  { id: "hua", text: "Granny Hua", person: "P_hua", sources: ["D4", "T14"], group: "Bun seller’s slate" },
  { id: "ruan", text: "Carter Ruan", person: null, sources: ["D4"], group: "Bun seller’s slate" },
  { id: "widow-shen", text: "Widow Shen", person: "P_mother", sources: ["D5"], group: "Betrothal card" },
  { id: "ma", text: "Auntie Ma", person: "P_ma", sources: ["D5", "T41"], group: "Betrothal card" },
  { id: "shen-mo", text: "Shen Mo", person: null, sources: ["D1"], group: "Loose papers" },
  { id: "wei-yan", text: "Wei Yan", person: null, sources: ["D7"], group: "Loose papers" },
  { id: "gu-shan", text: "Gu Shan", person: null, sources: ["D8"], group: "Loose papers" },
];
