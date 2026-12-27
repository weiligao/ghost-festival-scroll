"use client";

import { useEffect } from "react";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";

const WORDS = {
  waiting: "You hold the light still.",
  silent: "Nothing stirs. The dead do not answer a half-truth.",
  settled: "They have read it. The figures let go of the poses they were given.",
};

export function AnswerNotice() {
  const answer = useGame((state) => state.answer);
  const clear = useGame((state) => state.clearAnswer);
  const phase = answer?.phase;

  useEffect(() => {
    if (phase === undefined || phase === "waiting") {
      return;
    }
    soundscape.cue(phase);
    const timer = setTimeout(clear, phase === "settled" ? 5000 : 4000);
    return () => clearTimeout(timer);
  }, [phase, clear]);

  const scene = section.scenes.find((entry) => entry.id === answer?.scene);
  return (
    <div role="status" className="pointer-events-none flex justify-center">
      {answer ? (
        <p
          className={`bg-lacquer/90 px-7 py-3 text-center text-xl text-silk ${phase === "waiting" ? "breathing" : ""}`}
        >
          <span className="block text-base text-ember">{scene?.name}</span>
          {WORDS[answer.phase]}
        </p>
      ) : null}
    </div>
  );
}
