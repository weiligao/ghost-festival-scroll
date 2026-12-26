import type { Hand, Label, Section } from "@/lib/types";
import { NAMES } from "./names1";
import story from "./section1.json";

/**
 * The First Section as the game needs it. The story file also holds the author's proofs and
 * notes; this leaves them out, so they are not sent to the player's browser.
 */

const HANDS: Record<string, Hand> = { D7: "commissioner", D8: "copyist", D9: "father" };

const SCENE_NAMES: Record<string, string> = {
  SC1: "The dyke foot",
  SC2: "The road and the bun stall",
  SC3: "The shrine and the tally hut",
  SC4: "The sluice and the meadow",
};

/** What the player can look at to judge a death: the fall and the body, or the drowning. */
const DEATHS: Record<string, { title: string; moments: string[] }> = {
  X1: { title: "The man who fell from the crown", moments: ["T17", "T27"] },
  X2: { title: "The man in the sluice race", moments: ["T35"] },
};

interface PaperEntry {
  id: string;
  text: string;
  on?: string;
}

const papers = story.documents.map((document) => {
  const entries: PaperEntry[] = document.entries;
  return { ...document, entries };
});

const strokes: Label[] = story.portraits
  .filter((portrait) => portrait.person !== null)
  .map((portrait, index) => ({
    id: `stroke-${portrait.id}`,
    on: portrait.id,
    hand: "copyist",
    text: String(index + 1),
  }));

const labels: Label[] = papers.flatMap((document) =>
  document.entries
    .filter((entry): entry is PaperEntry & { on: string } => entry.on !== undefined && entry.on !== "all")
    .map((entry) => ({ id: entry.id, on: entry.on, hand: HANDS[document.id] ?? "print", text: entry.text })),
);

export const SECTION_ONE: Section = {
  id: "section-1",
  title: "The East Dyke",
  lyric: story.meta.lyric,
  opening: story.meta.storytellerOpen,
  closing: story.meta.storytellerClose,
  zones: story.zones.map((zone) => ({ id: zone.id, name: zone.name, from: zone.xFrom, to: zone.xTo })),
  portraits: story.portraits.map((portrait) => ({
    id: portrait.id,
    person: portrait.person,
    zone: portrait.zone,
    seen: portrait.pose,
  })),
  moments: story.moments.map((moment) => ({
    id: moment.id,
    person: moment.person,
    zone: moment.zone,
    slot: moment.slot,
    seen: moment.seen,
    heard: moment.heard,
    hidden: "identityHidden" in moment,
  })),
  people: story.persons.map((person) => ({
    id: person.id,
    life: person.life,
    lifeEarly: person.lifeEarly ?? person.life,
  })),
  scenes: story.scenes.map((scene) => ({
    id: scene.id,
    name: SCENE_NAMES[scene.id] ?? scene.name,
    people: scene.slips,
    deaths: scene.deaths,
  })),
  deaths: story.deaths.map((death) => ({
    id: death.id,
    victim: death.victim,
    title: DEATHS[death.id]?.title ?? "",
    moments: DEATHS[death.id]?.moments ?? [death.moment],
    responsible: death.responsible,
    ledBy: [death.ledBy, ...death.ledByAlso],
    truth: death.truth,
  })),
  papers: papers.map((document) => ({
    id: document.id,
    title: document.title,
    from: document.hint ? "" : document.from,
    hand: HANDS[document.id] ?? "print",
    entries: document.entries.filter((entry) => entry.on === undefined).map(({ id, text }) => ({ id, text })),
  })),
  labels: [...strokes, ...labels],
  names: NAMES,
};
