"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isSectionSolved } from "@/lib/rules";
import { AnswerNotice } from "./components/AnswerNotice";
import { EndingDialog } from "./components/EndingDialog";
import { FigurePanel } from "./components/FigurePanel";
import { Guide } from "./components/Guide";
import { HelpDialog } from "./components/HelpDialog";
import { Minimap } from "./components/Minimap";
import { PapersDialog } from "./components/PapersDialog";
import { Prologue } from "./components/Prologue";
import { ScrollStage } from "./components/ScrollStage";
import { SeenDialog } from "./components/SeenDialog";
import { TopBar, ZoomButtons } from "./components/TopBar";
import { soundscape } from "./soundscape";
import { section, useGame } from "./useGame";
import { useView } from "./useView";

function Playing() {
  const muted = useGame((state) => state.muted);
  const ended = useGame((state) => isSectionSolved(section, state) && !state.endingSeen && state.answer === null);
  const selection = useView((state) => state.selection);
  const dialog = useView((state) => state.dialog);

  // A returning player has pressed nothing yet, and browsers allow sound only after that.
  useEffect(() => {
    const start = () => soundscape.start(muted);
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, [muted]);

  useEffect(() => {
    const hide = () => soundscape.pause(document.hidden);
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  return (
    <main className="flex h-dvh flex-col">
      <TopBar />
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <ScrollStage />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-col items-center gap-3">
            <Guide />
            <AnswerNotice />
          </div>
          <ZoomButtons />
          <Minimap />
        </div>
        {selection ? <FigurePanel selection={selection} /> : null}
      </div>
      {dialog === "papers" ? <PapersDialog /> : null}
      {dialog === "seen" ? <SeenDialog /> : null}
      {dialog === "help" ? <HelpDialog /> : null}
      {ended ? <EndingDialog /> : null}
    </main>
  );
}

export function Game() {
  const loaded = useSyncExternalStore(
    (changed) => useGame.persist.onFinishHydration(changed),
    () => useGame.persist.hasHydrated(),
    () => false,
  );
  const started = useGame((state) => state.started);

  useEffect(() => {
    void useGame.persist.rehydrate();
  }, []);

  if (!loaded) {
    return <main className="h-dvh bg-lacquer" />;
  }
  return started ? <Playing /> : <Prologue />;
}
