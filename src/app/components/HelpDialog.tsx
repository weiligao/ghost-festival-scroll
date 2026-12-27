"use client";

import { useState } from "react";
import { soundscape } from "../soundscape";
import { useGame } from "../useGame";
import { useView } from "../useView";
import { Modal } from "./Modal";

export function HelpDialog() {
  const open = useView((state) => state.open);
  const reset = useView((state) => state.reset);
  const { hideEarlier, toggleEarlier, muted, toggleMuted, startOver } = useGame();
  const [asking, setAsking] = useState(false);

  return (
    <Modal title="How to read the scroll" onClose={() => open(null)}>
      <div className="flex flex-col gap-4 text-lg leading-relaxed">
        <p>
          The painting shows a calm festival morning, each person once. The horn shows what really happened in the same
          places, the same people several times over, at different moments. It never shows a name, and never the time.
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-6">
          <li>
            <b>Names:</b> write one beside each painted figure, from the names you have read or heard. Some belong to
            people who are not on the scroll.
          </li>
          <li>
            <b>Deaths:</b> say who was responsible, if anyone, and point to an earlier moment that led to it. Any moment
            on the chain of events will do.
          </li>
          <li>
            <b>The answer:</b> the people of one place answer together, when every mark there is right. Otherwise
            nothing stirs, and nothing tells you which mark is wrong.
          </li>
          <li>
            <b>The end of a section:</b> every death accounted for. Naming everybody else is up to you.
          </li>
        </ul>
        <h3 className="text-xl font-bold">Keys</h3>
        <ul className="flex list-disc flex-col gap-1 pl-6">
          <li>L lights the horn and puts it out.</li>
          <li>The arrow keys move the light, or the scroll when the horn is out.</li>
          <li>Plus and minus bring the scroll closer and further away.</li>
          <li>Tab goes from figure to figure, Enter looks closer, Escape closes.</li>
        </ul>
        <p>
          With a mouse, the light follows the pointer and dragging rolls the scroll. On a touch screen, drag the light
          itself to move it, and the painting beside it to roll the scroll.
        </p>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={!muted}
            onChange={() => {
              soundscape.start(!muted);
              toggleMuted();
            }}
            className="size-5 accent-cinnabar"
          />
          Sound
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={hideEarlier} onChange={toggleEarlier} className="size-5 accent-cinnabar" />
          Hide the marks of those who came before
        </label>
        <div className="border-t border-ink/25 pt-4">
          <p className="text-faded">
            Your progress is saved in this browser after every mark. It is not sent anywhere. Pictures, music and sound
            in this demo are placeholders.
          </p>
          {asking ? (
            <p className="mt-3 flex flex-wrap items-center gap-3">
              Everything you have written will be gone.
              <button
                type="button"
                onClick={() => {
                  reset();
                  startOver();
                }}
                className="bg-cinnabar px-4 py-1.5 text-paper"
              >
                Start over
              </button>
              <button type="button" onClick={() => setAsking(false)} className="border border-ink px-4 py-1.5">
                Keep playing
              </button>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setAsking(true)}
              className="mt-3 border border-ink px-4 py-1.5 hover:bg-silk"
            >
              Start over…
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
