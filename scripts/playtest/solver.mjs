// Plays with a set of noticed clues and says which answers follow from them. No guessing:
// an answer counts only when nothing else fits. Knows nothing about a particular section.

const holds = (from, noticed) => from.every((clue) => noticed.has(clue));
const anyHolds = (sets, noticed) => sets.some((set) => holds(set, noticed));

/** Can every figure still get a name of its own? (Augmenting paths.) */
function canFinish(figures, options, taken) {
  const ownerOf = new Map(taken);
  const place = (figure, tried) => {
    for (const name of options.get(figure)) {
      if (tried.has(name)) {
        continue;
      }
      tried.add(name);
      const owner = ownerOf.get(name);
      if (owner === undefined || (!taken.has(name) && place(owner, tried))) {
        ownerOf.set(name, figure);
        return true;
      }
    }
    return false;
  };
  const placed = new Set(taken.values());
  return figures.every((figure) => placed.has(figure) || place(figure, new Set()));
}

/**
 * Figure → the one name that fits, for every figure where only one does. A name that points at
 * a single figure is recognized there. Every other figure is named by elimination, which works
 * only once the names of people who aren't on the scroll are ruled out.
 */
export function solveNames(rules, figures, noticed) {
  const allowed = new Map();
  for (const { name, figures: possible, from } of rules) {
    if (holds(from, noticed)) {
      const before = allowed.get(name);
      allowed.set(name, before ? before.filter((figure) => possible.includes(figure)) : possible);
    }
  }
  const options = new Map(figures.map((figure) => [figure, []]));
  for (const [name, possible] of allowed) {
    for (const figure of possible) {
      options.get(figure)?.push(name);
    }
  }
  for (const figure of figures) {
    const recognized = options.get(figure).filter((name) => allowed.get(name).length === 1);
    if (recognized.length > 0) {
      options.set(figure, recognized);
    }
  }
  const answers = new Map();
  for (const figure of figures) {
    const fitting = options.get(figure).filter((name) => canFinish(figures, options, new Map([[name, figure]])));
    if (fitting.length === 1) {
      answers.set(figure, fitting[0]);
    }
  }
  return answers;
}

/**
 * Who is left for a killing. `proven`: the only person not ruled out. `likely`: the only one
 * not ruled out among those the player knows a motive for, which is how most people reason.
 */
export function solveCulprit(culprit, noticed) {
  if (!anyHolds(culprit.deliberate, noticed)) {
    return { proven: null, likely: null };
  }
  const atDrum = anyHolds(culprit.fellAtDrum, noticed);
  const cleared = new Set(
    culprit.cleared.filter((line) => (atDrum || !line.atDrum) && holds(line.from, noticed)).flatMap((line) => line.who),
  );
  const left = Object.keys(culprit.suspects).filter((who) => !cleared.has(who));
  const withMotive = left.filter((who) => anyHolds(culprit.suspects[who], noticed));
  return {
    proven: left.length === 1 ? left[0] : null,
    likely: withMotive.length === 1 ? withMotive[0] : null,
  };
}

export const isProven = (proof, noticed) => anyHolds(proof.sets, noticed);

/** All ways to choose `size` of the list. */
export function* choose(list, size, start = 0) {
  if (size === 0) {
    yield [];
    return;
  }
  for (let i = start; i <= list.length - size; i++) {
    for (const rest of choose(list, size - 1, i + 1)) {
      yield [list[i], ...rest];
    }
  }
}

/** The fewest clues with which `isSolved` holds, up to `most`; null if it takes more. */
export function fewestClues(clues, isSolved, most) {
  for (let size = 0; size <= most; size++) {
    for (const set of choose(clues, size)) {
      if (isSolved(new Set(set))) {
        return set;
      }
    }
  }
  return null;
}

/** The same "random" numbers on every run, so that two runs can be compared. */
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
