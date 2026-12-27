/** One stretch of the scroll, as the game needs it. Built from the story data in src/content/. */
export interface Section {
  id: string;
  title: string;
  lyric: string[];
  opening: string;
  closing: string;
  zones: Zone[];
  /** Figures on the painted surface: each townsperson once, and those who don't belong. */
  portraits: Portrait[];
  /** What the horn shows: the same people at the moments of their day. */
  moments: Moment[];
  people: Person[];
  scenes: Scene[];
  deaths: Death[];
  papers: Paper[];
  /** Marks earlier viewers left beside figures, visible in the horn's light. */
  labels: Label[];
  names: NameEntry[];
}

export interface Zone {
  id: string;
  name: string;
  /** Units from the right-hand (east) edge; the scroll reads right to left. */
  from: number;
  to: number;
}

export interface Portrait {
  id: string;
  /** Null for a figure who is not one of the townspeople. */
  person: string | null;
  zone: string;
  seen: string;
}

export interface Moment {
  id: string;
  person: string;
  zone: string;
  /** Order in the day. Never shown to the player. */
  slot: number;
  seen: string;
  heard: string;
  /** Nobody can tell who this is until the death it belongs to is settled. */
  hidden: boolean;
}

export interface Person {
  id: string;
  /** Shown when their scene settles, while a death is still open. Gives nothing away. */
  lifeEarly: string;
  /** Shown once every death in the section is accounted for. */
  life: string;
}

/** A place on the scroll with the people who belong to it. They answer together or not at all. */
export interface Scene {
  id: string;
  name: string;
  people: string[];
  deaths: string[];
}

export interface Death {
  id: string;
  victim: string;
  title: string;
  /** The moments on which this death can be marked. */
  moments: string[];
  /** The person who did it with their own hands or by direct order; null when nobody did. */
  responsible: string | null;
  /** Any of these earlier moments is a right answer to "what led to it". */
  ledBy: string[];
  truth: string;
}

export interface Paper {
  id: string;
  title: string;
  from: string;
  hand: Hand;
  entries: { id: string; text: string }[];
}

export type Hand = "print" | "commissioner" | "copyist" | "father";

export interface Label {
  id: string;
  /** Portrait or moment the mark stands beside. */
  on: string;
  hand: Hand;
  text: string;
}

/** A name the player can write, once one of its sources has been seen or read. */
export interface NameEntry {
  id: string;
  text: string;
  person: string | null;
  sources: string[];
  /** The paper or voice it came from, for grouping the list. */
  group: string;
}

/** `null` means "nobody's doing"; `undefined` means not marked yet. */
export interface DeathMark {
  responsible?: string | null;
  ledBy?: string;
}

/** Everything the player has done in a section. This is what gets saved. */
export interface Progress {
  /** Moments looked at and papers read, by id. */
  seen: string[];
  /** Portrait id → name entry id. */
  names: Record<string, string>;
  /** Death id → mark. */
  deaths: Record<string, DeathMark>;
  settled: string[];
}
