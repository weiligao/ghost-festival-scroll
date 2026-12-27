import { describe, expect, it } from "vitest";
import { fewestClues, solveCulprit, solveNames } from "./solver.mjs";

const rules = [
  { name: "a", figures: ["1", "2"], from: [] },
  { name: "b", figures: ["1", "2"], from: [] },
  { name: "decoy", figures: ["1", "2"], from: [] },
  { name: "a", figures: ["1"], from: ["letter"] },
  { name: "decoy", figures: [], from: ["away"] },
];

describe("solveNames", () => {
  it("answers nothing while two names fit", () => {
    expect(solveNames(rules, ["1", "2"], new Set()).size).toBe(0);
  });

  it("gets the last figure by elimination, but only once the decoy is ruled out", () => {
    expect([...solveNames(rules, ["1", "2"], new Set(["letter"]))]).toEqual([["1", "a"]]);
    expect(solveNames(rules, ["1", "2"], new Set(["letter", "away"])).get("2")).toBe("b");
  });

  it("recognizes a figure whom one name points at, whoever else it might be", () => {
    const pointed = [...rules, { name: "b", figures: ["2"], from: ["photo"] }];
    expect(solveNames(pointed, ["1", "2"], new Set(["photo"])).get("2")).toBe("b");
  });

  it("answers nothing when two names point at the same figure", () => {
    const contradiction = [
      { name: "a", figures: ["1"], from: [] },
      { name: "b", figures: ["1"], from: [] },
    ];
    expect(solveNames(contradiction, ["1"], new Set()).size).toBe(0);
  });
});

describe("solveCulprit", () => {
  const culprit = {
    deliberate: [["shove"]],
    fellAtDrum: [["ear"]],
    suspects: { x: [["grudge"]], y: [["grudge"]], z: [] },
    cleared: [
      { who: ["y"], from: ["alibi"], atDrum: true },
      { who: ["z"], from: ["away"] },
    ],
  };

  it("needs the time before an alibi counts", () => {
    expect(solveCulprit(culprit, new Set(["shove", "grudge", "alibi"])).likely).toBe(null);
    expect(solveCulprit(culprit, new Set(["shove", "grudge", "alibi", "ear"])).likely).toBe("x");
  });

  it("proves only when everybody else is ruled out", () => {
    expect(solveCulprit(culprit, new Set(["shove", "grudge", "alibi", "ear"])).proven).toBe(null);
    expect(solveCulprit(culprit, new Set(["shove", "alibi", "ear", "away"])).proven).toBe("x");
  });
});

describe("fewestClues", () => {
  it("finds the shortest way, or says it is longer than asked", () => {
    const solved = (noticed) => noticed.has("p") && noticed.has("q");
    expect(fewestClues(["o", "p", "q"], solved, 3)).toEqual(["p", "q"]);
    expect(fewestClues(["o", "p", "q"], solved, 1)).toBe(null);
  });
});
