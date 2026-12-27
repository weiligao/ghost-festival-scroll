"use client";

import { useId } from "react";
import { canAccuse, isDeathSolved } from "@/lib/rules";
import type { Death } from "@/lib/types";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";
import { useView } from "../useView";

const NOBODY = "nobody";

/** The second kind of mark: who was responsible for a death, and what led to it. */
export function DeathForm({ death }: { death: Death }) {
  const field = useId();
  const game = useGame();
  const choose = useView((state) => state.choose);
  const openDialog = useView((state) => state.open);
  const mark = game.deaths[death.id] ?? {};
  const cause = section.moments.find((moment) => moment.id === mark.ledBy);

  if (isDeathSolved(section, game, death)) {
    return (
      <div className="border-t border-ink/25 pt-4">
        <h3 className="font-bold text-cinnabar">What happened</h3>
        <p>{death.truth}</p>
      </div>
    );
  }

  const named = section.portraits.flatMap((portrait) => {
    const name = section.names.find((entry) => entry.id === game.names[portrait.id]);
    return name ? [{ portrait, name, allowed: canAccuse(section, game, death, portrait) }] : [];
  });
  const waiting = named.filter((entry) => !entry.allowed && entry.portrait.person !== null);
  const chosen = mark.responsible === null ? NOBODY : (mark.responsible ?? "");

  return (
    <div className="flex flex-col gap-3 border-t border-ink/25 pt-4">
      <h3 className="font-bold text-cinnabar">{death.title}</h3>
      <label htmlFor={field} className="font-bold">
        Who was responsible?
      </label>
      <select
        id={field}
        value={chosen}
        onChange={(event) => {
          const { value } = event.target;
          soundscape.cue("brush");
          const accused = value === NOBODY ? null : value;
          game.markDeath(death.id, { responsible: value === "" ? undefined : accused });
        }}
        className="border border-ink bg-paper px-3 py-2 text-lg"
      >
        <option value="">Not marked</option>
        <option value={NOBODY}>Nobody’s doing</option>
        {named
          .filter((entry) => entry.allowed)
          .map(({ portrait, name }) => (
            <option key={portrait.id} value={portrait.id}>
              {name.text}
            </option>
          ))}
      </select>
      <p className="text-faded">
        Responsible means with their own hands, or by a direct order. Whoever only brought it about belongs in the
        earlier moment.
        {waiting.length > 0
          ? ` You cannot accuse ${waiting.map((entry) => entry.name.text).join(", ")} until the place they belong to has answered.`
          : " You can only accuse someone you have named."}
      </p>
      <p className="font-bold">What earlier moment led to it?</p>
      {cause ? <p className="border-l-4 border-cinnabar pl-3">{cause.seen}</p> : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => choose(death.id)} className="border border-ink px-3 py-1.5 hover:bg-silk">
          Point to it on the scroll
        </button>
        <button
          type="button"
          onClick={() => {
            choose(death.id);
            openDialog("seen");
          }}
          className="border border-ink px-3 py-1.5 hover:bg-silk"
        >
          Choose from what you have seen
        </button>
      </div>
    </div>
  );
}
