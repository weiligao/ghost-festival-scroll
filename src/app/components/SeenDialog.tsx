"use client";

import { STAGING } from "@/content/staging1";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";
import { useView } from "../useView";
import { Modal } from "./Modal";

/** Every moment the player has looked at, by place. Never in the order of the day: that is for them to find. */
export function SeenDialog() {
  const seen = useGame((state) => state.seen);
  const markDeath = useGame((state) => state.markDeath);
  const { choosing, choose, open, goTo } = useView();
  const places = section.zones
    .map((zone) => ({
      zone,
      moments: section.moments
        .filter((moment) => moment.zone === zone.id && seen.includes(moment.id))
        .sort((a, b) => (STAGING[a.id]?.x ?? 0) - (STAGING[b.id]?.x ?? 0)),
    }))
    .filter((place) => place.moments.length > 0);

  return (
    <Modal
      title={choosing === null ? "What you have seen under the horn" : "What earlier moment led to it?"}
      onClose={() => {
        choose(null);
        open(null);
      }}
    >
      {places.length === 0 ? (
        <p className="text-xl">Nothing yet. Light the horn and look closer at the figures it shows.</p>
      ) : (
        <p className="mb-4 text-lg text-faded">Listed from east to west, not by when it happened.</p>
      )}
      {places.map(({ zone, moments }) => (
        <section key={zone.id} className="mb-6">
          <h3 className="mb-2 text-xl font-bold">{zone.name}</h3>
          <ul className="flex flex-col gap-2">
            {moments.map((moment) => (
              <li key={moment.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (choosing === null) {
                      goTo({ kind: "moment", id: moment.id });
                      return;
                    }
                    soundscape.cue("brush");
                    markDeath(choosing, { ledBy: moment.id });
                    choose(null);
                    open(null);
                  }}
                  className="w-full border border-ink/25 px-4 py-2 text-left text-lg hover:bg-silk"
                >
                  {moment.seen}
                  {moment.heard ? <span className="block italic text-faded">“{moment.heard}”</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Modal>
  );
}
