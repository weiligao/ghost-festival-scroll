"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SECTION_ONE } from "@/content/section1";
import { doesSceneAnswer, EMPTY_PROGRESS, isSceneFull, sceneOfDeath, sceneOfPortrait } from "@/lib/rules";
import type { DeathMark, Progress, Scene } from "@/lib/types";

/** The section being played. The demo has one. */
export const section = SECTION_ONE;

/** How long the dead take. Costs a thinking player nothing and makes trying every name tedious. */
export const PAUSE_MS = 2600;

export type Answer = { scene: string; phase: "waiting" | "silent" | "settled" };

interface GameState extends Progress {
  started: boolean;
  muted: boolean;
  hideEarlier: boolean;
  endingSeen: boolean;
  /** What the dead of a scene are doing right now. Not saved. */
  answer: Answer | null;
  start: () => void;
  see: (id: string) => void;
  writeName: (portrait: string, name: string | null) => void;
  markDeath: (death: string, mark: DeathMark) => void;
  toggleMuted: () => void;
  toggleEarlier: () => void;
  closeEnding: () => void;
  clearAnswer: () => void;
  startOver: () => void;
}

let pause: ReturnType<typeof setTimeout> | undefined;

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      /** Once a scene has all its marks, the dead look at it for a moment, then answer or don't. */
      const ask = (scene: Scene | undefined) => {
        clearTimeout(pause);
        if (!scene || get().settled.includes(scene.id) || !isSceneFull(section, get(), scene)) {
          set({ answer: null });
          return;
        }
        set({ answer: { scene: scene.id, phase: "waiting" } });
        pause = setTimeout(() => {
          const state = get();
          if (doesSceneAnswer(section, state, scene)) {
            set({ settled: [...state.settled, scene.id], answer: { scene: scene.id, phase: "settled" } });
          } else {
            set({ answer: { scene: scene.id, phase: "silent" } });
          }
        }, PAUSE_MS);
      };

      return {
        ...EMPTY_PROGRESS,
        started: false,
        muted: false,
        hideEarlier: false,
        endingSeen: false,
        answer: null,
        start: () => set({ started: true }),
        see: (id) => {
          if (!get().seen.includes(id)) {
            set({ seen: [...get().seen, id] });
          }
        },
        writeName: (portraitId, name) => {
          const names = { ...get().names };
          if (name === null) {
            delete names[portraitId];
          } else {
            names[portraitId] = name;
          }
          set({ names });
          const portrait = section.portraits.find((entry) => entry.id === portraitId);
          ask(portrait && sceneOfPortrait(section, portrait));
        },
        markDeath: (deathId, mark) => {
          set({ deaths: { ...get().deaths, [deathId]: { ...get().deaths[deathId], ...mark } } });
          const death = section.deaths.find((entry) => entry.id === deathId);
          ask(death && sceneOfDeath(section, death));
        },
        toggleMuted: () => set({ muted: !get().muted }),
        toggleEarlier: () => set({ hideEarlier: !get().hideEarlier }),
        closeEnding: () => set({ endingSeen: true }),
        clearAnswer: () => set({ answer: null }),
        startOver: () => {
          clearTimeout(pause);
          set({ ...EMPTY_PROGRESS, started: false, endingSeen: false, answer: null });
        },
      };
    },
    {
      name: "ghost-festival-scroll",
      version: 1,
      // The page is rendered without a save; Game.tsx loads it once the browser is there.
      skipHydration: true,
      partialize: ({ seen, names, deaths, settled, started, muted, hideEarlier, endingSeen }) => ({
        seen,
        names,
        deaths,
        settled,
        started,
        muted,
        hideEarlier,
        endingSeen,
      }),
    },
  ),
);
