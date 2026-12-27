// Plays the First Section without a person or a language model, and reports how solvable,
// robust and guessable it is. Run with: npm run playtest
//
// It uses the game's own rules, and scripts/playtest/evidence1.mjs for what each clue tells
// a player. Fails when an answer can't be reached, when an answer that follows isn't the one
// the game accepts, or when a scene gives itself away. It can't say whether the puzzle is
// fun, or whether a clue is worded clearly enough to be understood as the evidence assumes.
import "./playtest/load-ts.mjs";
import { CULPRIT, NAMES, PROOFS } from "./playtest/evidence1.mjs";
import { fewestClues, isProven, seededRandom, solveCulprit, solveNames } from "./playtest/solver.mjs";

const { SECTION_ONE: section } = await import("../src/content/section1.ts");
const { canAccuse, doesSceneAnswer, portraitOf, sceneOfDeath } = await import("../src/lib/rules.ts");

const RUNS = 1000;
/** A guess: choosing from a list, then the pause before the dead answer. */
const SECONDS_PER_TRY = 8;

const problems = [];
const say = (line = "") => console.log(line);
const nameText = (id) => section.names.find((name) => name.id === id)?.text ?? id;
const percent = (share) => `${Math.round(share * 100)}%`.padStart(5);
const time = (tries) => {
  const minutes = (tries * SECONDS_PER_TRY) / 60;
  return minutes < 90 ? `${Math.max(1, Math.round(minutes))} min` : `${Math.round(minutes / 60)} hours`;
};

// The evidence must be about this section.
const clueIds = new Set([
  ...section.moments.map((moment) => moment.id),
  ...section.papers.flatMap((paper) => paper.entries.map((entry) => entry.id)),
  ...section.labels.map((label) => label.id),
]);
const used = new Set([
  ...NAMES.flatMap((rule) => rule.from),
  ...[...CULPRIT.deliberate, ...CULPRIT.fellAtDrum, ...Object.values(CULPRIT.suspects).flat()].flat(),
  ...CULPRIT.cleared.flatMap((line) => line.from),
  ...PROOFS.flatMap((proof) => proof.sets.flat()),
]);
const portraits = section.portraits.filter((portrait) => portrait.person !== null);
const figures = portraits.map((portrait) => portrait.id);
for (const clue of used) {
  if (!clueIds.has(clue)) {
    problems.push(`The evidence names clue ${clue}, which the section doesn't have.`);
  }
}
for (const name of section.names) {
  if (!NAMES.some((rule) => rule.name === name.id)) {
    problems.push(`The evidence says nothing about the name ${name.text}.`);
  }
}
for (const rule of NAMES) {
  const known = section.names.some((name) => name.id === rule.name);
  if (!known || rule.figures.some((figure) => !figures.includes(figure))) {
    problems.push(`The evidence for ${rule.name} names something the section doesn't have.`);
  }
}

// Every answer the player has to give, and whether a set of noticed clues is enough for it.
const rightName = new Map(
  portraits.map((portrait) => [portrait.id, section.names.find((name) => name.person === portrait.person)?.id]),
);
const murder = section.deaths.find((death) => death.id === CULPRIT.death);
const answers = [
  ...figures.map((figure) => ({
    label: nameText(rightName.get(figure)),
    figure,
    solved: (noticed) => solveNames(NAMES, figures, noticed).get(figure) === rightName.get(figure),
  })),
  {
    label: `${CULPRIT.death} culprit, likely`,
    solved: (noticed) => solveCulprit(CULPRIT, noticed).likely === murder.responsible,
  },
  {
    label: `${CULPRIT.death} culprit, proven`,
    solved: (noticed) => solveCulprit(CULPRIT, noticed).proven === murder.responsible,
  },
  ...PROOFS.map((proof) => ({ label: proof.answer, solved: (noticed) => isProven(proof, noticed) })),
];

// 1. A player who misses nothing.
say(`${section.title}: ${figures.length} names, ${section.deaths.length} deaths, ${used.size} clues that matter`);
say();
say("1. A player who notices everything");
const unsolved = answers.filter((answer) => !answer.solved(used));
for (const answer of unsolved) {
  problems.push(`"${answer.label}" can't be reached, even with every clue.`);
}
const found = solveNames(NAMES, figures, used);
const progress = {
  seen: [],
  names: Object.fromEntries(found),
  deaths: Object.fromEntries(
    section.deaths.map((death) => [
      death.id,
      {
        responsible: death.responsible === null ? null : portraitOf(section, death.responsible).id,
        ledBy: death.ledBy[0],
      },
    ]),
  ),
  settled: [],
};
for (const scene of section.scenes) {
  if (!doesSceneAnswer(section, progress, scene)) {
    problems.push(`The names that follow from the clues don't settle "${scene.name}".`);
  }
}
say(`   reaches ${answers.length - unsolved.length} of ${answers.length} answers without guessing`);

