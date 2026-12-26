import { describe, expect, it } from "vitest";
import { drawFigure } from "@/app/stage/figures";
import { OUTSIDER_LOOKS } from "./looks";
import { SECTION_ONE as section } from "./section1";
import story from "./section1.json";
import { STAGING } from "./staging1";

const figures = [...section.portraits, ...section.moments];

describe("the First Section", () => {
  it("has a place and a picture for every figure", () => {
    expect(figures.filter((figure) => !(figure.id in STAGING)).map((figure) => figure.id)).toEqual([]);
    for (const figure of figures) {
      expect(drawFigure(figure.id)).toContain("<svg");
    }
  });

  it("has one name for everyone painted, some for people who aren't there, and none for the painter", () => {
    const named = section.names.flatMap((name) => (name.person === null ? [] : [name.person]));
    expect([...named].sort()).toEqual(section.portraits.flatMap((portrait) => portrait.person ?? []).sort());
    expect(named).not.toContain("P_painter");
    expect(section.names.length).toBeGreaterThan(named.length);
  });

  it("takes names only from papers and moments that exist", () => {
    const sources = new Set([...section.papers, ...section.moments].map((entry) => entry.id));
    expect(section.names.flatMap((name) => name.sources).filter((source) => !sources.has(source))).toEqual([]);
  });

  it("draws the hidden figure without anything that tells who it is", () => {
    const hidden = section.moments.filter((moment) => moment.hidden);
    expect(hidden).toHaveLength(1);
    const culprit = section.portraits.find((portrait) => portrait.person === hidden[0]?.person);
    expect(drawFigure(hidden[0]?.id ?? "")).not.toBe(drawFigure(culprit?.id ?? ""));
  });

  it("doesn't send the author's proofs to the player", () => {
    const sent = JSON.stringify(section);
    expect("solveOrder" in story).toBe(true);
    expect(sent).not.toContain("solveOrder");
    expect(sent).not.toContain('"truth":"false"');
  });

  it("shows the outsider the same in both views", () => {
    expect(Object.keys(OUTSIDER_LOOKS)).toEqual(
      section.portraits.filter((portrait) => portrait.person === null).map((portrait) => portrait.id),
    );
  });
});
