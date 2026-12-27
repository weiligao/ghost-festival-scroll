"use client";

import { isSceneFull } from "@/lib/rules";
import type { Progress } from "@/lib/types";
import { section, useGame } from "../useGame";
import { useView } from "../useView";

/** One line at a time on what can be done next, until the first place has answered. */
function nextStep(progress: Progress, lit: boolean): string | null {
  const seenMoment = progress.seen.some((id) => section.moments.some((moment) => moment.id === id));
  const readPaper = progress.seen.some((id) => section.papers.some((paper) => paper.id === id));
  const first = section.scenes[0];
  if (!first) {
    return null;
  }
  if (progress.settled.includes(first.id)) {
    return progress.settled.length === 1 && Object.keys(progress.deaths).length === 0
      ? "Two people died on this length. Open the moment of a death to say who was responsible, once you know."
      : null;
  }
  if (!seenMoment && !lit) {
    return "Two laborers rest at the foot of the dyke. Light the horn to see them as they are.";
  }
  if (!seenMoment) {
    return "Move the light along the dyke foot. Choose a figure to look closer.";
  }
  if (!readPaper) {
    return "The horn never shows a name. The papers in the box do.";
  }
  if (!isSceneFull(section, progress, first)) {
    return "Under the horn the painted figures are faint stains. Choose one of the two laborers, or the man with the rod, and write a name.";
  }
  return "While one name is wrong, nobody answers. Look again at what each of them carries, and at their faces.";
}

export function Guide() {
  const progress = useGame();
  const lit = useView((state) => state.lit);
  const choosing = useView((state) => state.choosing);
  const choose = useView((state) => state.choose);
  const reading = useView((state) => state.selection !== null);

  if (choosing !== null) {
    return (
      <p className="sheet pointer-events-auto flex items-center gap-4 px-5 py-2.5 text-lg">
        Point to the earlier moment that led to it.
        <button type="button" onClick={() => choose(null)} className="border border-ink/40 px-3 py-1 hover:bg-silk">
          Never mind
        </button>
      </p>
    );
  }
  const step = progress.answer ? null : nextStep(progress, lit);
  // On a phone the panel leaves the scroll little room, so the note steps aside.
  return step ? (
    <p className={`sheet max-w-xl px-5 py-2.5 text-lg leading-snug ${reading ? "hidden md:block" : ""}`}>{step}</p>
  ) : null;
}