// 2. The shortest way to each answer.
say();
say("2. The shortest way to each answer (clues beside the painted figure itself)");
const clues = [...used].sort();
const nameClues = clues.filter((clue) => NAMES.some((rule) => rule.from.includes(clue)));
const culpritClues = clues.filter((clue) =>
  [
    ...CULPRIT.deliberate,
    ...CULPRIT.fellAtDrum,
    ...Object.values(CULPRIT.suspects).flat(),
    ...CULPRIT.cleared.map((line) => line.from),
  ]
    .flat()
    .includes(clue),
);
const shortest = new Map();
for (const answer of answers) {
  const isCulprit = answer.label.includes("culprit");
  const others = isCulprit ? culpritClues : clues;
  const relevant = answer.figure ? nameClues : others;
  const set = fewestClues(relevant, answer.solved, isCulprit ? 4 : 3);
  shortest.set(answer.label, set);
  const way = set === null ? "more than can be stumbled on" : set.join(" + ") || "the name and the painting say it";
  say(`   ${answer.label.padEnd(22)} ${set === null ? "5+" : `${set.length} `}  ${way}`);
}
for (const scene of section.scenes) {
  const names = portraits.filter((portrait) => scene.people.includes(portrait.person));
  if (names.every((portrait) => shortest.get(nameText(rightName.get(portrait.id)))?.length === 0)) {
    problems.push(`"${scene.name}" can be named from the painting alone.`);
  }
}

// 3. One clue overlooked.
say();
say("3. Clues that can't be overlooked (nothing else leads to the same answer)");
const hangs = new Map();
for (const clue of clues) {
  const without = new Set(used);
  without.delete(clue);
  for (const answer of answers) {
    if (!answer.solved(without)) {
      hangs.set(answer.label, [...(hangs.get(answer.label) ?? []), clue]);
    }
  }
}
for (const [label, needed] of hangs) {
  say(`   ${label.padEnd(22)} ${needed.join(", ")}`);
}
if (hangs.size === 0) {
  say("   none");
}

// 4. Players who miss things.
say();
say(`4. Players who miss things (share of ${RUNS} players who can work it out)`);
const attention = [0.9, 0.75, 0.5];
say(`   ${"clues noticed".padEnd(22)} ${attention.map(percent).join("  ")}`);
const random = seededRandom(1);
const crowds = attention.map((chance) =>
  Array.from({ length: RUNS }, () => new Set(clues.filter(() => random() < chance))),
);
for (const answer of answers) {
  const shares = crowds.map((crowd) => crowd.filter((noticed) => answer.solved(noticed)).length / RUNS);
  say(`   ${answer.label.padEnd(22)} ${shares.map(percent).join("  ")}`);
}

// 5. Players who only guess.
say();
say(`5. Guessing (at about ${SECONDS_PER_TRY} seconds a try, every possibility once)`);
let names = section.names.length;
for (const scene of [...section.scenes].sort((a, b) => a.deaths.length - b.deaths.length)) {
  const size = scene.people.length;
  const tries = Array.from({ length: size }, (_, i) => names - i).reduce((product, n) => product * n, 1);
  say(`   ${scene.name.padEnd(30)} names only: ${tries.toLocaleString("en-US")} tries, ${time(tries)}`);
  say(`   ${"".padEnd(30)} all but one name known: ${names - size + 1} tries, ${time(names - size + 1)}`);
  names -= size;
}
const settled = section.scenes.filter((scene) => scene.deaths.length === 0).map((scene) => scene.id);
for (const death of section.deaths) {
  const scene = sceneOfDeath(section, death);
  const culprits = portraits.filter((portrait) => canAccuse(section, { ...progress, settled }, death, portrait));
  const accepts = (mark) =>
    doesSceneAnswer(
      section,
      { ...progress, deaths: { ...progress.deaths, [death.id]: { ...progress.deaths[death.id], ...mark } } },
      scene,
    );
  const causes = section.moments.filter((moment) => accepts({ ledBy: moment.id }));
  const options = culprits.length + 1;
  say(`   ${death.title}`);
  say(`   ${"".padEnd(30)} everything known but who: ${options} tries, ${time(options)}`);
  say(
    `   ${"".padEnd(30)} everything known but why: ${causes.length} of ${section.moments.length} moments are right, about ${Math.ceil((section.moments.length + 1) / (causes.length + 1))} tries`,
  );
}

say();
if (problems.length > 0) {
  say(`FAILED: ${problems.length} problem(s)`);
  for (const problem of problems) {
    say(`  - ${problem}`);
  }
  process.exit(1);
}
say("OK: every answer can be reached without guessing, and none of the scenes gives itself away.");
