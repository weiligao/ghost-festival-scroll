import type { Death, Moment, NameEntry, Person, Portrait, Progress, Scene, Section } from "./types";

export const EMPTY_PROGRESS: Progress = { seen: [], names: {}, deaths: {}, settled: [] };

export function sceneOfPortrait(section: Section, portrait: Portrait): Scene | undefined {
  return section.scenes.find((scene) => portrait.person !== null && scene.people.includes(portrait.person));
}

export function sceneOfDeath(section: Section, death: Death): Scene | undefined {
  return section.scenes.find((scene) => scene.deaths.includes(death.id));
}

export function deathAtMoment(section: Section, momentId: string): Death | undefined {
  return section.deaths.find((death) => death.moments.includes(momentId));
}

export function portraitOf(section: Section, personId: string): Portrait | undefined {
  return section.portraits.find((portrait) => portrait.person === personId);
}

export function isPersonSettled(section: Section, progress: Progress, personId: string): boolean {
  return section.scenes.some((scene) => scene.people.includes(personId) && progress.settled.includes(scene.id));
}

/** The names met so far: a name is known once one of the papers or voices it comes from is. */
export function knownNames(section: Section, progress: Progress): NameEntry[] {
  return section.names.filter((name) => name.sources.some((source) => progress.seen.includes(source)));
}

function portraitsOfScene(section: Section, scene: Scene): Portrait[] {
  return section.portraits.filter((portrait) => portrait.person !== null && scene.people.includes(portrait.person));
}

export interface SceneTally {
  namesWritten: number;
  namesNeeded: number;
  deathsMarked: number;
  deathsNeeded: number;
}

/** How many marks a scene has. Says nothing about whether they are right. */
export function tallyScene(section: Section, progress: Progress, scene: Scene): SceneTally {
  const portraits = portraitsOfScene(section, scene);
  return {
    namesWritten: portraits.filter((portrait) => progress.names[portrait.id] !== undefined).length,
    namesNeeded: portraits.length,
    deathsMarked: scene.deaths.filter((id) => isDeathMarked(progress, id)).length,
    deathsNeeded: scene.deaths.length,
  };
}

export function isDeathMarked(progress: Progress, deathId: string): boolean {
  const mark = progress.deaths[deathId];
  return mark?.responsible !== undefined && mark.ledBy !== undefined;
}

export function isSceneFull(section: Section, progress: Progress, scene: Scene): boolean {
  const tally = tallyScene(section, progress, scene);
  return tally.namesWritten === tally.namesNeeded && tally.deathsMarked === tally.deathsNeeded;
}

function isNameRight(section: Section, progress: Progress, portrait: Portrait): boolean {
  const name = section.names.find((entry) => entry.id === progress.names[portrait.id]);
  return name !== undefined && name.person !== null && name.person === portrait.person;
}

function isDeathRight(section: Section, progress: Progress, death: Death): boolean {
  const mark = progress.deaths[death.id];
  if (mark?.responsible === undefined || mark.ledBy === undefined) {
    return false;
  }
  const accused =
    mark.responsible === null ? null : section.portraits.find((portrait) => portrait.id === mark.responsible)?.person;
  return accused === death.responsible && death.ledBy.includes(mark.ledBy);
}

/** The dead of one place answer together: every mark in the scene must be right. */
export function doesSceneAnswer(section: Section, progress: Progress, scene: Scene): boolean {
  return (
    portraitsOfScene(section, scene).every((portrait) => isNameRight(section, progress, portrait)) &&
    section.deaths
      .filter((death) => scene.deaths.includes(death.id))
      .every((death) => isDeathRight(section, progress, death))
  );
}

/**
 * Whom the player may hold responsible for a death: someone they have named, whose place has
 * answered. People of the death's own scene count as soon as they are named, because their
 * names are judged together with the death.
 */
export function canAccuse(section: Section, progress: Progress, death: Death, portrait: Portrait): boolean {
  if (progress.names[portrait.id] === undefined || portrait.person === null) {
    return false;
  }
  return (
    isPersonSettled(section, progress, portrait.person) ||
    sceneOfPortrait(section, portrait) === sceneOfDeath(section, death)
  );
}

/** A death is accounted for when its scene has answered and the victim has a confirmed name. */
export function isDeathSolved(section: Section, progress: Progress, death: Death): boolean {
  const scene = sceneOfDeath(section, death);
  return scene !== undefined && progress.settled.includes(scene.id) && isPersonSettled(section, progress, death.victim);
}

/** The next length can be untied: every death is accounted for. Other scenes are optional. */
export function isSectionSolved(section: Section, progress: Progress): boolean {
  return section.deaths.every((death) => isDeathSolved(section, progress, death));
}

export function isHiddenStill(section: Section, progress: Progress, moment: Moment): boolean {
  if (!moment.hidden) {
    return false;
  }
  const death = section.deaths.find((entry) => entry.responsible === moment.person);
  return death === undefined || !isDeathSolved(section, progress, death);
}

/** A settled person's day in order, for the red thread. Leaves out what would give a death away. */
export function threadOf(section: Section, progress: Progress, personId: string): Moment[] {
  return section.moments
    .filter((moment) => moment.person === personId && !isHiddenStill(section, progress, moment))
    .sort((a, b) => a.slot - b.slot);
}

/** The few lines a settled person earns. The full text waits until it can't spoil a death. */
export function lifeOf(section: Section, progress: Progress, person: Person): string {
  return isSectionSolved(section, progress) ? person.life : person.lifeEarly;
}

/** Zones where every painted townsperson has answered: the landscape itself shows the truth there. */
export function settledZones(section: Section, progress: Progress): string[] {
  return section.zones
    .filter((zone) =>
      section.portraits
        .filter((portrait) => portrait.zone === zone.id && portrait.person !== null)
        .every((portrait) => portrait.person !== null && isPersonSettled(section, progress, portrait.person)),
    )
    .map((zone) => zone.id);
}
