"use client";

import { useState } from "react";
import { LETTER, PROLOGUE } from "@/content/prologue";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";

const BUTTON = "border-2 border-ink bg-ink px-6 py-2.5 text-lg text-paper hover:bg-cinnabar hover:border-cinnabar";

export function Prologue() {
  const [page, setPage] = useState(0);
  const start = useGame((state) => state.start);
  const muted = useGame((state) => state.muted);
  const colophon = section.papers.find((paper) => paper.id === "D1")?.entries[0]?.text;

  if (page === 0) {
    return (
      <main className="flex h-dvh flex-col items-center justify-center gap-8 overflow-y-auto bg-lacquer p-6 text-center text-silk">
        <h1 className="max-w-3xl text-5xl leading-tight md:text-7xl">The Ghost Festival Scroll</h1>
        <p className="max-w-xl text-xl text-silk/85">
          A mystery told on a Song dynasty handscroll. This is its first length, the east dyke.
        </p>
        <button
          type="button"
          onClick={() => {
            soundscape.start(muted);
            setPage(1);
          }}
          className="border-2 border-ember px-8 py-3 text-xl text-ember hover:bg-ember hover:text-lacquer"
        >
          Open the box
        </button>
        <p className="max-w-md text-silk/75">
          Best with sound, on a laptop or tablet. Your progress is kept in this browser and nowhere else.
        </p>
      </main>
    );
  }

  return (
    <main className="h-dvh overflow-y-auto bg-lacquer px-4 py-8">
      <article className="sheet mx-auto flex max-w-2xl flex-col gap-5 p-7 text-lg leading-relaxed md:p-10 md:text-xl">
        {page === 1 ? (
          <>
            <h1 className="sr-only">The box</h1>
            <p>{PROLOGUE.letter}</p>
            <blockquote className="font-father border-l-4 border-cinnabar pl-5">{LETTER}</blockquote>
            <p>{PROLOGUE.box}</p>
            <p>{PROLOGUE.strip}</p>
            <blockquote className="border-l-4 border-ink/40 pl-5 italic">{colophon}</blockquote>
            <button type="button" onClick={() => setPage(2)} className={`${BUTTON} self-start`}>
              Untie the first length
            </button>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-bold">The First Section: {section.title}</h1>
            <p className="italic">
              {section.lyric.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p>{section.opening}</p>
            <button type="button" onClick={start} className={`${BUTTON} self-start`}>
              Look at the scroll
            </button>
          </>
        )}
      </article>
    </main>
  );
}
