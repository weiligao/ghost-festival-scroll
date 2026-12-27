import { describe, expect, it } from "vitest";
import { SECTION_ONE as section } from "@/content/section1";
import {
  canAccuse,
  deathAtMoment,
  doesSceneAnswer,
  EMPTY_PROGRESS,
  isDeathSolved,
  isHiddenStill,
  isSceneFull,
  isSectionSolved,
  knownNames,
  lifeOf,
  portraitOf,
  sceneOfDeath,
  settledZones,
  tallyScene,
  threadOf,
} from "./rules";
import type { Death, Progress, Scene } from "./types";

function must<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) {
    throw new Error("Missing in the section");
  }
  return value;
}

const nameFor = (person: string | null) => must(section.names.find((entry) => entry.person === person)).id;

const allNames = Object.fromEntries(
  section.portraits.filter((entry) => entry.person !== null).map((entry) => [entry.id, nameFor(entry.person)]),
);
const allDeaths: Progress["deaths"] = Object.fromEntries(
  section.deaths.map((death) => [
    death.id,
    {
      responsible: death.responsible === null ? null : must(portraitOf(section, death.responsible)).id,
      ledBy: must(death.ledBy[0]),
    },
  ]),
);
const solved: Progress = {
  seen: [],
  names: allNames,
  deaths: allDeaths,
  settled: section.scenes.map((scene) => scene.id),
};
const deathScene = must(section.scenes.find((scene) => scene.deaths.length > 0));
const murder = must(section.deaths.find((death) => death.responsible !== null));
const mischance = must(section.deaths.find((death) => death.responsible === null));

/** The full solution with one mark changed. */
const withName = (portrait: string, name: string): Progress => ({
  ...solved,
  names: { ...allNames, [portrait]: name },
});
const withDeath = (death: Death, mark: Progress["deaths"][string]): Progress => ({
  ...solved,
  deaths: { ...allDeaths, [death.id]: mark },
});

describe("a scene's answer", () => {
  it("comes for every scene when all its marks are right", () => {
    expect(section.scenes.filter((scene) => !doesSceneAnswer(section, solved, scene))).toEqual([]);
  });

  it("stays away when any single name in the scene is wrong", () => {
    const wronglyAnswered = section.scenes.flatMap((scene: Scene) =>
      scene.people
        .map((person) => must(portraitOf(section, person)))
        .flatMap((portrait) =>
          section.names
            .filter((name) => name.person !== portrait.person)
            .filter((name) => doesSceneAnswer(section, withName(portrait.id, name.id), scene)),
        ),
    );
    expect(wronglyAnswered).toEqual([]);
  });

  it("stays away when the wrong person is held responsible", () => {
    const others = section.portraits.filter((portrait) => portrait.person !== murder.responsible);
    const accepted = others.filter((portrait) =>
      doesSceneAnswer(section, withDeath(murder, { ...allDeaths[murder.id], responsible: portrait.id }), deathScene),
    );
    expect(accepted).toEqual([]);
    expect(
      doesSceneAnswer(section, withDeath(murder, { ...allDeaths[murder.id], responsible: null }), deathScene),
    ).toBe(false);
  });

  it("accepts any earlier moment on the chain and nothing off it", () => {
    for (const death of section.deaths) {
      const accepted = section.moments
        .map((moment) => moment.id)
        .filter((ledBy) =>
          doesSceneAnswer(
            section,
            withDeath(death, { ...allDeaths[death.id], ledBy }),
            must(sceneOfDeath(section, death)),
          ),
        );
      expect([...accepted].sort()).toEqual([...death.ledBy].sort());
    }
  });

  it("isn't asked for before every mark is made", () => {
    const partial = withDeath(murder, { responsible: null });
    expect(isSceneFull(section, partial, deathScene)).toBe(false);
    expect(isSceneFull(section, solved, deathScene)).toBe(true);
    expect(doesSceneAnswer(section, partial, deathScene)).toBe(false);
  });
});

