"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { isInLamp, originOf, scaleOf, toWorld, type Point } from "@/lib/camera";
import { isPersonSettled, isSectionSolved, settledZones, threadOf } from "@/lib/rules";
import type { Progress } from "@/lib/types";
import { soundscape } from "../soundscape";
import { figurePoint, figureReach, UNFINISHED_ID } from "../stage/figures";
import type { ScrollRenderer } from "../stage/ScrollRenderer";
import { section, useGame } from "../useGame";
import { middleOf, useView, type Selection } from "../useView";
import { HAND_STYLE } from "./hands";

/** Further than this, a press is a drag and no longer a click. In screen pixels. */
const DRAG = 6;
const ARROWS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** Which figures stand where: in plain light, under the horn, and as faded stains. */
function castOf(progress: Progress) {
  const settled = (person: string) => isPersonSettled(section, progress, person);
  const painted = section.portraits.filter((portrait) => portrait.person === null || !settled(portrait.person));
  const people = section.people.filter((person) => settled(person.id));
  const awake = section.moments.filter((moment) => settled(moment.person)).map((moment) => moment.id);
  const outsiders = section.portraits.filter((portrait) => portrait.person === null).map((portrait) => portrait.id);
  const added = isSectionSolved(section, progress) ? [UNFINISHED_ID] : [];
  return {
    painted: [...painted.map((portrait) => portrait.id), ...added],
    awake,
    surface: [...painted.map((portrait) => portrait.id), ...awake, ...added],
    truth: [...section.moments.map((moment) => moment.id), ...outsiders, ...added],
    stains: painted.filter((portrait) => portrait.person !== null).map((portrait) => portrait.id),
    threads: people.map((person) => threadOf(section, progress, person.id).map((moment) => moment.id)),
    settled: section.zones.filter((zone) => settledZones(section, progress).includes(zone.id)),
  };
}

/** What a figure is called for someone who can't see it: what a bystander would say, or the name written there. */
function describe(selection: Selection, progress: Progress): string {
  if (selection.id === UNFINISHED_ID) {
    return "Unfinished figure";
  }
  if (selection.kind === "moment") {
    return `Under the horn: ${section.moments.find((moment) => moment.id === selection.id)?.seen ?? ""}`;
  }
  const portrait = section.portraits.find((entry) => entry.id === selection.id);
  const name = section.names.find((entry) => entry.id === progress.names[selection.id]);
  return `Painted figure${name ? `, labeled ${name.text}` : ""}: ${portrait?.seen ?? ""}`;
}

