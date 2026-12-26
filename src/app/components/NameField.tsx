"use client";

import { useId } from "react";
import { knownNames, sceneOfPortrait, tallyScene } from "@/lib/rules";
import type { Portrait } from "@/lib/types";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";
import { useView } from "../useView";

/** Where the player writes a name beside a painted figure. Possible only in the horn's light. */
export function NameField({ portrait }: { portrait: Portrait }) {
  const field = useId();
  const game = useGame();
  const lit = useView((state) => state.lit);
  const toggleLamp = useView((state) => state.toggleLamp);
  const openDialog = useView((state) => state.open);
  const names = knownNames(section, game);
  const groups = [...new Set(names.map((name) => name.group))];
  const scene = sceneOfPortrait(section, portrait);
  const tally = scene && tallyScene(section, game, scene);

  return (
    <div className="flex flex-col gap-2 border-t border-ink/25 pt-4">
      {lit ? (
        <>
          <label htmlFor={field} className="font-bold">
            Write a name beside this figure
          </label>
          {names.length > 0 ? (
            <select
              id={field}
              value={game.names[portrait.id] ?? ""}
              onChange={(event) => {
                soundscape.cue("brush");
                game.writeName(portrait.id, event.target.value || null);
              }}
              className="border border-ink bg-paper px-3 py-2 text-lg"
            >
              <option value="">No name written</option>
              {groups.map((group) => (
                <optgroup key={group} label={group}>
                  {names
                    .filter((name) => name.group === group)
                    .map((name) => (
                      <option key={name.id} value={name.id}>
                        {name.text}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          ) : (
            <p>
              You have not read or heard any names yet.{" "}
              <button type="button" onClick={() => openDialog("papers")} className="font-bold text-cinnabar underline">
                Look through the papers
              </button>
            </p>
          )}
        </>
      ) : (
        <p>
          A dry brush writes only in the horn’s light.{" "}
          <button type="button" onClick={toggleLamp} className="font-bold text-cinnabar underline">
            Light the horn
          </button>
        </p>
      )}
      {scene && tally ? (
        <p className="text-faded">
          {scene.name}: {tally.namesWritten} of {tally.namesNeeded} names written
          {tally.deathsNeeded > 0 ? `, ${tally.deathsMarked} of ${tally.deathsNeeded} deaths accounted for` : ""}. They
          answer together.
        </p>
      ) : (
        <p className="text-faded">This figure does not seem to belong to any one place here.</p>
      )}
    </div>
  );
}
