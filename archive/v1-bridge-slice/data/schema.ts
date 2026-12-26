// Data schema for The Ghost Festival Scroll (中元上河图).
// One mystery (a scroll section, or the whole scroll) is one `Mystery` object.
// Everything the player can see is in `figures`, `objects` and `documents`;
// everything the player must work out is in `persons`, `incidents` and the
// `person` / `hour` fields of each figure.

/** The twelve double-hours. Index 0 = zi (23:00-01:00). */
export type Hour =
  | "zi" | "chou" | "yin" | "mao" | "chen" | "si"
  | "wu" | "wei" | "shen" | "you" | "xu" | "hai";

/** 天 nobody meant it / 人 a living person meant it / 鬼 the dead did it. */
export type Verdict = "tian" | "ren" | "gui";

export type Truth = "true" | "partial" | "mistaken" | "lie";

export type Id = string;

export interface Zone {
  id: Id;
  name: string;
  /** Extent along the scroll, 0 = right-hand edge (where reading starts), 100 = left edge. */
  xFrom: number;
  xTo: number;
  description: string;
}

export interface VocabEntry {
  id: Id;
  text: string;
}

export interface Person {
  id: Id;
  name: { zh: string; pinyin: string; gloss: string };
  trade: string;
  tier: "principal" | "secondary" | "minor" | "ghost";
  /** Life-slip blank: what they wanted today. Refers to vocab.wants. */
  want: Id;
  /** Life-slip blank: what became of them. Refers to vocab.fates. */
  fate: Id;
  /** The biography that inks in once the slip is complete. The reward. */
  slipProse: string;
}

/** One painted appearance of a person at one moment. */
export interface Figure {
  id: Id;
  /** ANSWER: who this is. Never shown to the player. */
  person: Id;
  /** ANSWER: when this moment happens. Never shown to the player. */
  hour: Hour;
  zone: Id;
  x: number;
  plane: "bank" | "river" | "indoors";
  /** Authored attributes. Identity clues live here, not in a generated face. */
  look: { head: string; garment: string; prop: string; build: string };
  /** Time cues carried on the figure, since ink painting has no lighting. */
  cues: {
    mud: boolean;
    rain: "hat" | "cape" | "umbrella" | "awning" | "indoors" | null;
    lantern: "none" | "lit" | "unlit";
  };
  /** Close-up: what an onlooker sees. */
  seen: string;
  /** One line overheard, unattributed. Empty string if silent. */
  heard: string;
  /** What the rhino-horn lamp adds, if anything. */
  lamp?: string;
  /** Visible only under the lamp. */
  yinOnly?: boolean;
  /** Painted walking, but already dead at this hour. */
  deadWhenPainted?: boolean;
}

/** Something painted that is not a person: a sign, a dropped thing, a boat. */
export interface SceneObject {
  id: Id;
  zone: Id;
  x: number;
  /** Set for things that recur as a clock (the barge, the effigy). ANSWER. */
  hour?: Hour;
  name: string;
  seen: string;
  lamp?: string;
}

export interface DocumentEntry {
  id: Id;
  text: string;
  /** ANSWER: how far this entry can be trusted. */
  truth: Truth;
}

export interface Document {
  id: Id;
  title: string;
  kind:
    | "notice" | "register" | "ledger" | "deposition"
    | "inquest" | "colophon" | "ordinance" | "receipt" | "list";
  author: string;
  entries: DocumentEntry[];
}

/** One card the player must complete. Seals only when every slot is right. */
export interface Incident {
  id: Id;
  /** Neutral title shown on the blank card. */
  title: string;
  zone: Id;
  hour: Hour;
  participants: Id[];
  causes: Id[];
  verdict: Verdict;
  /** What the town believes, where that differs from the truth. */
  believed?: { verdict: Verdict; note: string };
  /** The moment itself is not painted; it is known from documents. */
  offScroll?: boolean;
  truth: string;
}

/** A reference to a figure, object or document entry (e.g. "F14", "O_shoe", "D6.old"). */
export type ClueRef = string;

/** Proof that one answer is reachable. Authoring rule: at least two sources. */
export interface Derivation {
  /** e.g. "I4.verdict", "P_liu.identity", "F28.person". */
  target: string;
  sources: ClueRef[];
  reasoning: string;
}

export interface Mystery {
  meta: {
    title: string;
    section: string;
    hoursUsed: Hour[];
    cueRules: string[];
    notes: string[];
  };
  zones: Zone[];
  vocab: { wants: VocabEntry[]; fates: VocabEntry[] };
  persons: Person[];
  figures: Figure[];
  objects: SceneObject[];
  documents: Document[];
  incidents: Incident[];
  derivations: Derivation[];
  solveOrder: string[];
  redHerrings: string[];
}
