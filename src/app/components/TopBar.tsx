"use client";

import type { ReactNode } from "react";
import { ZOOMS } from "@/lib/camera";
import { soundscape } from "../soundscape";
import { section, useGame } from "../useGame";
import { useView } from "../useView";

interface ToolProps {
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  label?: string;
  children: ReactNode;
}

function Tool({ onClick, pressed, disabled, label, children }: ToolProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      disabled={disabled}
      className="min-h-10 min-w-10 border border-silk/40 px-3 py-1.5 text-silk enabled:hover:border-ember enabled:hover:text-ember disabled:opacity-40 aria-pressed:border-ember aria-pressed:bg-ember aria-pressed:text-lacquer aria-pressed:hover:text-lacquer"
    >
      {children}
    </button>
  );
}

/** Out of the way on a phone while a panel is open: the scroll has little room there. */
export function ZoomButtons() {
  const { camera, zoomTo, selection } = useView();
  return (
    <div className={`absolute right-3 bottom-14 gap-2 bg-lacquer p-1 ${selection ? "hidden md:flex" : "flex"}`}>
      <Tool label="Further away" disabled={camera.zoom === 0} onClick={() => zoomTo(camera.zoom - 1)}>
        −
      </Tool>
      <Tool label="Closer" disabled={camera.zoom === ZOOMS.length - 1} onClick={() => zoomTo(camera.zoom + 1)}>
        +
      </Tool>
    </div>
  );
}

export function TopBar() {
  const { lit, toggleLamp, open } = useView();
  const { muted, toggleMuted, seen } = useGame();
  const unread = section.papers.some((paper) => !seen.includes(paper.id));

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-2 bg-lacquer px-3 py-2 text-base md:text-lg">
      <h1 className="mr-auto hidden text-silk lg:block">
        The Ghost Festival Scroll <span className="text-silk/70">{section.title}</span>
      </h1>
      <Tool pressed={lit} onClick={toggleLamp}>
        {lit ? "Put out the horn" : "Light the horn"}
      </Tool>
      <Tool onClick={() => open("papers")}>Papers{unread ? <span className="text-ember"> •</span> : null}</Tool>
      <Tool onClick={() => open("seen")}>Seen</Tool>
      <span className="hidden md:block">
        <Tool
          onClick={() => {
            soundscape.start(!muted);
            toggleMuted();
          }}
        >
          {muted ? "Sound on" : "Sound off"}
        </Tool>
      </span>
      <Tool onClick={() => open("help")}>Help</Tool>
    </header>
  );
}