export function ScrollStage() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const renderer = useRef<ScrollRenderer | null>(null);
  const press = useRef<{ start: Point; last: Point; moved: boolean; lamp: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const progress = useGame();
  const { seen, names, deaths, settled, hideEarlier, markDeath } = progress;
  const view = useView();
  const { camera, viewport, lamp, lit, selection, choosing } = view;
  const cast = useMemo(() => castOf({ seen, names, deaths, settled }), [seen, names, deaths, settled]);

  // The canvas: created once in the browser, then told what to show whenever something changes.
  useEffect(() => {
    let current = true;
    let created: ScrollRenderer | null = null;
    void (async () => {
      try {
        const { ScrollRenderer: Renderer } = await import("../stage/ScrollRenderer");
        // The page may have moved on while the code was loading.
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- changed by the cleanup
        if (!canvas.current || !current) {
          return;
        }
        created = new Renderer();
        renderer.current = created;
        await created.mount(canvas.current);
        const { camera: at, viewport: size } = useView.getState();
        useView.setState({ camera: { ...at }, viewport: { ...size } });
      } catch {
        setFailed(true);
      }
    })();
    return () => {
      current = false;
      renderer.current = null;
      created?.destroy();
    };
  }, []);

  useEffect(() => {
    renderer.current?.show({ camera, viewport, lamp, lit, ...cast });
  }, [camera, viewport, lamp, lit, cast]);

  useEffect(() => soundscape.setLit(lit), [lit]);

  useEffect(() => {
    const element = stage.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (element.clientWidth > 0 && element.clientHeight > 0) {
        useView.getState().resize({ width: element.clientWidth, height: element.clientHeight });
      }
    });
    observer.observe(element);
    // React listens to wheel events passively, so the page's own zoom couldn't be prevented there.
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const state = useView.getState();
      if (event.ctrlKey) {
        if (Math.abs(event.deltaY) > 4) {
          state.zoomTo(state.camera.zoom + (event.deltaY < 0 ? 1 : -1));
        }
        return;
      }
      state.panBy((event.deltaX + event.deltaY) / scaleOf(state.camera, state.viewport), 0);
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", wheel);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const state = useView.getState();
      const target = event.target as HTMLElement | null;
      if (state.dialog !== null || target?.closest("select, input, dialog") || event.metaKey || event.ctrlKey) {
        return;
      }
      const arrow = ARROWS[event.key];
      if (arrow) {
        event.preventDefault();
        if (state.lit && !target?.closest('[role="slider"]')) {
          const next = { x: state.lamp.x + arrow.x * 70, y: state.lamp.y + arrow.y * 70 };
          state.moveLamp(next);
          state.panBy(next.x - state.camera.x, next.y - state.camera.y);
        } else {
          state.panBy(arrow.x * 200, arrow.y * 100);
        }
        return;
      }
      switch (event.key) {
        case "l":
        case "L":
          state.toggleLamp();
          break;
        case "+":
        case "=":
          state.zoomTo(state.camera.zoom + 1);
          break;
        case "-":
          state.zoomTo(state.camera.zoom - 1);
          break;
        case "Escape":
          if (state.choosing === null) {
            state.select(null);
          } else {
            state.choose(null);
          }
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pointOf = (event: PointerEvent): Point => {
    const box = stage.current?.getBoundingClientRect();
    return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) };
  };

  const onPointerDown = (event: PointerEvent) => {
    const at = pointOf(event);
    const onLamp = event.pointerType !== "mouse" && lit && isInLamp(toWorld(at, camera, viewport), lamp);
    press.current = { start: at, last: at, moved: false, lamp: onLamp };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const at = pointOf(event);
    const current = press.current;
    const mouse = event.pointerType === "mouse";
    if (current && event.buttons > 0) {
      if (!current.moved && Math.hypot(at.x - current.start.x, at.y - current.start.y) > DRAG) {
        current.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (current.moved) {
        const scale = scaleOf(camera, viewport);
        const dx = (at.x - current.last.x) / scale;
        const dy = (at.y - current.last.y) / scale;
        if (current.lamp) {
          view.moveLamp({ x: lamp.x + dx, y: lamp.y + dy });
        } else {
          view.panBy(-dx, -dy);
        }
        current.last = at;
      }
    }
    if (mouse && lit) {
      const { camera: moved, viewport: size } = useView.getState();
      view.moveLamp(toWorld(at, moved, size));
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    // A tap beside the lamp brings the light there.
    if (press.current && !press.current.moved && event.pointerType !== "mouse" && lit) {
      view.moveLamp(toWorld(pointOf(event), camera, viewport));
    }
  };

  const choose = (figure: Selection) => {
    if (press.current?.moved) {
      return;
    }
    if (choosing !== null) {
      if (figure.kind === "moment") {
        soundscape.cue("brush");
        progress.see(figure.id);
        markDeath(choosing, { ledBy: figure.id });
        view.choose(null);
      }
      return;
    }
    view.select(figure);
  };

  const inLight = (id: string) => lit && isInLamp(middleOf(id), lamp);
  const figures: Selection[] = [
    ...cast.painted.map((id) => ({ kind: "portrait" as const, id })),
    ...section.moments
      .filter((moment) => cast.awake.includes(moment.id) || inLight(moment.id))
      .map((moment) => ({ kind: "moment" as const, id: moment.id })),
  ];
  const labels = hideEarlier
    ? []
    : section.labels.filter(
        (label) =>
          inLight(label.on) && (cast.painted.includes(label.on) || section.moments.some((m) => m.id === label.on)),
      );
  const scale = scaleOf(camera, viewport);
  const origin = originOf(camera, viewport);
  // Where the scroll is drawn small, two written labels would lie on top of each other: show the nearest.
  const distance = (figure: string) => Math.hypot(middleOf(figure).x - lamp.x, middleOf(figure).y - lamp.y);
  const written = labels.filter((label) => label.hand !== "copyist").sort((a, b) => distance(a.on) - distance(b.on));
  const shown = scale < 0.6 ? labels.filter((label) => label.hand === "copyist" || label === written[0]) : labels;
  // Marks on the silk grow with it, but never get too small to read.
  const lettering = Math.max(19, 13 / scale);

  return (
    <div
      ref={stage}
      className="relative min-h-0 flex-1 cursor-grab touch-none select-none overflow-hidden active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => {
        if (selection && lit) {
          view.moveLamp(middleOf(selection.id));
        }
      }}
    >
      <div ref={canvas} className="absolute inset-0" />
      {failed ? (
        <p className="sheet absolute inset-x-6 top-10 mx-auto max-w-lg p-5 text-lg">
          The scroll could not be drawn. It needs a browser with WebGL. Reloading the page may help.
        </p>
      ) : null}
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `translate(${origin.x}px, ${origin.y}px) scale(${scale})` }}
      >
        {figures.map((figure) => {
          const at = figurePoint(figure.id);
          const reach = figureReach(figure.id);
          const chosen = selection?.id === figure.id;
          return (
            <button
              key={figure.id}
              type="button"
              data-figure={figure.id}
              aria-label={describe(figure, progress)}
              aria-pressed={chosen}
              onClick={() => choose(figure)}
              className="absolute rounded-[40%] border-3 border-transparent hover:border-cinnabar/50 aria-pressed:border-cinnabar"
              style={{
                left: at.x + reach.left,
                top: at.y - reach.height,
                width: reach.width,
                height: reach.height + 6,
              }}
            />
          );
        })}
        {shown.map((label) => {
          const at = figurePoint(label.on);
          const small = label.hand === "copyist";
          return (
            <p
              key={label.id}
              className={`pointer-events-none absolute leading-tight ${small ? "text-cinnabar" : "cartouche w-max px-2.5 py-1.5"} ${HAND_STYLE[label.hand]}`}
              style={{
                left: small ? at.x + 34 : at.x - lettering * 6,
                top: small ? at.y - 34 : at.y + 12,
                maxWidth: lettering * 13,
                fontSize: small ? lettering * 1.2 : lettering,
              }}
            >
              {label.text}
            </p>
          );
        })}
        {cast.stains
          .filter((id) => inLight(id) && names[id] !== undefined)
          .map((id) => {
            const at = figurePoint(id);
            return (
              <p
                key={id}
                className="cartouche pointer-events-none absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 font-bold whitespace-nowrap"
                style={{ left: at.x, top: at.y - figureReach(id).height - 4, fontSize: lettering }}
              >
                {section.names.find((name) => name.id === names[id])?.text}
              </p>
            );
          })}
      </div>
    </div>
  );
}