describe("tallyScene", () => {
  it("counts marks whether they are right or wrong", () => {
    const portrait = must(portraitOf(section, must(deathScene.people[0])));
    const wrong = must(section.names.find((name) => name.person === null)).id;
    const tally = tallyScene(section, { ...EMPTY_PROGRESS, names: { [portrait.id]: wrong } }, deathScene);
    expect(tally).toEqual({ namesWritten: 1, namesNeeded: 3, deathsMarked: 0, deathsNeeded: 2 });
  });
});

describe("knownNames", () => {
  it("offers nothing until a source has been read or heard", () => {
    expect(knownNames(section, EMPTY_PROGRESS)).toEqual([]);
    const name = must(section.names[0]);
    expect(knownNames(section, { ...EMPTY_PROGRESS, seen: [must(name.sources[0])] })).toContain(name);
  });
});

describe("canAccuse", () => {
  const culprit = must(portraitOf(section, must(murder.responsible)));

  it("needs the culprit's name and an answer from the place they belong to", () => {
    expect(canAccuse(section, EMPTY_PROGRESS, murder, culprit)).toBe(false);
    const named = { ...EMPTY_PROGRESS, names: allNames };
    expect(canAccuse(section, named, murder, culprit)).toBe(false);
    expect(canAccuse(section, solved, murder, culprit)).toBe(true);
  });

  it("allows people of the death's own scene as soon as they are named", () => {
    const local = must(portraitOf(section, must(deathScene.people[0])));
    expect(canAccuse(section, { ...EMPTY_PROGRESS, names: allNames }, murder, local)).toBe(true);
  });

  it("never allows someone who doesn't belong in the town", () => {
    const outsider = must(section.portraits.find((portrait) => portrait.person === null));
    expect(canAccuse(section, withName(outsider.id, "fang"), murder, outsider)).toBe(false);
  });
});

describe("the end of the section", () => {
  it("needs both deaths, but not the bystanders", () => {
    const optional = section.scenes.filter((scene) => {
      const settled = section.scenes.filter((other) => other !== scene).map((other) => other.id);
      return isSectionSolved(section, { ...solved, settled });
    });
    expect(isSectionSolved(section, EMPTY_PROGRESS)).toBe(false);
    expect(isSectionSolved(section, solved)).toBe(true);
    expect(optional.map((scene) => scene.name)).toContain("The road and the bun stall");
    expect(optional).not.toContain(deathScene);
  });
});

describe("what is held back until a death is solved", () => {
  const hidden = must(section.moments.find((moment) => moment.hidden));
  const early: Progress = { ...solved, settled: section.scenes.filter((s) => s !== deathScene).map((s) => s.id) };

  it("keeps the culprit's hidden moment out of their thread", () => {
    expect(isHiddenStill(section, early, hidden)).toBe(true);
    expect(threadOf(section, early, hidden.person)).not.toContain(hidden);
    expect(threadOf(section, solved, hidden.person)).toContain(hidden);
  });

  it("tells a person's full story only at the end", () => {
    const culprit = must(section.people.find((person) => person.id === murder.responsible));
    expect(culprit.life).not.toBe(culprit.lifeEarly);
    expect(lifeOf(section, early, culprit)).toBe(culprit.lifeEarly);
    expect(lifeOf(section, solved, culprit)).toBe(culprit.life);
  });

  it("solves a death with its scene", () => {
    expect(isDeathSolved(section, early, mischance)).toBe(false);
    expect(isDeathSolved(section, solved, mischance)).toBe(true);
    expect(deathAtMoment(section, must(mischance.moments[0]))).toBe(mischance);
  });
});

describe("settledZones", () => {
  it("changes the landscape only where everyone has answered", () => {
    expect(settledZones(section, { ...solved, settled: [] })).toEqual([]);
    expect(settledZones(section, solved)).toEqual(section.zones.map((zone) => zone.id));
  });
});
