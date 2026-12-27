"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { deathAtMoment, isHiddenStill, isPersonSettled, lifeOf, threadOf } from "@/lib/rules";
import type { Label, Moment, Portrait } from "@/lib/types";
import { UNFINISHED_ID } from "../stage/figures";
import { section, useGame } from "../useGame";
import { useView, type Selection } from "../useView";
import { DeathForm } from "./DeathForm";
import { FigurePicture } from "./FigurePicture";
import { HAND_NAME, HAND_STYLE } from "./hands";
import { NameField } from "./NameField";

function EarlierLabels({ figure }: { figure: string }) {
  const hidden = useGame((state) => state.hideEarlier);
  const lit = useView((state) => state.lit);
  const labels = section.labels.filter((label) => label.on === figure);
  if (hidden || !lit || labels.length === 0) {
    return null;
  }
  const wording = (label: Label) => (label.hand === "copyist" ? `A numbered stroke: ${label.text}.` : label.text);
  return (
    <ul className="flex flex-col gap-2">
      {labels.map((label) => (
        <li key={label.id} className="cartouche px-4 py-3">
          <span className="block text-base text-faded">{HAND_NAME[label.hand]}</span>
          <span className={HAND_STYLE[label.hand]}>{wording(label)}</span>
        </li>
      ))}
    </ul>
  );
}

/** What a settled person gives back: their name, a few lines, and their day to follow. */
function SettledPerson({ person, moment }: { person: string; moment?: string }) {
  const game = useGame();
  const goTo = useView((state) => state.goTo);
  const portrait = section.portraits.find((entry) => entry.person === person);
  const name = section.names.find((entry) => portrait && entry.id === game.names[portrait.id]);
  const about = section.people.find((entry) => entry.id === person);
  const thread = threadOf(section, game, person);
  const at = thread.findIndex((entry) => entry.id === moment);
  const step = (to: number) => {
    const next = thread[to];
    if (next) {
      goTo({ kind: "moment", id: next.id });
    }
  };
  return (
    <div className="flex flex-col gap-3 border-t border-ink/25 pt-4">
      <h3 className="text-2xl font-bold text-cinnabar">{name?.text}</h3>
      {about ? <p>{lifeOf(section, game, about)}</p> : null}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => step(at - 1)}
          disabled={at <= 0}
          className="border border-ink px-3 py-1.5 enabled:hover:bg-silk disabled:opacity-50"
        >
          Earlier
        </button>
        <button
          type="button"
          onClick={() => step(at + 1)}
          disabled={at === thread.length - 1}
          className="border border-ink px-3 py-1.5 enabled:hover:bg-silk disabled:opacity-50"
        >
          Later
        </button>
        <span className="text-faded">Follow the thread</span>
      </div>
    </div>
  );
}

function PortraitDetails({ portrait }: { portrait: Portrait }) {
  const settled = useGame((state) => portrait.person !== null && isPersonSettled(section, state, portrait.person));
  return (
    <>
      <p>{portrait.seen}</p>
      {settled && portrait.person !== null ? (
        <SettledPerson person={portrait.person} />
      ) : (
        <NameField key={portrait.id} portrait={portrait} />
      )}
      <EarlierLabels figure={portrait.id} />
    </>
  );
}

function MomentDetails({ moment }: { moment: Moment }) {
  const game = useGame();
  const see = useGame((state) => state.see);
  const death = deathAtMoment(section, moment.id);
  const known = isPersonSettled(section, game, moment.person) && !isHiddenStill(section, game, moment);

  // Looking at a moment is what makes it, and any name spoken in it, available elsewhere.
  useEffect(() => see(moment.id), [see, moment.id]);

  return (
    <>
      <p>{moment.seen}</p>
      {moment.heard ? (
        <blockquote className="border-l-4 border-ink/40 pl-4 text-xl italic">“{moment.heard}”</blockquote>
      ) : null}
      <EarlierLabels figure={moment.id} />
      {death ? <DeathForm key={death.id} death={death} /> : null}
      {known ? <SettledPerson person={moment.person} moment={moment.id} /> : null}
    </>
  );
}

function detailsOf(selection: Selection): { title: string; body: ReactNode } | null {
  if (selection.id === UNFINISHED_ID) {
    return {
      title: "A figure you do not remember",
      body: (
        <p>
          A few first strokes on bare silk: a head, a shoulder, the fall of a coat. No face. It was not here when you
          untied this length.
        </p>
      ),
    };
  }
  if (selection.kind === "portrait") {
    const portrait = section.portraits.find((entry) => entry.id === selection.id);
    return portrait ? { title: "In the painting", body: <PortraitDetails portrait={portrait} /> } : null;
  }
  const moment = section.moments.find((entry) => entry.id === selection.id);
  return moment ? { title: "Under the horn", body: <MomentDetails moment={moment} /> } : null;
}

/** Everything a bystander could tell about the chosen figure, and the marks the player can make. */
export function FigurePanel({ selection }: { selection: Selection }) {
  const panel = useRef<HTMLElement>(null);
  const select = useView((state) => state.select);
  const details = detailsOf(selection);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollTo({ top: 0 });
  }, [selection.id]);

  if (!details) {
    return null;
  }
  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label={details.title}
      className="sheet z-10 flex h-[46dvh] shrink-0 flex-col gap-4 overflow-y-auto p-5 text-lg leading-snug outline-none md:h-full md:w-[23rem]"
    >
      <header className="flex items-center justify-between">
        <h2 className="text-faded">{details.title}</h2>
        <button type="button" onClick={() => select(null)} className="border border-ink/40 px-3 py-1 hover:bg-silk">
          Close
        </button>
      </header>
      <FigurePicture
        id={selection.id}
        className="mx-auto hidden h-36 [@media(min-height:50rem)]:h-52 w-auto shrink-0 md:block"
      />
      {details.body}
    </aside>
  );
}
