"use client";

import { useEffect, useState } from "react";
import { section, useGame } from "../useGame";
import { useView } from "../useView";
import { HAND_STYLE } from "./hands";
import { Modal } from "./Modal";

/** The loose papers in the box. Reading one makes the names in it available. */
export function PapersDialog() {
  const open = useView((state) => state.open);
  const seen = useGame((state) => state.seen);
  const see = useGame((state) => state.see);
  const [current, setCurrent] = useState("D2");
  const paper = section.papers.find((entry) => entry.id === current);

  useEffect(() => see(current), [see, current]);

  return (
    <Modal title="The papers in the box" onClose={() => open(null)}>
      <div className="flex flex-col gap-6 md:flex-row">
        <ul className="flex flex-col gap-1 md:w-64 md:shrink-0">
          {section.papers.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                aria-current={entry.id === current}
                onClick={() => setCurrent(entry.id)}
                className="w-full border-l-4 border-transparent px-3 py-1.5 text-left text-lg hover:bg-silk aria-[current=true]:border-cinnabar aria-[current=true]:bg-silk"
              >
                {entry.title}
                {seen.includes(entry.id) ? null : <span className="text-cinnabar"> (not read)</span>}
              </button>
            </li>
          ))}
        </ul>
        {paper ? (
          <article className="flex-1 text-xl leading-relaxed">
            <h3 className="text-2xl font-bold">{paper.title}</h3>
            {paper.from ? <p className="mb-3 text-lg text-faded">{paper.from}</p> : null}
            {paper.entries.map((entry) => (
              <p key={entry.id} className={`mb-4 ${HAND_STYLE[paper.hand]}`}>
                {entry.text}
              </p>
            ))}
          </article>
        ) : null}
      </div>
    </Modal>
  );
}
