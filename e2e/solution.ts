import { SECTION_ONE as section } from "../src/content/section1";
import { portraitOf } from "../src/lib/rules";
import type { Progress } from "../src/lib/types";

/** The name that belongs beside each painted townsperson. */
export const NAMES: Record<string, string> = Object.fromEntries(
  section.portraits.flatMap((portrait) => {
    const name = section.names.find((entry) => entry.person !== null && entry.person === portrait.person);
    return name ? [[portrait.id, name.id]] : [];
  }),
);

/** Both deaths, accounted for. */
export const DEATHS: Progress["deaths"] = Object.fromEntries(
  section.deaths.map((death) => [
    death.id,
    {
      responsible: death.responsible === null ? null : (portraitOf(section, death.responsible)?.id ?? null),
      ledBy: death.ledBy[0],
    },
  ]),
);

export const EVERYTHING_SEEN = [...section.papers, ...section.moments].map((entry) => entry.id);

/** A save as the game writes it. */
export function save(progress: Partial<Progress>): string {
  return JSON.stringify({
    state: {
      seen: [],
      names: {},
      deaths: {},
      settled: [],
      started: true,
      muted: true,
      hideEarlier: false,
      endingSeen: false,
      ...progress,
    },
    version: 1,
  });
}
